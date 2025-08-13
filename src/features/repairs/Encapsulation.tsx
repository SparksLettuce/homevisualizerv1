// src/features/repairs/Encapsulation.tsx
import * as THREE from "three";
import { useMemo } from "react";
import { useStore } from "../../state/store";
import { WALL_T } from "../foundation/Crawlspace";

export default function Encapsulation() {
  const enc = useStore((s:any)=> s.repairs?.encapsulation);
  const b   = useStore((s:any)=> s.building);
  if (!enc?.enabled) return null;

  const wallH =
    b.foundation === "crawlspace" ? b.crawlspaceHeight :
    b.foundation === "basement"   ? b.basementHeight   : 0;

  const mat = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      roughness: 0.25,
      metalness: 0,
      transparent: true,
      opacity: 0.28,              // translucent plastic look
      depthWrite: false,          // <- important (prevents white screen)
      side: THREE.FrontSide,
    });
    // avoid z-fighting on top of walls/floor
    m.polygonOffset = true;
    m.polygonOffsetFactor = -1;
    m.polygonOffsetUnits  = -1;
    return m;
  }, []);

  // Floor liner (slightly above soil/slab)
  const floorY = 0.002;
  const floorPad = 0.04;

  return (
    <group renderOrder={3}>
      {/* floor sheet */}
      <mesh position={[0, floorY, 0]} rotation={[-Math.PI/2, 0, 0]} receiveShadow>
        <planeGeometry args={[b.width - 2*WALL_T - 0.02 + floorPad, b.depth - 2*WALL_T - 0.02 + floorPad]} />
        <primitive object={mat} attach="material" />
      </mesh>

      {/* wall sheets (no ceiling, so you can see in) */}
      {/* back */}
      <mesh position={[0, wallH/2, -b.depth/2 + WALL_T/2 + 0.002]} castShadow>
        <boxGeometry args={[b.width - 2*WALL_T - 0.04, wallH, 0.004]} />
        <primitive object={mat} attach="material" />
      </mesh>
      {/* front */}
      <mesh position={[0, wallH/2,  b.depth/2 - WALL_T/2 - 0.002]} castShadow>
        <boxGeometry args={[b.width - 2*WALL_T - 0.04, wallH, 0.004]} />
        <primitive object={mat} attach="material" />
      </mesh>
      {/* left */}
      <mesh position={[-b.width/2 + WALL_T/2 + 0.002, wallH/2, 0]} castShadow>
        <boxGeometry args={[0.004, wallH, b.depth - 2*WALL_T - 0.04]} />
        <primitive object={mat} attach="material" />
      </mesh>
      {/* right */}
      <mesh position={[ b.width/2 - WALL_T/2 - 0.002, wallH/2, 0]} castShadow>
        <boxGeometry args={[0.004, wallH, b.depth - 2*WALL_T - 0.04]} />
        <primitive object={mat} attach="material" />
      </mesh>
    </group>
  );
}
