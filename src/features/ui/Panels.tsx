import { Leva, useControls } from "leva";
import { useEffect } from "react";
import { useStore } from "../../state/store";

export default function Panels() {
  const s = useStore.getState();

  const world = useControls("Lighting", {
    timeOfDay: { value: s.world.timeOfDay, min: 0, max: 24, step: 0.05 },
    fogEnabled: { value: s.world.fogEnabled },
    fogDensity: { value: s.world.fogDensity, min: 0, max: 0.08, step: 0.001 },
  });

  const struct = useControls("Building / Structure", {
    stories: { value: s.building.stories, options: [1, 2, 3] },
    foundation: { value: s.building.foundation, options: ["crawlspace", "basement", "slab"] },
    crawlspaceHeight_m: { value: s.building.crawlspaceHeight, min: 0.6, max: 1.22, step: 0.01 },
    basementHeight_m: { value: s.building.basementHeight, min: 2.2, max: 2.8, step: 0.01 },
    storyHeight_m: { value: s.building.storyHeight, min: 2.4, max: 3.2, step: 0.01 },
    width_m: { value: s.building.width, min: 3, max: 14, step: 0.1 },
    depth_m: { value: s.building.depth, min: 3, max: 14, step: 0.1 },
    roomsX: { value: s.building.roomsX, min: 1, max: 4, step: 1 },
    roomsY: { value: s.building.roomsY, min: 1, max: 4, step: 1 },
  });

  const vis = useControls("Building / Visibility", {
    frontWall: { value: s.building.visibility.walls.front },
    backWall: { value: s.building.visibility.walls.back },
    leftWall: { value: s.building.visibility.walls.left },
    rightWall: { value: s.building.visibility.walls.right },
    roof: { value: s.building.visibility.roof },
    floor: { value: s.building.visibility.floor },
    joists: { value: s.building.visibility.joists },
    insulation: { value: s.building.visibility.insulation },
    vents: { value: s.building.visibility.vents },
    fw_front: { value: s.building.visibility.foundationWalls.front },
    fw_back: { value: s.building.visibility.foundationWalls.back },
    fw_left: { value: s.building.visibility.foundationWalls.left },
    fw_right: { value: s.building.visibility.foundationWalls.right },
    wallsOpacity: { value: s.building.opacity.walls, min: 0.05, max: 1, step: 0.01 },
  });

  const grass = useControls("Landscape / Grass", {
    height: { value: s.landscape.grass.height, min: 0, max: 1, step: 0.01 },
    density: { value: s.landscape.grass.density, min: 0, max: 1, step: 0.01 },
    colorA: { value: s.landscape.grass.colorA },
    colorB: { value: s.landscape.grass.colorB },
    wind: { value: s.landscape.grass.wind, min: 0, max: 1, step: 0.01 },
    bend: { value: s.landscape.grass.bend, min: 0, max: 1, step: 0.01 },
  });

  const insulation = useControls("Issues / Insulation", {
    hangingPct: { value: s.issues.insulation.hangingPct, min: 0, max: 1, step: 0.01 },
    missingPct: { value: s.issues.insulation.missingPct, min: 0, max: 1, step: 0.01 },
  });

  const water = useControls("Issues / Water", {
    level: { value: s.issues.water.level, min: 0, max: 1, step: 0.01 },
    clarity: { value: s.issues.water.clarity, min: 0, max: 1, step: 0.01 },
  });

  const encap = useControls("Repairs / Encapsulation", {
    enabled: { value: s.repairs.encapsulation.enabled },
    thickness: { value: s.repairs.encapsulation.thickness, min: 6, max: 20, step: 1 },
    seamTape: { value: s.repairs.encapsulation.seamTape },
  });

  const dehumid = useControls("Repairs / Dehumidifier", {
    installed: { value: s.repairs.dehumidifier.installed },
    on: { value: s.repairs.dehumidifier.on },
    cfm: { value: s.repairs.dehumidifier.cfm, min: 50, max: 400, step: 10 },
    targetRH: { value: s.repairs.dehumidifier.targetRH, min: 30, max: 65, step: 1 },
  });

  useEffect(() => {
    useStore.setState((st) => ({
      ...st,
      world: { ...st.world, ...world },
      building: {
        ...st.building,
        stories: struct.stories as 1 | 2 | 3,
        foundation: struct.foundation as any,
        crawlspaceHeight: struct.crawlspaceHeight_m as number,
        basementHeight: struct.basementHeight_m as number,
        storyHeight: struct.storyHeight_m as number,
        width: struct.width_m as number,
        depth: struct.depth_m as number,
        roomsX: struct.roomsX as number,
        roomsY: struct.roomsY as number,
        visibility: {
          walls: {
            front: vis.frontWall as boolean,
            back: vis.backWall as boolean,
            left: vis.leftWall as boolean,
            right: vis.rightWall as boolean,
          },
          foundationWalls: {
            front: vis.fw_front as boolean,
            back: vis.fw_back as boolean,
            left: vis.fw_left as boolean,
            right: vis.fw_right as boolean,
          },
          roof: vis.roof as boolean,
          floor: vis.floor as boolean,
          joists: vis.joists as boolean,
          insulation: vis.insulation as boolean,
          vents: vis.vents as boolean,
        },
        opacity: { ...st.building.opacity, walls: vis.wallsOpacity as number },
      },
      landscape: { grass: { ...st.landscape.grass, ...grass } },
      issues: {
        ...st.issues,
        insulation: { ...st.issues.insulation, ...insulation },
        water: { ...st.issues.water, ...water },
      },
      repairs: {
        ...st.repairs,
        encapsulation: { ...st.repairs.encapsulation, ...encap },
        dehumidifier: { ...st.repairs.dehumidifier, ...dehumid },
      },
    }));
  }, [world, struct, vis, grass, insulation, water, encap, dehumid]);

  return <Leva oneLineLabels />;
}
