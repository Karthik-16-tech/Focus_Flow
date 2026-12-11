import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { gsap } from "gsap";
import * as THREE from "three";
import model6Url from "@/assets/model (6).glb?url";
import { createSharedUniforms } from "@/components/hero/shaderChunks";
import { useStudentGeometry } from "@/components/hero/useStudentGeometry";
import { StudentSurface } from "@/components/hero/StudentSurface";
import { StudentParticles } from "@/components/hero/StudentParticles";
import { usePointer, type PointerState } from "@/components/hero/useHeadTracking";
import { createParticleInteraction } from "@/components/hero/useParticleInteraction";

/**
 * Configurable framing and orientation for the onboarding 3D student.
 * `rotationY` turns the +Z facing GLB toward the left-side welcome content
 * in a three-quarter side profile.
 */
export const ONBOARDING_STUDENT_CONFIG = {
  fov: 32,
  cameraPosition: [0, 0.72, 1.82] as const,
  cameraLookAt: [0, 0.70, 0] as const,
  modelPosition: [0.06, 0.06, 0] as const,
  modelScale: 1.12,
  rotationY: -Math.PI * 0.36, // ~ -65 deg: side-facing 3/4 profile looking left
} as const;

function hasWebGL(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function OnboardingSculpture({
  pointer,
  reduced,
  onReady,
}: {
  pointer: RefObject<PointerState>;
  reduced: boolean;
  onReady: () => void;
}) {
  const geometry = useStudentGeometry(model6Url);
  const shared = useMemo(() => {
    const u = createSharedUniforms();
    // Deep navy -> royal blue -> ice-blue highlight palette
    u.uDeep.value.set("#071A3A");
    u.uDark.value.set("#10336A");
    u.uMid.value.set("#1C56A4");
    u.uLight.value.set("#4C8CE0");
    u.uIce.value.set("#7ABFFF");
    return u;
  }, []);
  const proj = useMemo(() => ({ value: 800 }), []);
  const inter = useMemo(() => createParticleInteraction(), []);
  const group = useRef<THREE.Group>(null);
  const { camera, size, gl } = useThree();
  const frames = useRef(0);
  const rectRef = useRef<DOMRect | null>(null);
  const [formationStarted, setFormationStarted] = useState(false);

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
    if (!formationStarted) return;
    if (reduced) {
      shared.uFormation.value = 1;
      return;
    }
    shared.uFormation.value = 0;
    const tween = gsap.to(shared.uFormation, {
      value: 1,
      duration: 0.85,
      delay: 0.15,
      ease: "power3.out",
    });
    return () => {
      tween.kill();
    };
  }, [formationStarted, reduced, shared]);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = ONBOARDING_STUDENT_CONFIG.fov;
    cam.position.set(...ONBOARDING_STUDENT_CONFIG.cameraPosition);
    cam.lookAt(...ONBOARDING_STUDENT_CONFIG.cameraLookAt);
    cam.updateProjectionMatrix();

    proj.value =
      (size.height * gl.getPixelRatio()) /
      (2 * Math.tan(THREE.MathUtils.degToRad(ONBOARDING_STUDENT_CONFIG.fov / 2)));
    shared.uNavClearance.value.set(size.height * gl.getPixelRatio(), -1, 1);
  }, [camera, size, gl, proj, shared]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = pointer.current;

    if (!reduced) {
      shared.uTime.value += dt;
      if (group.current) {
        group.current.position.y =
          ONBOARDING_STUDENT_CONFIG.modelPosition[1] +
          Math.sin(state.clock.elapsedTime * 1.1) * 0.004;
      }
    }

    // Keep side-facing pose fixed (no head rotation toward cursor)
    shared.uYaw.value = 0;
    shared.uPitch.value = 0;

    const rect = rectRef.current;
    if (rect && rect.width > 0 && rect.height > 0) {
      inter.update(dt, p, rect, state.camera, 0.05, reduced);
      shared.uMouseView.value.copy(inter.state.view);
      shared.uMouseStrength.value = inter.state.strength;
    }

    if (frames.current === 1) {
      setFormationStarted(true);
      onReady();
    }
    frames.current++;
  });

  return (
    <group
      ref={group}
      position={[...ONBOARDING_STUDENT_CONFIG.modelPosition]}
      rotation={[0, ONBOARDING_STUDENT_CONFIG.rotationY, 0]}
      scale={ONBOARDING_STUDENT_CONFIG.modelScale}
    >
      <StudentSurface geometry={geometry} shared={shared} />
      <StudentParticles geometry={geometry} shared={shared} proj={proj} />
    </group>
  );
}

export function OnboardingStudentScene({ reduced = false }: { reduced?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const pointer = usePointer();
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [webglOk] = useState(hasWebGL);

  useEffect(() => {
    const el = wrap.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting), {
      threshold: 0,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!webglOk) {
    return (
      <div className="pointer-events-none flex h-full w-full items-end justify-center">
        <div className="h-[72%] w-[70%] rounded-t-full bg-gradient-to-t from-[#10336A]/20 via-[#7ABFFF]/15 to-transparent blur-2xl" />
      </div>
    );
  }

  return (
    <div
      ref={wrap}
      className="pointer-events-none relative h-full w-full transition-opacity duration-700"
      style={{
        opacity: ready ? 1 : 0,
        maskImage: "linear-gradient(to bottom, black 82%, transparent 100%)",
        WebkitMaskImage: "linear-gradient(to bottom, black 82%, transparent 100%)",
      }}
      data-scene-ready={ready ? "true" : undefined}
    >
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
        }}
        camera={{
          fov: ONBOARDING_STUDENT_CONFIG.fov,
          near: 0.1,
          far: 20,
          position: [...ONBOARDING_STUDENT_CONFIG.cameraPosition],
        }}
        style={{ pointerEvents: "none", background: "transparent" }}
      >
        <Suspense fallback={null}>
          <OnboardingSculpture
            pointer={pointer}
            reduced={reduced}
            onReady={() => setReady(true)}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
