import { useEffect, useMemo } from "react";
import * as THREE from "three";
import vert from "@/shaders/surfaceVertex.glsl?raw";
import frag from "@/shaders/surfaceFragment.glsl?raw";
import { CFG } from "./particleConfig";
import { SHARED_GLSL, type SharedUniforms } from "./shaderChunks";

/** Layer A + B: opaque structural surface with object-space particle grain. */
export function StudentSurface({
  geometry,
  shared,
}: {
  geometry: THREE.BufferGeometry;
  shared: SharedUniforms;
}) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SHARED_GLSL + vert,
        fragmentShader: SHARED_GLSL + frag,
        side: THREE.DoubleSide,
        uniforms: {
          ...shared,
          uGrainScale: { value: CFG.grainScale },
          uKey: { value: CFG.light.key },
          uFill: { value: CFG.light.fill },
          uTop: { value: CFG.light.top },
          uFront: { value: CFG.light.front },
          uSpec: { value: CFG.light.spec },
          uShade: { value: CFG.light.shade },
          uRidge: { value: CFG.light.ridge },
        },
      }),
    [shared],
  );
  useEffect(() => () => material.dispose(), [material]);
  return <mesh geometry={geometry} material={material} frustumCulled={false} />;
}
