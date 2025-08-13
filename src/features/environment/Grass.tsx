// src/features/environment/Grass.tsx
import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useStore } from "../../state/store";

const PATCH = 28;            // square meters of lawn side length
const MAX_BLADES = 45000;    // crank it up (tune with density)

export default function Grass() {
  const g  = useStore((s:any)=> s.landscape.grass);
  const b  = useStore((s:any)=> s.building);
  const meshRef = useRef<THREE.InstancedMesh>(null);

  // how many blades from slider (0..1)
  const wanted = Math.max(0, Math.floor(g.density * MAX_BLADES));

  // geometry: skinny capsule (3D) feels like a blade
  const geom = useMemo(()=> new THREE.CapsuleGeometry(0.004, 0.18, 2, 6), []);
  // material: vertexColors + matte
  const mat  = useMemo(()=> new THREE.MeshStandardMaterial({
    roughness: 0.9,
    metalness: 0,
    vertexColors: true
  }), []);

  // precompute offsets, phases, colors (never under house footprint)
  const { offsets, phases, colors, scales } = useMemo(() => {
    const offs: THREE.Vector3[] = [];
    const ph: number[] = [];
    const cols: THREE.Color[] = [];
    const scl: number[] = [];
    const cA = new THREE.Color(g.colorA || "#2f7f30"); // NC crab / bluegrass vibes
    const cB = new THREE.Color(g.colorB || "#1b5e20");

    const houseHalfW = (b?.width || 0) / 2;
    const houseHalfD = (b?.depth || 0) / 2;

    let tries = 0;
    while (offs.length < MAX_BLADES && tries < MAX_BLADES * 4) {
      tries++;
      const x = (Math.random() - 0.5) * PATCH;
      const z = (Math.random() - 0.5) * PATCH;

      // skip inside house footprint (plus a tiny margin)
      const insideHouse = Math.abs(x) < houseHalfW + 0.05 && Math.abs(z) < houseHalfD + 0.05;
      if (insideHouse) continue;

      offs.push(new THREE.Vector3(x, 0, z));
      ph.push(Math.random() * Math.PI * 2);

      // color blend
      const t = Math.random();
      cols.push(cA.clone().lerp(cB, t));

      // blade height scale from slider (0.6..1.6 baseline)
      const base = THREE.MathUtils.lerp(0.6, 1.6, g.height ?? 0.5);
      scl.push(base * THREE.MathUtils.lerp(0.8, 1.25, Math.random()));
    }
    return { offsets: offs, phases: ph, colors: cols, scales: scl };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [PATCH, b?.width, b?.depth, g.colorA, g.colorB, g.height]);

  // per-frame wind sway + slight yaw
  useFrame(({ clock }) => {
    const inst = meshRef.current;
    if (!inst) return;

    const t = clock.getElapsedTime();
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3(1, 1, 1);

    const wind = g.wind ?? 0.5;
    const bend = g.bend ?? 0.7;

    for (let i = 0; i < wanted; i++) {
      const off = offsets[i];
      const phase = phases[i];
      const h = scales[i];

      // sway around a forward axis
      const sway = Math.sin(t * (0.7 + wind * 1.6) + phase) * 0.2 * bend;
      const yaw  = (phase * 0.2) - 0.2; // random slight twist

      q.setFromEuler(new THREE.Euler(-sway, yaw, sway));
      s.set(1, h, 1);
      m.compose(off, q, s);
      inst.setMatrixAt(i, m);
    }
    inst.instanceMatrix.needsUpdate = true;
  });

  // per-instance colors
  useMemo(() => {
    const inst = meshRef.current;
    if (!inst) return;
    for (let i = 0; i < wanted; i++) inst.setColorAt(i, colors[i]);
    // @ts-ignore
    inst.instanceColor && (inst.instanceColor.needsUpdate = true);
  }, [colors, wanted]);

  if (wanted === 0) return null;

  return (
    <instancedMesh
      ref={meshRef}
      args={[geom, mat, wanted]}
      castShadow
      receiveShadow
      position={[0, 0, 0]}
      frustumCulled={true}
    />
  );
}
