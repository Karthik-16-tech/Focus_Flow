import * as THREE from "three";
import noise from "@/shaders/noise.glsl?raw";
import head from "@/shaders/headDeformation.glsl?raw";
import { CFG } from "./particleConfig";

export const SHARED_GLSL = `${noise}\n${head}\n`;

export type SharedUniforms = ReturnType<typeof createSharedUniforms>;

/** One set of uniform objects shared by surface and particles so they deform in lockstep. */
export function createSharedUniforms() {
  const c = (hex: string) => ({ value: new THREE.Color(hex) });
  return {
    uYaw: { value: 0 },
    uPitch: { value: 0 },
    uNeckLo: { value: CFG.neckLo as number },
    uNeckHi: { value: CFG.neckHi as number },
    uPivot: { value: new THREE.Vector3(...CFG.pivot) },
    uNeckMask: { value: new THREE.Vector3(...CFG.neckMask) },
    uTime: { value: 0 },
    uFormation: { value: 0 },
    uMouseView: { value: new THREE.Vector2(99, 99) },
    uMouseStrength: { value: 0 },
    uNavClearance: { value: new THREE.Vector3(1, -1, 1) },
    uDeep: c(CFG.palette.deep),
    uDark: c(CFG.palette.dark),
    uMid: c(CFG.palette.mid),
    uLight: c(CFG.palette.light),
    uIce: c(CFG.palette.ice),
  };
}
