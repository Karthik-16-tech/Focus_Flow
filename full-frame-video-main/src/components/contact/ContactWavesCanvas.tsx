import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uLayer;
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vNormal;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float t = uTime * (0.28 + uLayer * 0.05);
    float wave1 = sin(pos.x * 0.72 + t + uLayer * 1.4) * 0.34;
    float wave2 = cos(pos.x * 1.35 - t * 0.8 + pos.y * 0.9) * 0.16;
    float pointerLift = (uPointer.x * 0.12 * sin(pos.x * 0.5) + uPointer.y * 0.08) * (1.0 - uLayer * 0.25);

    // Sculpted crest rising toward the bottom-right & gentle rise on bottom-left
    float edgeSweep = smoothstep(-2.0, 4.5, pos.x) * 0.75 + smoothstep(2.0, -4.5, pos.x) * 0.38;
    float zDisp = wave1 + wave2 + pointerLift;
    pos.y += (wave1 * 0.45 + wave2 * 0.35 + edgeSweep) * (0.85 + uLayer * 0.12);
    pos.z += zDisp;

    vElevation = pos.y * 0.45 + zDisp * 0.5;
    vNormal = normalize(vec3(-cos(pos.x * 0.72 + t) * 0.28, 1.0, 0.45));

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uLayer;
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vNormal;

  void main() {
    vec3 iceBlue = vec3(0.84, 0.92, 0.99);
    vec3 skyBlue = vec3(0.36, 0.67, 0.98);
    vec3 royalBlue = vec3(0.0, 0.38, 0.98);
    vec3 deepBlue = vec3(0.02, 0.22, 0.68);

    float shade = clamp(vElevation * 0.55 + 0.45, 0.0, 1.0);
    vec3 baseCol = mix(royalBlue, skyBlue, smoothstep(0.15, 0.75, shade));
    baseCol = mix(baseCol, iceBlue, smoothstep(0.65, 1.0, vUv.y) * 0.72);
    baseCol = mix(deepBlue, baseCol, 0.55 + uLayer * 0.22);

    // Soft silk specular highlight
    vec3 lightDir = normalize(vec3(-0.35, 0.85, 0.65));
    float spec = pow(max(dot(normalize(vNormal), lightDir), 0.0), 10.0);
    vec3 finalColor = baseCol + vec3(0.75, 0.9, 1.0) * spec * 0.32;

    // Fade top edge smoothly into transparent background
    float topFade = smoothstep(0.0, 0.28, vUv.y) * (1.0 - smoothstep(0.72, 1.0, vUv.y));
    float alpha = clamp((0.36 + uLayer * 0.22) * (0.65 + topFade * 0.55), 0.0, 0.86);

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

function SilkWaveRibbon({
  layer,
  position,
  rotation,
  pointer,
  reduced,
}: {
  layer: number;
  position: [number, number, number];
  rotation: [number, number, number];
  pointer: React.RefObject<{ x: number; y: number }>;
  reduced: boolean;
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const smoothPointer = useRef(new THREE.Vector2(0, 0));

  const uniforms = useMemo(
    () => ({
      uTime: { value: layer * 1.3 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uLayer: { value: layer },
    }),
    [layer],
  );

  useFrame((_, delta) => {
    const mat = matRef.current;
    if (!mat) return;
    const dt = Math.min(delta, 0.05);
    if (!reduced) {
      mat.uniforms.uTime.value += dt;
    }
    const px = pointer.current?.x ?? 0;
    const py = pointer.current?.y ?? 0;
    smoothPointer.current.x = THREE.MathUtils.damp(smoothPointer.current.x, px, 4, dt);
    smoothPointer.current.y = THREE.MathUtils.damp(smoothPointer.current.y, py, 4, dt);
    mat.uniforms.uPointer.value.copy(smoothPointer.current);
  });

  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[14, 2.35, 96, 24]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export function ContactWavesCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [visible, setVisible] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMq = () => setReduced(mq.matches);
    mq.addEventListener("change", onMq);

    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const el = wrapRef.current;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(!!entry?.isIntersecting),
      { threshold: 0 },
    );
    if (el) io.observe(el);

    return () => {
      mq.removeEventListener("change", onMq);
      window.removeEventListener("pointermove", onMove);
      io.disconnect();
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="ff-contact-waves pointer-events-none relative h-[150px] w-full overflow-hidden sm:h-[190px] md:h-[220px]"
      aria-hidden="true"
    >
      {mounted && (
        <Canvas
          frameloop={visible ? "always" : "never"}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          camera={{ position: [0, 0.35, 5.2], fov: 38 }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
          }}
          style={{ background: "transparent" }}
        >
          <SilkWaveRibbon
            layer={0}
            position={[0.4, -0.78, -0.5]}
            rotation={[-0.42, 0.05, -0.06]}
            pointer={pointerRef}
            reduced={reduced}
          />
          <SilkWaveRibbon
            layer={1}
            position={[-0.2, -0.92, 0.1]}
            rotation={[-0.36, -0.04, 0.04]}
            pointer={pointerRef}
            reduced={reduced}
          />
          <SilkWaveRibbon
            layer={2}
            position={[0.8, -1.02, 0.65]}
            rotation={[-0.3, 0.06, -0.03]}
            pointer={pointerRef}
            reduced={reduced}
          />
        </Canvas>
      )}
    </div>
  );
}
