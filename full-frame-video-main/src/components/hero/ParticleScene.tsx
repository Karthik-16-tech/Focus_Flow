import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { gsap } from "gsap";
import * as THREE from "three";
import { CFG, navigationClearance, sculptureTopMargin } from "./particleConfig";
import { createSharedUniforms } from "./shaderChunks";
import { useStudentGeometry } from "./useStudentGeometry";
import { StudentSurface } from "./StudentSurface";
import { StudentParticles } from "./StudentParticles";
import { AtmosphericDustSphere } from "./AtmosphericDustSphere";
import { createHeadTracker, usePointer, type PointerState } from "./useHeadTracking";
import { createParticleInteraction } from "./useParticleInteraction";

type Layout = "desktop" | "mobile";

function Sculpture({
  pointer,
  layout,
  reduced,
  onReady,
}: {
  pointer: RefObject<PointerState>;
  layout: Layout;
  reduced: boolean;
  onReady: () => void;
}) {
  const geometry = useStudentGeometry();
  const shared = useMemo(() => createSharedUniforms(), []);
  const proj = useMemo(() => ({ value: 800 }), []);
  const head = useMemo(() => createHeadTracker(), []);
  const inter = useMemo(() => createParticleInteraction(), []);
  const group = useRef<THREE.Group>(null);
  const { camera, size, gl } = useThree();
  const frames = useRef(0);
  const headNdc = useRef({ x: 0, y: 0 });
  const rectRef = useRef<DOMRect | null>(null);
  const tmp = useMemo(() => new THREE.Vector3(), []);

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

  const [formationStarted, setFormationStarted] = useState(false);

  useEffect(() => {
    if (!formationStarted) return;
    if (reduced) {
      shared.uFormation.value = 1;
      return;
    }
    shared.uFormation.value = 0;
    const tween = gsap.to(shared.uFormation, {
      value: 1,
      duration: 2.1,
      ease: "power2.out",
    });
    return () => {
      tween.kill();
    };
  }, [formationStarted, reduced, shared]);

  // Frame the sculpture: fixed camera, sculpture offset to the right on desktop.
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = CFG.fov;
    const visH = 1 / CFG.heightFill;
    const dist = visH / (2 * Math.tan(THREE.MathUtils.degToRad(CFG.fov / 2)));
    const camY = 1 + sculptureTopMargin(size.height, layout === "desktop") * visH - visH / 2;
    cam.position.set(0, camY, dist);
    cam.lookAt(0, camY, 0);
    cam.updateProjectionMatrix();
    const g = group.current;
    if (g) g.position.x = 0;
    proj.value = (size.height * gl.getPixelRatio()) / (2 * Math.tan(THREE.MathUtils.degToRad(CFG.fov / 2)));
    shared.uNavClearance.value.set(...navigationClearance(size.height, gl.getPixelRatio(), layout === "desktop"));
  }, [camera, size, layout, gl, proj, shared]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = pointer.current;
    if (!reduced) shared.uTime.value += dt;
    // Head position in window NDC for aiming
    tmp.set(CFG.pivot[0] + (group.current?.position.x ?? 0), 0.78, 0).project(state.camera);
    const rect = rectRef.current;
    if (rect && rect.width > 0 && rect.height > 0) {
      headNdc.current.x = ((rect.left + ((tmp.x + 1) / 2) * rect.width) / window.innerWidth) * 2 - 1;
      headNdc.current.y = -(((rect.top + ((1 - tmp.y) / 2) * rect.height) / window.innerHeight) * 2 - 1);
      head.update(dt, state.clock.elapsedTime, p, headNdc.current, reduced);
      shared.uYaw.value = head.state.yaw;
      shared.uPitch.value = head.state.pitch;
      inter.update(dt, p, rect, state.camera, 0.08, reduced);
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
    <group ref={group}>
      <AtmosphericDustSphere proj={proj} reduced={reduced} />
      <StudentSurface geometry={geometry} shared={shared} />
      <StudentParticles geometry={geometry} shared={shared} proj={proj} />
    </group>
  );
}

export default function ParticleScene({ layout }: { layout: Layout }) {
  const wrap = useRef<HTMLDivElement>(null);
  const pointer = usePointer();
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    const el = wrap.current;
    const io = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting), { threshold: 0 });
    if (el) io.observe(el);
    return () => {
      mq.removeEventListener("change", on);
      io.disconnect();
    };
  }, []);

  return (
    <div
      ref={wrap}
      className="sculpture-fade pointer-events-none absolute inset-0 z-[2] transition-opacity duration-1000"
      style={{ opacity: ready ? 1 : 0 }}
      data-scene-ready={ready ? "" : undefined}
    >
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
        }}
        camera={{ fov: CFG.fov, near: 0.1, far: 20, position: [0, 0.5, 3] }}
        style={{ pointerEvents: "none", background: "transparent" }}
      >
        <Suspense fallback={null}>
          <Sculpture pointer={pointer} layout={layout} reduced={reduced} onReady={() => setReady(true)} />
        </Suspense>
      </Canvas>
    </div>
  );
}
