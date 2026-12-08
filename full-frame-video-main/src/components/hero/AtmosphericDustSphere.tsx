import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { CFG } from "./particleConfig";

const vertShader = /* glsl */ `
  attribute vec4 aSeed;

  uniform float uTime;
  uniform float uSize;
  uniform float uProj;
  uniform vec2 uMouseView;
  uniform float uMouseStrength;
  uniform vec3 uDeep;
  uniform vec3 uDark;
  uniform vec3 uMid;
  uniform vec3 uLight;
  uniform vec3 uIce;

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec3 p = position;
    float slowTime = uTime * (0.16 + aSeed.x * 0.12);
    p += vec3(
      sin(slowTime + aSeed.x * 31.0),
      cos(slowTime * 0.83 + aSeed.y * 37.0),
      sin(slowTime * 0.71 + aSeed.z * 41.0)
    ) * (0.003 + aSeed.w * 0.005);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec2 delta = mv.xy - uMouseView;
    float influence = exp(-dot(delta, delta) / 0.016);
    vec2 direction = delta / max(length(delta), 0.0001);
    float swirl = (aSeed.z - 0.5) * 0.45;
    vec2 flow = normalize(direction + vec2(-direction.y, direction.x) * swirl);
    mv.xy += flow * influence * 0.038 * uMouseStrength * (0.5 + aSeed.y);
    mv.z += influence * 0.015 * uMouseStrength;
    gl_Position = projectionMatrix * mv;

    float lowerFade = smoothstep(-0.18, 0.08, position.y);
    vAlpha = (0.18 + aSeed.y * 0.48) * lowerFade;
    gl_PointSize = max(uSize * (0.0012 + aSeed.w * 0.0018) * uProj / -mv.z, 1.0);

    float colorSeed = aSeed.z;
    if (colorSeed < 0.38) vColor = mix(uDeep, uMid, colorSeed / 0.38);
    else if (colorSeed < 0.86) vColor = mix(uMid, uLight, (colorSeed - 0.38) / 0.48);
    else vColor = mix(uLight, uIce, (colorSeed - 0.86) / 0.14);
    vColor = mix(vColor, uIce, influence * uMouseStrength * 0.22);
  }
`;

const fragShader = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float a = (1.0 - smoothstep(0.3, 0.5, length(uv))) * vAlpha;
    if (a < 0.02) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;

function createAtmosphereGeometry(count = 18000) {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 4);
  let made = 0;
  let guard = 0;

  while (made < count && guard < count * 20) {
    guard++;
    const theta = Math.random() * Math.PI * 2;
    const cosPhi = Math.random() * 2 - 1;
    const sinPhi = Math.sqrt(1 - cosPhi * cosPhi);
    const radius = 0.38 + Math.pow(Math.random(), 0.32) * 0.62;
    const x = Math.cos(theta) * sinPhi * radius * 0.62;
    const y = 0.52 + cosPhi * radius * 0.68;
    const z = -0.09 + Math.sin(theta) * sinPhi * radius * (Math.random() < 0.14 ? 0.3 : -0.34);

    // Keep center open for student model
    const central = Math.abs(x) < 0.24 && y > 0.24 && y < 0.93 && z > -0.12;
    if (central && Math.random() < 0.82) continue;

    positions.set([x, y, z], made * 3);
    seeds.set([Math.random(), Math.random(), Math.random(), Math.random()], made * 4);
    made++;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions.subarray(0, made * 3), 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds.subarray(0, made * 4), 4));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.52, 0), 1.2);
  return geometry;
}

export function AtmosphericDustSphere({
  proj,
  reduced,
}: {
  proj: { value: number };
  reduced: boolean;
}) {
  const { camera, gl } = useThree();
  const mouseViewRef = useRef(new THREE.Vector2(999, 999));
  const mouseStrengthRef = useRef(0);
  const rectRef = useRef<DOMRect | null>(null);

  const geometry = useMemo(() => createAtmosphereGeometry(18000), []);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: CFG.sizeMul * 0.85 },
      uProj: proj,
      uMouseView: { value: new THREE.Vector2(999, 999) },
      uMouseStrength: { value: 0 },
      uDeep: { value: new THREE.Color(CFG.palette.deep) },
      uDark: { value: new THREE.Color(CFG.palette.dark) },
      uMid: { value: new THREE.Color(CFG.palette.mid) },
      uLight: { value: new THREE.Color(CFG.palette.light) },
      uIce: { value: new THREE.Color(CFG.palette.ice) },
    }),
    [proj],
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertShader,
        fragmentShader: fragShader,
        transparent: true,
        depthWrite: false,
        uniforms,
      }),
    [uniforms],
  );

  useEffect(() => {
    const updateRect = () => {
      rectRef.current = gl.domElement.getBoundingClientRect();
    };
    updateRect();
    window.addEventListener("resize", updateRect, { passive: true });
    window.addEventListener("scroll", updateRect, { passive: true });
    return () => {
      window.removeEventListener("resize", updateRect);
      window.removeEventListener("scroll", updateRect);
    };
  }, [gl]);

  useEffect(() => {
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const raycaster = new THREE.Raycaster();
    const hit = new THREE.Vector3();
    const ndc = new THREE.Vector2();

    const onPointerMove = (e: PointerEvent) => {
      if (reduced || e.pointerType === "touch") return;
      const rect = rectRef.current;
      if (!rect || rect.width <= 0 || rect.height <= 0) return;
      ndc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -(((e.clientY - rect.top) / rect.height) * 2 - 1),
      );
      if (Math.abs(ndc.x) > 1 || Math.abs(ndc.y) > 1) return;
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(plane, hit)) {
        hit.applyMatrix4(camera.matrixWorldInverse);
        mouseViewRef.current.set(hit.x, hit.y);
        mouseStrengthRef.current = 1.0;
      }
    };

    const onLeave = () => {
      mouseStrengthRef.current = 0;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [camera, reduced]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!reduced) uniforms.uTime.value += dt;
    uniforms.uMouseView.value.x = THREE.MathUtils.damp(
      uniforms.uMouseView.value.x,
      mouseViewRef.current.x,
      CFG.mouseDamping,
      dt,
    );
    uniforms.uMouseView.value.y = THREE.MathUtils.damp(
      uniforms.uMouseView.value.y,
      mouseViewRef.current.y,
      CFG.mouseDamping,
      dt,
    );
    uniforms.uMouseStrength.value = THREE.MathUtils.damp(
      uniforms.uMouseStrength.value,
      mouseStrengthRef.current,
      CFG.recoveryDamping,
      dt,
    );
    mouseStrengthRef.current *= Math.exp(-dt * 1.1);
  });

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  return <points geometry={geometry} material={material} frustumCulled={false} renderOrder={0} />;
}
