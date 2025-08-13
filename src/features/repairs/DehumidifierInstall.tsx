// src/features/repairs/DehumidifierInstall.tsx
import * as THREE from "three";
import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useStore } from "../../state/store";

export default function DehumidifierInstall() {
  const dh  = useStore((s:any)=> s.repairs?.dehumidifier);
  const b   = useStore((s:any)=> s.building);
  if (!dh?.installed) return null;

  const wallH =
    b.foundation === "crawlspace" ? b.crawlspaceHeight :
    b.foundation === "basement"   ? b.basementHeight   : 0;

  // unit centered in crawlspace/basement
  const posY = wallH * 0.4;

  // subtle intake “mist” particles
  const geo = useMemo(()=> new THREE.BufferGeometry(), []);
  const count = 220;
  useMemo(()=>{
    const positions = new Float32Array(count * 3);
    for (let i=0;i<count;i++){
      positions[i*3+0] = THREE.MathUtils.randFloatSpread(0.22); // x
      positions[i*3+1] = THREE.MathUtils.randFloatSpread(0.12); // y
      positions[i*3+2] = THREE.MathUtils.randFloat(0.05, 0.35); // z (front of unit)
    }
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  }, [geo]);

  const matPoints = useMemo(()=> new THREE.PointsMaterial({
    size: 0.02,
    color: "#e9f0ff",
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }),[]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const attr = geo.getAttribute("position") as THREE.BufferAttribute;
    for (let i=0;i<count;i++){
      const ix = i*3, iz = i*3+2;
      attr.array[ix] *= 0.995;                           // slight pull inward
      attr.array[iz]  = 0.20 + Math.sin(t*1.5 + i)*0.06; // wavy
    }
    attr.needsUpdate = true;
  });

  // plastic-ish housing
  const unitMat = useMemo(()=> new THREE.MeshStandardMaterial({
    color: "#cfd6df",
    roughness: 0.6,
    metalness: 0.05
  }), []);

  // small drain hose leading out through wall
  const hoseMat = useMemo(()=> new THREE.MeshStandardMaterial({
    color: "#5577aa",
    roughness: 0.8,
    metalness: 0
  }), []);

  return (
    <group position={[0, posY, 0]} renderOrder={2}>
      {/* unit */}
      <mesh castShadow>
        <boxGeometry args={[0.6, 0.45, 0.35]} />
        <primitive object={unitMat} attach="material" />
      </mesh>

      {/* front intake grill */}
      <mesh position={[0, 0, 0.18]} castShadow>
        <boxGeometry args={[0.55, 0.25, 0.02]} />
        <meshStandardMaterial color={"#8a9099"} roughness={0.6} />
      </mesh>

      {/* particle “air” */}
      {dh.on && <points geometry={geo} material={matPoints} position={[0, 0, 0.20]} />}

      {/* drain hose to right wall */}
      <mesh position={[0.45, -0.12, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.8, 10]} />
        <primitive object={hoseMat} attach="material" />
      </mesh>
    </group>
  );
}
