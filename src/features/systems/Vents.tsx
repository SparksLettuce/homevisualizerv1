/// <reference types="@react-three/fiber" />
import { useStore } from "../../state/store";
import { WALL_T } from "../foundation/Crawlspace";

export default function Vents() {
  const b = useStore((s) => s.building);
  if (!b.visibility.vents) return null;

  const wallH =
    b.foundation === "crawlspace" ? b.crawlspaceHeight :
    b.foundation === "basement" ? b.basementHeight : 0;

  return (
    <group>
      {/* Foundation vents (crawlspace only) */}
      {b.foundation === "crawlspace" && (
        <group>
          {[-0.6, 0, 0.6].map((nx, i) => (
            <mesh
              key={`fvb-${i}`}
              position={[nx * (b.width / 2.2), wallH - 0.18, -b.depth / 2 + WALL_T / 2 + 0.02]}
              castShadow
            >
              <boxGeometry args={[0.38, 0.16, 0.04]} />
              <meshStandardMaterial color={"#9aa3a6"} roughness={0.7} />
            </mesh>
          ))}
          {[-0.6, 0, 0.6].map((nx, i) => (
            <mesh
              key={`fvf-${i}`}
              position={[nx * (b.width / 2.2), wallH - 0.18,  b.depth / 2 - WALL_T / 2 - 0.02]}
              castShadow
            >
              <boxGeometry args={[0.38, 0.16, 0.04]} />
              <meshStandardMaterial color={"#9aa3a6"} roughness={0.7} />
            </mesh>
          ))}
        </group>
      )}

      {/* Floor registers on first floor */}
      <group>
        {[-0.25, 0.25].map((nx, i) => (
          <mesh
            key={`fr-${i}`}
            position={[nx * b.width * 0.6, wallH + 0.005, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            receiveShadow
          >
            <planeGeometry args={[0.28, 0.14]} />
            <meshStandardMaterial color={"#b8b8b8"} roughness={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
