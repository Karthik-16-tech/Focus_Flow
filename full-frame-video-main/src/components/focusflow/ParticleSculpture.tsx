import { useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { gsap } from "gsap";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";

export type ParticleSculptureProps = {
  count: number;
  reducedMotion: boolean;
  scrollProgress: RefObject<number>;
  onReady: () => void;
};

type TexturePixels = {
  data: Uint8ClampedArray;
  width: number;
  height: number;
};

type SampleSource = {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  area: number;
  sampler: MeshSurfaceSampler;
  texturePixels: TexturePixels | null;
};

type LayerKind = 0 | 1 | 2; // 0 = Dense Core (85%), 1 = Surface Detail (10%), 2 = Edge Dissolution (5%)

const MODEL_URL = "/models/student.glb";
const MODEL_HEIGHT = 3.35;
const CURSOR_RADIUS_PX = 50;
const CURSOR_DISPLACEMENT_PX = 31;

const sharedNoiseGlsl = /* glsl */ `
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 10.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0))
      + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  vec3 curlNoise(vec3 p) {
    const float e = 0.08;
    float n1 = snoise(p + vec3(0.0, e, 0.0));
    float n2 = snoise(p - vec3(0.0, e, 0.0));
    float n3 = snoise(p + vec3(0.0, 0.0, e));
    float n4 = snoise(p - vec3(0.0, 0.0, e));
    float n5 = snoise(p + vec3(e, 0.0, 0.0));
    float n6 = snoise(p - vec3(e, 0.0, 0.0));
    float a = (n1 - n2) / (2.0 * e);
    float b = (n3 - n4) / (2.0 * e);
    float c = (n5 - n6) / (2.0 * e);
    return normalize(vec3(a - b, b - c, c - a) + vec3(0.0001));
  }
`;

function createVertexShader(layer: LayerKind): string {
  return /* glsl */ `
    precision highp float;

    attribute vec3 aRestPosition;
    attribute vec3 aStartPosition;
    attribute vec3 aNormal;
    attribute vec3 aColor;
    attribute float aRandom;
    attribute float aSize;
    attribute float aPhase;

    uniform float uTime;
    uniform vec2 uMouse;
    uniform vec2 uMouseVelocity;
    uniform float uMouseActive;
    uniform float uInteractionRadius;
    uniform float uInteractionDisplacementPx;
    uniform float uNoiseFrequency;
    uniform float uNoiseAmplitude;
    uniform float uFormationProgress;
    uniform float uPixelRatio;
    uniform vec2 uResolution;
    uniform float uScrollProgress;
    uniform float uModelHeight;

    varying vec3 vColor;
    varying vec3 vNormal;
    varying vec3 vWorldPos;
    varying float vRandom;
    varying float vCursorLight;
    varying float vOpacity;
    varying float vDepth;
    varying float vEdgeFactor;

    ${sharedNoiseGlsl}

    void main() {
      float localFormation = clamp((uFormationProgress - aRandom * 0.14) / 0.86, 0.0, 1.0);
      localFormation = localFormation * localFormation * (3.0 - 2.0 * localFormation);
      vec3 pointPosition = mix(aStartPosition, aRestPosition, localFormation);

      vec3 viewNormal = normalize(normalMatrix * aNormal);
      float silhouetteWeight = pow(1.0 - abs(viewNormal.z), 1.35);

      ${
        layer === 0
          ? /* glsl */ `
        // Layer 1: Dense structural core - ultra-subtle organic breathing, rock-solid silhouette
        float organic = snoise(aRestPosition * uNoiseFrequency + vec3(uTime * 0.1, aPhase, uTime * 0.07));
        float breathing = sin(uTime * 0.65 + aPhase * 0.4) * 0.0012 * uModelHeight;
        pointPosition += aNormal * organic * (uNoiseAmplitude * 0.42) * uModelHeight;
        pointPosition.y += breathing;
        float dispersionAlpha = 1.0;
      `
          : layer === 1
            ? /* glsl */ `
        // Layer 2: Microscopic surface details - slightly proud of core with fine micro-shimmer
        float organic = snoise(aRestPosition * (uNoiseFrequency * 1.6) + vec3(uTime * 0.14, aPhase, uTime * 0.09));
        pointPosition += aNormal * (0.0028 + organic * uNoiseAmplitude * 0.6 * uModelHeight);
        float dispersionAlpha = 0.92;
      `
            : /* glsl */ `
        // Layer 3: Organic edge dissolution - sparse particles drifting along outer silhouette via curl noise
        vec3 curl = curlNoise(aRestPosition * 1.45 + vec3(uTime * 0.08, aPhase * 0.2, -uTime * 0.06));
        float upperBias = smoothstep(-1.4, 1.2, aRestPosition.y);
        float driftAmount = (0.015 + aRandom * 0.13) * (0.35 + silhouetteWeight * 0.95) * (0.55 + upperBias * 0.45);
        float pulse = 0.78 + 0.22 * sin(uTime * 0.55 + aPhase);
        vec3 outwardDir = normalize(aNormal + curl * 0.85 + vec3(0.0, 0.18, 0.0));
        pointPosition += outwardDir * driftAmount * pulse;
        float dispersionAlpha = (1.0 - smoothstep(0.02, 0.145, driftAmount)) * (0.28 + silhouetteWeight * 0.72);
      `
      }

      vec4 viewPosition = modelViewMatrix * vec4(pointPosition, 1.0);
      vec4 clipPos = projectionMatrix * viewPosition;
      vec2 ndcPos = clipPos.xy / max(0.001, clipPos.w);
      vec2 viewportCss = uResolution / max(uPixelRatio, 1.0);
      vec2 cursorDeltaPixels = (ndcPos - uMouse) * (viewportCss * 0.5);
      float cursorDistance = length(cursorDeltaPixels);
      float cursorFalloff = 1.0 - smoothstep(uInteractionRadius * 0.1, uInteractionRadius, cursorDistance);

      // Convert target pixel displacement (31px) to view-space units at this particle's depth
      float pixelsPerViewUnit = 0.5 * viewportCss.y * projectionMatrix[1][1] / max(0.1, -viewPosition.z);
      float displacementView = uInteractionDisplacementPx / max(1.0, pixelsPerViewUnit);
      vec2 outward = normalize(cursorDeltaPixels + vec2(0.00001));
      vec2 tangent = vec2(-outward.y, outward.x);
      float velocityBoost = min(length(uMouseVelocity) * 0.14, 0.65);
      vec2 cursorFlow = tangent * dot(uMouseVelocity, tangent) * 0.014;
      float swirl = snoise(vec3(ndcPos * 5.0, uTime * 0.35)) * 0.28;

      vec2 displaced = (
        outward * (displacementView * (0.65 + velocityBoost) * cursorFalloff)
        + (cursorFlow + tangent * swirl * displacementView * 0.4) * cursorFalloff
      ) * uMouseActive;

      viewPosition.xy += displaced;
      // Push displaced particles slightly forward in view space so depth-only mesh never clips them
      viewPosition.z += cursorFalloff * uMouseActive * 0.045;
      viewPosition.y -= uScrollProgress * 0.16;

      gl_Position = projectionMatrix * viewPosition;

      // Adaptive point size relative to viewport height for consistent surface coverage
      float viewportScale = clamp(viewportCss.y / 900.0, 0.72, 1.35);
      ${
        layer === 0
          ? `float layerPointScale = 2.65 * viewportScale;`
          : layer === 1
            ? `float layerPointScale = 1.65 * viewportScale;`
            : `float layerPointScale = 1.55 * viewportScale;`
      }
      gl_PointSize = aSize * layerPointScale * uPixelRatio * (6.0 / max(0.5, -viewPosition.z));

      vColor = aColor;
      vNormal = viewNormal;
      vWorldPos = pointPosition;
      vRandom = aRandom;
      vCursorLight = cursorFalloff * uMouseActive;
      vOpacity = smoothstep(0.0, 0.15, localFormation) * (1.0 - uScrollProgress * 0.45) * dispersionAlpha;
      vDepth = clamp((-viewPosition.z) / 10.0, 0.0, 1.0);
      vEdgeFactor = silhouetteWeight;
    }
  `;
}

function createFragmentShader(layer: LayerKind): string {
  return /* glsl */ `
    precision highp float;

    uniform float uLightIntensity;
    uniform vec3 uShadowColor;
    uniform vec3 uMidColor;
    uniform vec3 uHighlightColor;
    uniform vec3 uRimColor;

    varying vec3 vColor;
    varying vec3 vNormal;
    varying vec3 vWorldPos;
    varying float vRandom;
    varying float vCursorLight;
    varying float vOpacity;
    varying float vDepth;
    varying float vEdgeFactor;

    void main() {
      float circle = length(gl_PointCoord - vec2(0.5));
      ${
        layer === 0
          ? `
        if (circle > 0.5 || vOpacity < 0.05) discard;
        float edge = 1.0;
      `
          : `
        float edge = 1.0 - smoothstep(0.28, 0.5, circle);
        if (edge < 0.02 || vOpacity < 0.015) discard;
      `
      }

      vec3 N = normalize(vNormal);
      float sourceTone = dot(vColor, vec3(0.299, 0.587, 0.114));

      // Three-point sculptural lighting + approximate ambient occlusion
      vec3 keyLight = normalize(vec3(-0.42, 0.72, 0.55));
      vec3 fillLight = normalize(vec3(0.58, 0.25, 0.45));
      float keyDiff = max(dot(N, keyLight), 0.0);
      float fillDiff = max(dot(N, fillLight), 0.0);
      float hemi = 0.5 + 0.5 * N.y;

      // Approximate ambient occlusion: darken downward-facing & recessed crevices
      float ao = clamp(0.45 + 0.35 * hemi + 0.20 * abs(N.z), 0.35, 1.0);
      float shade = (0.22 + keyDiff * 0.58 + fillDiff * 0.20) * ao;

      // Subtle per-particle micro-grain so individual particles stay visible up close
      float grain = 0.88 + vRandom * 0.24;
      float tone = clamp(shade * (0.72 + sourceTone * 0.42) * grain, 0.0, 1.0);

      vec3 color = mix(uShadowColor, uMidColor, smoothstep(0.08, 0.62, tone));
      color = mix(color, uHighlightColor, smoothstep(0.58, 0.96, tone));

      // Restrained rim accent on silhouette edges
      float rim = pow(vEdgeFactor, 1.6) * 0.28;
      color = mix(color, uRimColor, rim);

      ${
        layer === 1
          ? `
        // Layer 2: subtle specular micro-glints on surface ridges
        float spec = pow(max(dot(N, normalize(keyLight + vec3(0.0, 0.0, 1.0))), 0.0), 14.0);
        color = mix(color, uRimColor, spec * 0.45 + vRandom * 0.08);
      `
          : ""
      }

      // Subtle localized cursor highlight without neon/bloom blowout
      color = mix(color, uRimColor, vCursorLight * 0.26 * uLightIntensity);

      float finalAlpha = ${layer === 0 ? "1.0" : "edge * vOpacity"};
      gl_FragColor = vec4(color, finalAlpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `;
}

function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function extractTexturePixels(texture: THREE.Texture | null): TexturePixels | null {
  if (!texture?.image || typeof document === "undefined") return null;
  const image = texture.image as {
    width?: number;
    height?: number;
    naturalWidth?: number;
    naturalHeight?: number;
  };
  const width = image.naturalWidth ?? image.width ?? 0;
  const height = image.naturalHeight ?? image.height ?? 0;
  if (width < 1 || height < 1) return null;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;

  try {
    context.drawImage(texture.image as CanvasImageSource, 0, 0, width, height);
    return { data: context.getImageData(0, 0, width, height).data, width, height };
  } catch {
    return null;
  }
}

function buildNormalizedSources(scene: THREE.Group): {
  sources: SampleSource[];
  totalArea: number;
  depthGeometries: THREE.BufferGeometry[];
} {
  scene.updateWorldMatrix(true, true);
  const sourceMeshes: Array<{ mesh: THREE.Mesh; geometry: THREE.BufferGeometry }> = [];
  const bounds = new THREE.Box3();

  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || !object.geometry.getAttribute("position")) return;
    const geometry = object.geometry.clone();
    geometry.applyMatrix4(object.matrixWorld);
    geometry.computeBoundingBox();
    if (!geometry.boundingBox) return;
    bounds.union(geometry.boundingBox);
    sourceMeshes.push({ mesh: object, geometry });
  });

  if (sourceMeshes.length === 0 || bounds.isEmpty()) {
    throw new Error("The student model contains no sampleable mesh geometry.");
  }

  const modelSize = new THREE.Vector3();
  const modelCenter = new THREE.Vector3();
  bounds.getSize(modelSize);
  bounds.getCenter(modelCenter);
  const height = Math.max(modelSize.y, 0.001);
  const scale = MODEL_HEIGHT / height;
  const normalization = new THREE.Matrix4()
    .makeTranslation(
      -modelCenter.x * scale,
      -modelCenter.y * scale - 0.25,
      -modelCenter.z * scale,
    )
    .multiply(new THREE.Matrix4().makeScale(scale, scale, scale));

  const sources: SampleSource[] = [];
  const depthGeometries: THREE.BufferGeometry[] = [];
  let totalArea = 0;

  for (const entry of sourceMeshes) {
    entry.geometry.applyMatrix4(normalization);
    depthGeometries.push(entry.geometry);

    const sourceMaterial = Array.isArray(entry.mesh.material)
      ? entry.mesh.material[0]
      : entry.mesh.material;
    if (!sourceMaterial) continue;

    const samplerMesh = new THREE.Mesh(entry.geometry, sourceMaterial);
    const sampler = new MeshSurfaceSampler(samplerMesh).build();
    const distribution = (sampler as unknown as { distribution: Float32Array | null }).distribution;
    const area = distribution?.[distribution.length - 1] ?? 0;
    if (area <= 0) continue;
    totalArea += area;
    const materialWithMap = sourceMaterial as THREE.Material & { map?: THREE.Texture | null };
    sources.push({
      geometry: entry.geometry,
      material: sourceMaterial,
      area,
      sampler,
      texturePixels: extractTexturePixels(materialWithMap.map ?? null),
    });
  }

  if (sources.length === 0 || totalArea <= 0) {
    throw new Error("The student model has no faces that can form a particle sculpture.");
  }

  return { sources, totalArea, depthGeometries };
}

function sampleLayerGeometry(
  sources: SampleSource[],
  totalArea: number,
  count: number,
  seed: number,
  sizeMin: number,
  sizeMax: number,
): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const restPositions = new Float32Array(count * 3);
  const startPositions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const randoms = new Float32Array(count);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const random = seededRandom(seed);
  const point = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const sampledColor = new THREE.Color();
  const uv = new THREE.Vector2();
  const directions = new THREE.Vector3();
  const allocated = new Map<SampleSource, number>();
  let remaining = count;

  sources.forEach((source, sourceIndex) => {
    const pointsForSource =
      sourceIndex === sources.length - 1
        ? remaining
        : Math.min(remaining, Math.round((count * source.area) / totalArea));
    allocated.set(source, pointsForSource);
    remaining -= pointsForSource;
  });

  let offset = 0;
  for (const source of sources) {
    const pointsForSource = allocated.get(source) ?? 0;
    const materialColor = (source.material as THREE.Material & { color?: THREE.Color }).color;
    const defaultColor = materialColor ?? new THREE.Color(1, 1, 1);
    const vertexColors = source.geometry.getAttribute("color");
    const texture = (source.material as THREE.Material & { map?: THREE.Texture | null }).map;

    for (let index = 0; index < pointsForSource; index += 1) {
      source.sampler.sample(point, normal, sampledColor.setRGB(1, 1, 1), uv);
      normal.normalize();

      const particleIndex = offset + index;
      const attributeOffset = particleIndex * 3;
      const a = random() * Math.PI * 2;
      const z = random() * 2 - 1;
      const ring = Math.sqrt(Math.max(0, 1 - z * z));
      directions.set(Math.cos(a) * ring, z, Math.sin(a) * ring);
      const startDistance = random() * MODEL_HEIGHT * 0.065;

      positions[attributeOffset] = point.x;
      positions[attributeOffset + 1] = point.y;
      positions[attributeOffset + 2] = point.z;
      restPositions[attributeOffset] = point.x;
      restPositions[attributeOffset + 1] = point.y;
      restPositions[attributeOffset + 2] = point.z;
      startPositions[attributeOffset] = point.x + directions.x * startDistance;
      startPositions[attributeOffset + 1] = point.y + directions.y * startDistance;
      startPositions[attributeOffset + 2] = point.z + directions.z * startDistance;
      normals[attributeOffset] = normal.x;
      normals[attributeOffset + 1] = normal.y;
      normals[attributeOffset + 2] = normal.z;

      let red = defaultColor.r;
      let green = defaultColor.g;
      let blue = defaultColor.b;
      if (vertexColors) {
        red *= sampledColor.r;
        green *= sampledColor.g;
        blue *= sampledColor.b;
      }

      if (source.texturePixels && texture) {
        texture.transformUv(uv);
        const x = Math.min(
          source.texturePixels.width - 1,
          Math.max(0, Math.floor(uv.x * source.texturePixels.width)),
        );
        const y = Math.min(
          source.texturePixels.height - 1,
          Math.max(0, Math.floor(uv.y * source.texturePixels.height)),
        );
        const textureOffset = (y * source.texturePixels.width + x) * 4;
        red *= (source.texturePixels.data[textureOffset] ?? 255) / 255;
        green *= (source.texturePixels.data[textureOffset + 1] ?? 255) / 255;
        blue *= (source.texturePixels.data[textureOffset + 2] ?? 255) / 255;
      }
      colors[attributeOffset] = Math.min(1, Math.max(0, red));
      colors[attributeOffset + 1] = Math.min(1, Math.max(0, green));
      colors[attributeOffset + 2] = Math.min(1, Math.max(0, blue));
      randoms[particleIndex] = random();
      sizes[particleIndex] = sizeMin + random() * (sizeMax - sizeMin);
      phases[particleIndex] = random() * Math.PI * 2;
    }
    offset += pointsForSource;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aRestPosition", new THREE.BufferAttribute(restPositions, 3));
  geometry.setAttribute("aStartPosition", new THREE.BufferAttribute(startPositions, 3));
  geometry.setAttribute("aNormal", new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aRandom", new THREE.BufferAttribute(randoms, 1));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.computeBoundingSphere();
  return geometry;
}

function makeUniforms(reducedMotion: boolean) {
  return {
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(100, 100) },
    uMouseVelocity: { value: new THREE.Vector2() },
    uMouseActive: { value: 0 },
    uInteractionRadius: { value: CURSOR_RADIUS_PX },
    uInteractionDisplacementPx: { value: CURSOR_DISPLACEMENT_PX },
    uNoiseFrequency: { value: 1.75 },
    uNoiseAmplitude: { value: reducedMotion ? 0 : 0.0032 },
    uFormationProgress: { value: reducedMotion ? 1 : 0 },
    uPixelRatio: { value: 1 },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uLightIntensity: { value: 0.72 },
    uScrollProgress: { value: 0 },
    uModelHeight: { value: MODEL_HEIGHT },
    uShadowColor: { value: new THREE.Color("#0B1E42") },
    uMidColor: { value: new THREE.Color("#28559C") },
    uHighlightColor: { value: new THREE.Color("#6B9EE2") },
    uRimColor: { value: new THREE.Color("#B8D4F8") },
  };
}

export function ParticleSculpture({
  count,
  reducedMotion,
  scrollProgress,
  onReady,
}: ParticleSculptureProps) {
  const { scene } = useGLTF(MODEL_URL);
  const { camera, gl, size } = useThree();

  const { coreGeo, detailGeo, edgeGeo, depthGeometries } = useMemo(() => {
    const { sources, totalArea, depthGeometries: geoms } = buildNormalizedSources(scene);
    const coreCount = Math.round(count * 0.85);
    const detailCount = Math.round(count * 0.1);
    const edgeCount = Math.max(1000, count - coreCount - detailCount);

    return {
      coreGeo: sampleLayerGeometry(sources, totalArea, coreCount, 2026, 0.9, 1.35),
      detailGeo: sampleLayerGeometry(sources, totalArea, detailCount, 4052, 0.75, 1.2),
      edgeGeo: sampleLayerGeometry(sources, totalArea, edgeCount, 6078, 0.7, 1.25),
      depthGeometries: geoms,
    };
  }, [scene, count]);

  const uniforms = useMemo(() => makeUniforms(reducedMotion), [reducedMotion]);

  const depthMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        colorWrite: false,
        depthWrite: true,
        depthTest: true,
        polygonOffset: true,
        polygonOffsetFactor: 2,
        polygonOffsetUnits: 2,
      }),
    [],
  );

  const coreMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: createVertexShader(0),
        fragmentShader: createFragmentShader(0),
        blending: THREE.NormalBlending,
        transparent: false,
        depthTest: true,
        depthWrite: true,
        toneMapped: false,
      }),
    [uniforms],
  );

  const detailMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: createVertexShader(1),
        fragmentShader: createFragmentShader(1),
        blending: THREE.NormalBlending,
        transparent: true,
        depthTest: true,
        depthWrite: false,
        toneMapped: false,
      }),
    [uniforms],
  );

  const edgeMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: createVertexShader(2),
        fragmentShader: createFragmentShader(2),
        blending: THREE.NormalBlending,
        transparent: true,
        depthTest: true,
        depthWrite: false,
        toneMapped: false,
      }),
    [uniforms],
  );

  const mouseTarget = useRef(new THREE.Vector2());
  const mouseCurrent = useRef(new THREE.Vector2());
  const pointerVelocity = useRef(new THREE.Vector2());
  const activeTarget = useRef(0);
  const activeCurrent = useRef(0);

  useEffect(() => {
    onReady();
  }, [onReady]);

  useEffect(() => {
    if (reducedMotion) {
      uniforms.uFormationProgress.value = 1;
      return;
    }
    const tween = gsap.to(uniforms.uFormationProgress, {
      value: 1,
      duration: 2.0,
      ease: "power2.out",
    });
    return () => {
      tween.kill();
    };
  }, [uniforms, reducedMotion]);

  useEffect(() => {
    const canvas = gl.domElement;

    const handlePointerMove = (event: PointerEvent) => {
      if (reducedMotion) return;
      const bounds = canvas.getBoundingClientRect();
      if (bounds.width <= 0 || bounds.height <= 0) return;
      mouseTarget.current.set(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
      );
      activeTarget.current = 1;
    };

    const handlePointerLeave = () => {
      activeTarget.current = 0;
    };

    canvas.addEventListener("pointermove", handlePointerMove, { passive: true });
    canvas.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    canvas.addEventListener("pointercancel", handlePointerLeave, { passive: true });
    return () => {
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
      canvas.removeEventListener("pointercancel", handlePointerLeave);
    };
  }, [gl, reducedMotion]);

  useEffect(() => {
    return () => {
      coreGeo.dispose();
      detailGeo.dispose();
      edgeGeo.dispose();
      for (const geom of depthGeometries) geom.dispose();
      depthMaterial.dispose();
      coreMaterial.dispose();
      detailMaterial.dispose();
      edgeMaterial.dispose();
    };
  }, [
    coreGeo,
    detailGeo,
    edgeGeo,
    depthGeometries,
    depthMaterial,
    coreMaterial,
    detailMaterial,
    edgeMaterial,
  ]);

  useFrame((_state, delta) => {
    const step = Math.min(delta, 0.05);
    const timeBlend = 1 - Math.exp(-9.0 * step);
    const oldX = mouseCurrent.current.x;
    const oldY = mouseCurrent.current.y;
    mouseCurrent.current.lerp(mouseTarget.current, timeBlend);
    const velocityBlend = 1 - Math.exp(-6.5 * step);
    const velocityX = step > 0 ? (mouseCurrent.current.x - oldX) / step : 0;
    const velocityY = step > 0 ? (mouseCurrent.current.y - oldY) / step : 0;
    pointerVelocity.current.x += (velocityX - pointerVelocity.current.x) * velocityBlend;
    pointerVelocity.current.y += (velocityY - pointerVelocity.current.y) * velocityBlend;
    activeCurrent.current +=
      (activeTarget.current - activeCurrent.current) * (1 - Math.exp(-4.8 * step));

    const pixelRatio = gl.getPixelRatio();
    uniforms.uTime.value += reducedMotion ? 0 : step;
    uniforms.uMouse.value.copy(mouseCurrent.current);
    uniforms.uMouseVelocity.value.copy(pointerVelocity.current);
    uniforms.uMouseActive.value = reducedMotion ? 0 : activeCurrent.current;
    uniforms.uScrollProgress.value +=
      ((scrollProgress.current ?? 0) - uniforms.uScrollProgress.value) *
      (1 - Math.exp(-5.5 * step));
    uniforms.uPixelRatio.value = pixelRatio;
    uniforms.uResolution.value.set(size.width * pixelRatio, size.height * pixelRatio);
    uniforms.uLightIntensity.value = reducedMotion ? 0 : 0.72;
    if (camera.matrixWorldAutoUpdate) camera.updateMatrixWorld();
  });

  return (
    <group>
      {/* Invisible depth-only occlusion pass so rear-facing particles never bleed through the front */}
      {depthGeometries.map((geom, index) => (
        <mesh
          key={index}
          geometry={geom}
          material={depthMaterial}
          renderOrder={0}
          frustumCulled={false}
        />
      ))}

      {/* Layer 1: Dense structural core (85%) */}
      <points
        geometry={coreGeo}
        material={coreMaterial}
        renderOrder={1}
        frustumCulled={false}
      />

      {/* Layer 2: Microscopic surface details (10%) */}
      <points
        geometry={detailGeo}
        material={detailMaterial}
        renderOrder={2}
        frustumCulled={false}
      />

      {/* Layer 3: Organic edge dissolution (5%) */}
      <points
        geometry={edgeGeo}
        material={edgeMaterial}
        renderOrder={3}
        frustumCulled={false}
      />
    </group>
  );
}

if (typeof window !== "undefined") {
  useGLTF.preload(MODEL_URL);
}
