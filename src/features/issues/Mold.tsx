// src/features/issues/Mold.tsx
import * as THREE from "three";
import { useMemo } from "react";
import { useStore } from "../../state/store";

function makeFuzzyMaterial(seed: number, color = "#2d3a27", opacity = 0.85) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.95,
    metalness: 0,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSeed = { value: seed };
    shader.uniforms.uScale = { value: 10.0 }; // fuzz density
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `
#include <common>
uniform float uSeed;
uniform float uScale;

// tiny 2D noise
float hash(float n){ return fract(sin(n)*43758.5453123); }
float noise(vec2 x){
  vec2 p=floor(x); vec2 f=fract(x);
  f=f*f*(3.0-2.0*f);
  float n = p.x + p.y*57.0 + uSeed*11.0;
  float res = mix(mix(hash(n+ 0.0), hash(n+ 1.0), f.x),
                  mix(hash(n+57.0), hash(n+58.0), f.x), f.y);
  return res;
}
      `)
      .replace("#include <dithering_fragment>", `
  // fuzzy edge alpha using noise
  float n = noise(vUv*uScale);
  float ring = smoothstep(0.15, 0.55, n);        // speckle breakup
  float edge = smoothstep(0.05, 0.25, length(vUv-0.5)); // soft circle
  float mask = ring * (1.0 - edge);              // fuzzy center, soft falloff
  gl_FragColor.a *= clamp(mask, 0.0, 1.0);
#include <dithering_fragment>
      `);
  };
  return mat;
}

export default function Mold() {
  const { enabled, coverage } = useStore((s) => s.issues.mold);
  const b = useStore((s) => s.building);
  if (!enabled || coverage <= 0) return null;

  const foundationH =
    b.foundation === "crawlspace" ? b.crawlspaceHeight :
    b.foundation === "basement" ? b.basementHeight : 0;

  const livingH = b.stories * b.storyHeight;
  const subfloorY = foundationH + 0.1397; // joist height ~2x6

  // Number of patches scales with coverage (0..1)
  const PATCHES = Math.max(4, Math.floor(coverage * 60));

  const wallPatches = useMemo(() => {
    // generate random patches on interior faces
    const arr: {
      pos: [number, number, number];
      rot: [number, number, number];
      size: [number, number];
      mat: THREE.MeshStandardMaterial;
    }[] = [];

    const pushPatch = (side: "front"|"back"|"left"|"right") => {
      const sx = THREE.MathUtils.lerp(0.25, 0.8, Math.random());
      const sy = THREE.MathUtils.lerp(0.2, 0.7, Math.random());
      const m = makeFuzzyMaterial(Math.random()*100.0, "#2f3a29", 0.8);

      if (side === "back") {
        const x = THREE.MathUtils.lerp(-b.width/2+0.25, b.width/2-0.25, Math.random());
        const y = THREE.MathUtils.lerp(0.15, foundationH - 0.15, Math.random());
        arr.push({ pos:[x, y, -b.depth/2 + 0.042], rot:[0, 0, 0], size:[sx, sy], mat:m });
      } else if (side === "front") {
        const x = THREE.MathUtils.lerp(-b.width/2+0.25, b.width/2-0.25, Math.random());
        const y = THREE.MathUtils.lerp(0.15, foundationH - 0.15, Math.random());
        arr.push({ pos:[x, y,  b.depth/2 - 0.042], rot:[Math.PI, 0, Math.PI], size:[sx, sy], mat:m });
      } else if (side === "left") {
        const z = THREE.MathUtils.lerp(-b.depth/2+0.25, b.depth/2-0.25, Math.random());
        const y = THREE.MathUtils.lerp(0.15, foundationH - 0.15, Math.random());
        arr.push({ pos:[-b.width/2 + 0.042, y, z], rot:[0, Math.PI/2, 0], size:[sx, sy], mat:m });
      } else {
        const z = THREE.MathUtils.lerp(-b.depth/2+0.25, b.depth/2-0.25, Math.random());
        const y = THREE.MathUtils.lerp(0.15, foundationH - 0.15, Math.random());
        arr.push({ pos:[ b.width/2 - 0.042, y, z], rot:[0,-Math.PI/2, 0], size:[sx, sy], mat:m });
      }
    };

    // distribute over all sides
    const sides: ("front"|"back"|"left"|"right")[] = ["back","front","left","right"];
    for (let i=0;i<PATCHES;i++) pushPatch(sides[i % sides.length]);
    return arr;
  }, [PATCHES, b.width, b.depth, foundationH]);

  const ceilingPatches = useMemo(() => {
    // fuzzy stains along the subfloor underside (wood)
    const arr: {
      pos: [number, number, number];
      rot: [number, number, number];
      size: [number, number];
      mat: THREE.MeshStandardMaterial;
    }[] = [];

    const N = Math.floor(PATCHES * 0.6);
    for (let i=0;i<N;i++){
      const x = THREE.MathUtils.lerp(-b.width/2+0.3, b.width/2-0.3, Math.random());
      const z = THREE.MathUtils.lerp(-b.depth/2+0.3, b.depth/2-0.3, Math.random());
      const sx = THREE.MathUtils.lerp(0.25, 0.7, Math.random());
      const sy = THREE.MathUtils.lerp(0.18, 0.5, Math.random());
      const m = makeFuzzyMaterial(Math.random()*100.0, "#2b3726", 0.75);
      // face down
      arr.push({ pos:[x, subfloorY - 0.01, z], rot:[-Math.PI/2, 0, 0], size:[sx, sy], mat:m });
    }
    return arr;
  }, [PATCHES, b.width, b.depth, subfloorY]);

  return (
    <group renderOrder={2}>
      {wallPatches.map((p, i) => (
        <mesh key={`mw-${i}`} position={p.pos} rotation={p.rot}>
          <planeGeometry args={[p.size[0], p.size[1]]} />
          <primitive attach="material" object={p.mat} />
        </mesh>
      ))}
      {ceilingPatches.map((p, i) => (
        <mesh key={`mc-${i}`} position={p.pos} rotation={p.rot}>
          <planeGeometry args={[p.size[0], p.size[1]]} />
          <primitive attach="material" object={p.mat} />
        </mesh>
      ))}
    </group>
  );
}
