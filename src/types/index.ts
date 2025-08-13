/// <reference types="@react-three/fiber" />

// This makes all R3F/three JSX tags (mesh, group, boxGeometry, etc.) available globally.
import type { ThreeElements } from "@react-three/fiber";
declare global {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}
export {};
