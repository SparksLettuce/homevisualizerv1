import { create } from "zustand";

export type Axis = "x" | "y" | "z";
type Foundation = "crawlspace" | "basement" | "slab";

export type Store = {
  world: { timeOfDay: number; fogEnabled: boolean; fogDensity: number };
  building: {
    width: number; depth: number;
    stories: 1 | 2 | 3;
    storyHeight: number;
    foundation: Foundation;
    crawlspaceHeight: number; // ~ up to 1.22m (4ft)
    basementHeight: number;   // ~ 2.4m (8ft)
    roomsX: number; roomsY: number; // simple room grid
    visibility: {
      walls: { front: boolean; back: boolean; left: boolean; right: boolean };
      foundationWalls: { front: boolean; back: boolean; left: boolean; right: boolean };
      roof: boolean; floor: boolean; joists: boolean; insulation: boolean; vents: boolean;
    };
    opacity: { walls: number; roof: number; floor: number; joists: number; insulation: number; foundationWalls: number };
  };
  landscape: {
    grass: { height: number; density: number; colorA: string; colorB: string; wind: number; bend: number };
  };
  issues: {
    mold: { enabled: boolean; coverage: number };
    water: { level: number; clarity: number };
    insulation: { hangingPct: number; missingPct: number };
    structural: { crackCount: number; deflection: number; rot: number };
    exteriorWaterDamage: { streakAmount: number };
    pests: { type: "none" | "ants" | "roaches" | "rodents" | "termites"; population: number };
  };
  repairs: {
    encapsulation: { enabled: boolean; thickness: number; seamTape: boolean };
    sealedVents: { method: "foamBoard" | "solidCover" | "motorized"; foamBead: number };
    dehumidifier: { installed: boolean; on: boolean; cfm: number; targetRH: number };
    drainage: { frenchDrain: boolean; sump: boolean; pumpOn: boolean };
    structural: { sisterJoists: boolean; pierJacks: number; crackEpoxy: boolean };
    sanitation: { cleaned: boolean };
  };
  camera: {
    mode: "orbit" | "freefly";
    activePreset: string;
    presets: Array<{ name: string; pos: [number, number, number]; target: [number, number, number]; fov: number }>;
  };
  set: (fn: (s: Store) => void) => void;
};

export const useStore = create<Store>((set) => ({
  world: { timeOfDay: 14, fogEnabled: true, fogDensity: 0.02 },
  building: {
    width: 6, depth: 5, stories: 1, storyHeight: 2.7,
    foundation: "crawlspace",
    crawlspaceHeight: 1.1,
    basementHeight: 2.4,
    roomsX: 2, roomsY: 2,
    visibility: {
      walls: { front: false, back: true, left: true, right: true }, // front open by default
      foundationWalls: { front: true, back: true, left: true, right: true },
      roof: true, floor: true, joists: true, insulation: false, vents: true
    },
    opacity: { walls: 1, roof: 1, floor: 1, joists: 1, insulation: 0.7, foundationWalls: 1 },
  },
  landscape: {
    grass: { height: 0.8, density: 1, colorA: "#2e8b3f", colorB: "#57b957", wind: 0.35, bend: 0.7 },
  },
  issues: {
    mold: { enabled: false, coverage: 0.4 },
    water: { level: 0, clarity: 0.8 },
    insulation: { hangingPct: 0.1, missingPct: 0.0 },
    structural: { crackCount: 0, deflection: 0, rot: 0 },
    exteriorWaterDamage: { streakAmount: 0 },
    pests: { type: "none", population: 0 },
  },
  repairs: {
    encapsulation: { enabled: false, thickness: 12, seamTape: true },
    sealedVents: { method: "foamBoard", foamBead: 0.5 },
    dehumidifier: { installed: false, on: false, cfm: 200, targetRH: 50 },
    drainage: { frenchDrain: false, sump: false, pumpOn: false },
    structural: { sisterJoists: false, pierJacks: 0, crackEpoxy: false },
    sanitation: { cleaned: false },
  },
  camera: {
    mode: "orbit",
    activePreset: "FrontCut",
    presets: [
      { name: "FrontCut", pos: [8, 4.5, 10], target: [0, 1, 0], fov: 50 },
      { name: "Crawlspace", pos: [2, 0.7, 2], target: [0, 0.4, 0], fov: 55 },
      { name: "Roof", pos: [0, 8, 0], target: [0, 2, 0], fov: 45 },
    ],
  },
  set: (fn) => set((s) => (fn(s), { ...s })),
}));
