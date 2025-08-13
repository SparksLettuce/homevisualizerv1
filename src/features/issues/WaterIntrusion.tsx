import * as THREE from "three";
import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { useStore } from "../../state/store";

export default function WaterIntrusion() {
  const { level, clarity } = useStore((s) => s.issues.water);
  const b = useStore((s) => s.building);
  if (level <= 0) return null;

  const wallH = b.foundation === "crawlspace" ? b.crawlspaceHeight : b.foundation === "basement" ? b.basementHeight : 0;
  const H = Math.max(0.01, wallH * level);
  const volumeY = H / 2 - 0.01;

  const surfaceMat = useRef<THREE.MeshStandardMaterial>(null!);
  useEffect(() => {
    const m = surfaceMat.current;
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = { value: 0 };
      (m as any).userData = { uTime: shader.uniforms.uTime };
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>\nuniform float uTime;`)
        .replace("#include <begin_vertex>", `
#include <begin_vertex>
float w1 = sin(position.x*2.2 + uTime*1.7)*0.012;
float w2 = cos(position.z*2.7 + uTime*1.2)*0.009;
float w3 = sin((position.x+position.z)*1.3 + uTime*0.8)*0.006;
transformed.y += (w1+w2+w3);
      `);
    };
  }, []);

  useFrame(({ clock }) => {
    const u = (surfaceMat.current as any).userData?.uTime;
    if (u) u.value = clock.getElapsedTime();
  });

  const volumeOpacity = 0.15 + (1 - clarity) * 0.25;

  return (
    <group renderOrder={1}>
      {/* Volume */}
      <mesh position={[0, volumeY, 0]}>
        <boxGeometry args={[b.width - 0.08, H, b.depth - 0.08]} />
        <meshPhysicalMaterial
          color={"#2e9fff"}
          transparent
          opacity={volumeOpacity}
          roughness={0.4}
          transmission={0.45 * clarity}
          thickness={0.25}
          depthWrite={false}
        />
      </mesh>

      {/* Surface */}
      <mesh position={[0, Math.max(0.005, H - 0.01), 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[b.width - 0.06, b.depth - 0.06, 128, 128]} />
        <meshStandardMaterial ref={surfaceMat} color={"#5fc1ff"} roughness={0.2} metalness={0} transparent opacity={0.85} depthWrite={false} />
      </mesh>
    </group>
  );
}
