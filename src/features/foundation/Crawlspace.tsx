// src/features/foundation/Crawlspace.tsx
import * as THREE from "three";
import { useMemo } from "react";
import { useStore } from "../../state/store";

export const WALL_T = 0.08; // 8 cm

function useConcreteMaterial(color = "#a6a6a6") {
  return useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.98, metalness: 0 });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uScale = { value: 4.0 };
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `
#include <common>
uniform float uScale;
float hash(float n){ return fract(sin(n)*43758.5453123); }
float noise(vec3 x){
  vec3 p=floor(x), f=fract(x);
  f=f*f*(3.0-2.0*f);
  float n = p.x + p.y*57.0 + p.z*113.0;
  float nx0 = mix(hash(n+ 0.0), hash(n+ 1.0), f.x);
  float nx1 = mix(hash(n+57.0), hash(n+58.0), f.x);
  float nxy = mix(nx0, nx1, f.y);
  float nx2 = mix(hash(n+113.0), hash(n+114.0), f.x);
  float nx3 = mix(hash(n+170.0), hash(n+171.0), f.x);
  float nxy2= mix(nx2, nx3, f.y);
  return mix(nxy, nxy2, f.z);
}
      `)
        .replace("#include <color_fragment>", `
#include <color_fragment>
vec3 wp = vViewPosition; // in view space; use length as cheap coord
float n = noise(vec3(gl_FragCoord.xy/uScale, length(wp)*0.05));
float speck = smoothstep(0.35, 0.9, n);
diffuseColor.rgb *= mix(0.92, 1.05, speck);
      `);
    };
    return m;
  }, [color]);
}

export default function Crawlspace() {
  const b = useStore((s) => s.building);
  const wallH = b.foundation === "crawlspace" ? b.crawlspaceHeight : b.foundation === "basement" ? b.basementHeight : 0;
  if (b.foundation === "slab") return null;

  const innerW = b.width - WALL_T * 2 - 0.06;
  const innerD = b.depth - WALL_T * 2 - 0.06;

  const joistH = 0.1397; // ~5.5" (2x6)
  const joistW = 0.0381; // ~1.5"
  const subfloorY = wallH + joistH;

  const wallMat = useConcreteMaterial("#a6a6a6");

  return (
    <group>
      {/* Soil or basement slab */}
      <mesh position={[0, -0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[b.width - 0.02, b.depth - 0.02]} />
        <meshStandardMaterial color={b.foundation === "basement" ? "#c8c8c8" : "#7c6a55"} roughness={1} />
      </mesh>

      {/* Foundation walls (per side) */}
      {b.visibility.foundationWalls.back && (
        <mesh position={[0, wallH / 2, -b.depth / 2 + WALL_T / 2]} castShadow receiveShadow>
          <boxGeometry args={[b.width, wallH, WALL_T]} />
          <primitive object={wallMat} attach="material" />
        </mesh>
      )}
      {b.visibility.foundationWalls.front && (
        <mesh position={[0, wallH / 2, b.depth / 2 - WALL_T / 2]} castShadow receiveShadow>
          <boxGeometry args={[b.width, wallH, WALL_T]} />
          <primitive object={wallMat} attach="material" />
        </mesh>
      )}
      {b.visibility.foundationWalls.left && (
        <mesh position={[-b.width / 2 + WALL_T / 2, wallH / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[WALL_T, wallH, b.depth]} />
          <primitive object={wallMat} attach="material" />
        </mesh>
      )}
      {b.visibility.foundationWalls.right && (
        <mesh position={[b.width / 2 - WALL_T / 2, wallH / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[WALL_T, wallH, b.depth]} />
          <primitive object={wallMat} attach="material" />
        </mesh>
      )}

      {/* Subfloor (thin) */}
      <mesh position={[0, subfloorY, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[b.width + 0.12, b.depth + 0.12]} />
        <meshStandardMaterial color={"#d1cdc6"} roughness={0.8} />
      </mesh>

      {/* Joists (2x6), below subfloor */}
      {b.visibility.joists &&
        Array.from({ length: Math.max(6, Math.round(innerW / 0.4)) }).map((_, i, arr) => {
          const x = -innerW / 2 + (i * innerW) / (arr.length - 1);
          return (
            <mesh key={i} position={[x, wallH + joistH / 2, 0]} castShadow>
              <boxGeometry args={[joistW, joistH, innerD]} />
              <meshStandardMaterial color={"#8b6e4a"} roughness={0.85} />
            </mesh>
          );
        })}
    </group>
  );
}
