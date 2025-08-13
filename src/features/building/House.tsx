import * as THREE from "three";
import { useStore } from "../../state/store";
import { WALL_T } from "../foundation/Crawlspace";

export default function House() {
  const b = useStore((s) => s.building);
  const totalLivingH = b.stories * b.storyHeight;
  const roofY = b.foundation === "slab" ? 0 + totalLivingH + 0.15 : (b.foundation === "crawlspace" ? b.crawlspaceHeight : b.basementHeight) + totalLivingH + 0.15;
  const op = b.opacity.walls;

  const wallMat = new THREE.MeshStandardMaterial({ color: "#c2c7cf", roughness: 0.8, metalness: 0, transparent: op < 1, opacity: op });

  return (
    <group>
      {/* Exterior walls */}
      {b.visibility.walls.back && (
        <mesh position={[0, wallY(b) + totalLivingH / 2, -b.depth / 2]} castShadow receiveShadow>
          <boxGeometry args={[b.width, totalLivingH, WALL_T]} />
          <primitive object={wallMat} attach="material" />
        </mesh>
      )}
      {b.visibility.walls.front && (
        <mesh position={[0, wallY(b) + totalLivingH / 2, b.depth / 2]} castShadow receiveShadow>
          <boxGeometry args={[b.width, totalLivingH, WALL_T]} />
          <primitive object={wallMat} attach="material" />
        </mesh>
      )}
      {b.visibility.walls.left && (
        <mesh position={[-b.width / 2, wallY(b) + totalLivingH / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[WALL_T, totalLivingH, b.depth]} />
          <primitive object={wallMat} attach="material" />
        </mesh>
      )}
      {b.visibility.walls.right && (
        <mesh position={[b.width / 2, wallY(b) + totalLivingH / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[WALL_T, totalLivingH, b.depth]} />
          <primitive object={wallMat} attach="material" />
        </mesh>
      )}

      {/* Simple interior partitions (grid) */}
      {Array.from({ length: b.roomsX - 1 }).map((_, i) => (
        <mesh key={`ix-${i}`} position={[(-b.width / 2) + ((i + 1) * b.width) / b.roomsX, wallY(b) + totalLivingH / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[WALL_T * 0.9, totalLivingH, b.depth - WALL_T * 2]} />
          <meshStandardMaterial color={"#d6dbe3"} roughness={0.9} />
        </mesh>
      ))}
      {Array.from({ length: b.roomsY - 1 }).map((_, i) => (
        <mesh key={`iz-${i}`} position={[0, wallY(b) + totalLivingH / 2, (-b.depth / 2) + ((i + 1) * b.depth) / b.roomsY]} castShadow receiveShadow>
          <boxGeometry args={[b.width - WALL_T * 2, totalLivingH, WALL_T * 0.9]} />
          <meshStandardMaterial color={"#d6dbe3"} roughness={0.9} />
        </mesh>
      ))}

      {/* Roof slab */}
      {b.visibility.roof && (
        <mesh position={[0, roofY, 0]} castShadow receiveShadow>
          <boxGeometry args={[b.width + 0.2, 0.2, b.depth + 0.2]} />
          <meshStandardMaterial color={"#4a4a4a"} roughness={0.55} metalness={0.1} transparent opacity={b.opacity.roof} />
        </mesh>
      )}
    </group>
  );
}

function wallY(b: ReturnType<typeof useStore.getState>["building"]) {
  if (b.foundation === "crawlspace") return b.crawlspaceHeight;
  if (b.foundation === "basement") return b.basementHeight;
  return 0;
}
