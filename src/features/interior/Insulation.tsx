import { useMemo } from "react";
import { useStore } from "../../state/store";
import { WALL_T } from "../foundation/Crawlspace";

export default function Insulation() {
  const b = useStore((s) => s.building);
  const { missingPct, hangingPct } = useStore((s) => s.issues.insulation);
  if (!b.visibility.insulation) return null;

  const innerW = b.width - WALL_T * 2 - 0.06;
  const bays = 6;
  const present = Math.round(bays * (1 - missingPct));
  const yBase = (b.foundation === "crawlspace" ? b.crawlspaceHeight : b.foundation === "basement" ? b.basementHeight : 0) + 0.06;

  const items = useMemo(() => Array.from({ length: present }).map((_, i) => i), [present]);

  return (
    <group renderOrder={0}>
      {items.map((i) => {
        const x = -innerW / 2 + (i * innerW) / (bays - 1);
        const sag = hangingPct * 0.12;
        return (
          <mesh key={i} position={[x, yBase - sag / 2, 0]}>
            <boxGeometry args={[0.07, 0.08 - sag, b.depth - 0.18]} />
            <meshStandardMaterial color={"#e7cb63"} roughness={0.95} transparent opacity={0.7} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
}
