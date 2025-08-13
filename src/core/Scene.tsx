import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, Grid, Sky } from "@react-three/drei";
import { Suspense, useEffect, useMemo } from "react";

import Terrain from "../features/environment/Terrain";
import Grass from "../features/environment/Grass";
import House from "../features/building/House";
import Crawlspace from "../features/foundation/Crawlspace";
import Insulation from "../features/interior/Insulation";
import Vents from "../features/systems/Vents"
import Mold from "../features/issues/Mold";
import WaterIntrusion from "../features/issues/WaterIntrusion";
import Encapsulation from "../features/repairs/Encapsulation";
import DehumidifierInstall from "../features/repairs/DehumidifierInstall";

import { useStore } from "../state/store";

/** Set/clear fog based on store */
function SunFogController() {
  const world = useStore((s) => s.world);
  const { scene } = useThree();

  useEffect(() => {
    if (world.fogEnabled) {
      scene.fog = new THREE.FogExp2("#e9eef3", Math.max(0.0001, world.fogDensity));
    } else {
      (scene as any).fog = null; // keep TS happy
    }
  }, [world.fogEnabled, world.fogDensity, scene]);

  return null;
}

/** Convert time-of-day (0..24) into a directional sun position */
function useSunPosition(): [number, number, number] {
  const timeOfDay = useStore((s) => s.world.timeOfDay);
  return useMemo(() => {
    const t = timeOfDay / 24; // 0..1
    // simple arc across the sky
    const elev = Math.max(0.05, Math.sin(Math.PI * t)) * 0.95;
    const az = t * Math.PI * 2 - Math.PI / 2;
    const r = 50;
    const y = r * elev;
    const x = r * Math.cos(elev) * Math.cos(az);
    const z = r * Math.cos(elev) * Math.sin(az);
    return [x, y, z];
  }, [timeOfDay]);
}

export default function Scene() {
  const sunPos = useSunPosition();

  return (
    <Canvas
      dpr={[1, 2]}
      shadows
      camera={{ position: [8, 5, 10], fov: 50, near: 0.1, far: 500 }}
      onCreated={({ gl }) => {
        gl.setClearColor("#e9eef3");
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.localClippingEnabled = true; // for future “split house” view
      }}
    >
      {/* World-level controls (fog) */}
      <SunFogController />

      {/* Sky + lighting */}
      <Sky sunPosition={sunPos} turbidity={6} rayleigh={1.5} mieCoefficient={0.01} mieDirectionalG={0.9} />
      <hemisphereLight intensity={0.35} groundColor={"#cbd5e1"} />
      <directionalLight
        castShadow
        position={sunPos}
        intensity={2.0}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={200}
        shadow-bias={-0.0005}
      />

      {/* Ground helpers */}
      <Terrain />
      <Grid args={[80, 80]} cellColor={"#bfc5cd"} sectionColor={"#8f96a3"} position={[0, -0.002, 0]} />

      {/* Content */}
      <Suspense fallback={null}>
        <Grass />
        <House />
        <Crawlspace />
        <Insulation />
        <Vents />

        {/* Issues */}
        <Mold />
        <WaterIntrusion />

        {/* Repairs */}
        <Encapsulation />
        <DehumidifierInstall />
      </Suspense>

      <OrbitControls makeDefault target={[0, 1.2, 0]} enableDamping dampingFactor={0.08} />
    </Canvas>
  );
}
