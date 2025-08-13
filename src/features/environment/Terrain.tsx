import { useStore } from "../../state/store";
export default function Terrain() {
  const grass = useStore((s) => s.landscape.grass);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[80, 80, 1, 1]} />
      <meshStandardMaterial color={grass.colorB} roughness={0.95} />
    </mesh>
  );
}
