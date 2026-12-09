import { useEffect, useMemo } from "react";
import * as THREE from "three";
import vert from "@/shaders/particleVertex.glsl?raw";
import frag from "@/shaders/particleFragment.glsl?raw";
import { CFG, densityFactor } from "./particleConfig";
import { SHARED_GLSL, type SharedUniforms } from "./shaderChunks";
import { sampleParticles } from "./sampleParticles";

/** Layer C: real points sampled from the surface, with dust and flakes. */
export function StudentParticles({
  geometry,
  shared,
  proj,
}: {
  geometry: THREE.BufferGeometry;
  shared: SharedUniforms;
  proj: { value: number };
}) {
  const points = useMemo(() => sampleParticles(geometry, densityFactor()), [geometry]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SHARED_GLSL + vert,
        fragmentShader: frag,
        transparent: true,
        depthWrite: false,
        uniforms: {
          ...shared,
          uProj: proj,
          uSize: { value: CFG.sizeMul },
          uDustReach: { value: CFG.dustReach },
          uDustFade: { value: CFG.dustFade },
          uFanAngle: { value: CFG.fanAngle },
          uFlakeSpeed: { value: CFG.flakeSpeed },
          uFlakeTravel: { value: CFG.flakeTravel },
        },
      }),
    [shared, proj],
  );
  useEffect(
    () => () => {
      material.dispose();
      points.dispose();
    },
    [material, points],
  );
  return <points geometry={points} material={material} frustumCulled={false} renderOrder={1} />;
}
