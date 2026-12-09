import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { PRODUCT_DEMO_VIDEO } from "@/lib/product-config";
import {
  cameraShot,
  contactShadow,
  focusBlur,
  laptopPose,
  lidAngle,
  LID_OPEN_ANGLE,
  screenState,
  stageState,
} from "@/lib/product-timeline";

import { createRig, Laptop, SCREEN_H, SCREEN_W } from "./Laptop";
import {
  createLogoTexture,
  createPosterTexture,
  createShadowTexture,
  createSlideTexture,
  loadDemoVideo,
} from "./screenTextures";
import { Stone } from "./Stone";
import slidePlanUrl from "@/assets/about/image.png";
import slideStudyTrackUrl from "@/assets/about/image copy.png";
import slideCreateUrl from "@/assets/about/image copy 2.png";

const REST_Y = 0.004;
const MAX_TILT = 0.042;
const damp = THREE.MathUtils.damp;

function Stage({
  mobile,
  active,
  onFocus,
}: {
  mobile: boolean;
  active: boolean;
  onFocus: (px: number) => void;
}) {
  const rig = useMemo(createRig, []);
  const shadow = useRef<THREE.Mesh>(null);
  const shadowMat = useRef<THREE.MeshBasicMaterial>(null);
  const size = useThree((s) => s.size);

  const logoTexture = useMemo(createLogoTexture, []);
  const posterTexture = useMemo(createPosterTexture, []);
  const shadowTexture = useMemo(createShadowTexture, []);
  const slideTextures = useMemo(() => {
    const aspect = SCREEN_W / SCREEN_H;
    return [
      createSlideTexture(slidePlanUrl, aspect),
      createSlideTexture(slideStudyTrackUrl, aspect),
      createSlideTexture(slideCreateUrl, aspect),
    ] as const;
  }, []);
  const [demo, setDemo] = useState<{ video: HTMLVideoElement; texture: THREE.VideoTexture } | null>(null);

  useEffect(() => {
    let alive = true;
    let loaded: { video: HTMLVideoElement; texture: THREE.VideoTexture } | null = null;
    void loadDemoVideo(PRODUCT_DEMO_VIDEO, SCREEN_W / SCREEN_H).then((result) => {
      if (!result) return;
      if (!alive) {
        result.texture.dispose();
        return;
      }
      loaded = result;
      setDemo(result);
    });
    return () => {
      alive = false;
      loaded?.video.pause();
      loaded?.texture.dispose();
    };
  }, []);

  useEffect(() => {
    if (!active) demo?.video.pause();
  }, [active, demo]);

  const live = useRef({
    started: false,
    u: 0,
    px: 0,
    py: 0,
    look: new THREE.Vector3(),
    pos: new THREE.Vector3(),
  });

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = live.current;
    const snap = !s.started || stageState.frozen;
    const t = stageState.t;
    s.u = snap ? stageState.u : damp(s.u, stageState.u, 7, dt);

    const pose = laptopPose(t);
    const angle = lidAngle(t);
    const open = angle / LID_OPEN_ANGLE;

    const lead = stageState.reduced || mobile ? 0 : open;
    s.px = damp(s.px, stageState.pointerX * lead, 3, dt);
    s.py = damp(s.py, stageState.pointerY * lead, 3, dt);

    if (rig.root) {
      rig.root.position.y = REST_Y + pose.y;
      rig.root.rotation.set(pose.rx + s.py * MAX_TILT * 0.4, pose.ry + s.px * MAX_TILT, pose.rz);
    }
    if (rig.lid) rig.lid.rotation.x = -angle;

    const screen = screenState(t);
    const u = s.u;
    const smoothstep = (a: number, b: number, x: number) => {
      const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return k * k * (3 - 2 * k);
    };
    const s0 = smoothstep(0.22, 0.28, u) * (1 - smoothstep(0.37, 0.42, u));
    const s1 = smoothstep(0.37, 0.42, u) * (1 - smoothstep(0.64, 0.69, u));
    const s2 = smoothstep(0.64, 0.69, u);
    const slideSum = Math.min(1, s0 + s1 + s2);

    if (rig.logo) rig.logo.opacity = screen.logo;
    if (rig.demo) rig.demo.opacity = screen.demo * (1 - slideSum);
    if (rig.slides[0]) rig.slides[0].opacity = screen.demo * s0;
    if (rig.slides[1]) rig.slides[1].opacity = screen.demo * s1;
    if (rig.slides[2]) rig.slides[2].opacity = screen.demo * s2;
    if (rig.glow) rig.glow.intensity = (screen.logo * 0.5 + screen.demo * 1.6) * 1.2;
    if (demo) {
      const shouldPlay = screen.demo > 0.05 && active;
      if (shouldPlay && demo.video.paused) void demo.video.play().catch(() => undefined);
      if (!shouldPlay && !demo.video.paused) demo.video.pause();
    }

    const cs = contactShadow(pose.y);
    if (shadow.current) shadow.current.scale.set(4.3 * cs.scale, 3.2 * cs.scale, 1);
    if (shadowMat.current) shadowMat.current.opacity = cs.opacity;
    onFocus(focusBlur(pose.y));

    const aspect = size.width / Math.max(size.height, 1);
    const shot = cameraShot(t, s.u, pose.y, aspect < 1.2);
    const reach = Math.max(1, 1.02 / aspect);
    const tx = shot.look[0] + (shot.pos[0] - shot.look[0]) * reach + s.px * 0.22;
    const ty = shot.look[1] + (shot.pos[1] - shot.look[1]) * reach - s.py * 0.1;
    const tz = shot.look[2] + (shot.pos[2] - shot.look[2]) * reach;
    const lookY = shot.look[1] + (reach - 1) * 0.55;
    if (snap) {
      s.pos.set(tx, ty, tz);
      s.look.set(shot.look[0], lookY, shot.look[2]);
      s.started = true;
    } else {
      s.pos.set(damp(s.pos.x, tx, 5, dt), damp(s.pos.y, ty, 5, dt), damp(s.pos.z, tz, 5, dt));
      s.look.set(
        damp(s.look.x, shot.look[0], 5, dt),
        damp(s.look.y, lookY, 5, dt),
        damp(s.look.z, shot.look[2], 5, dt),
      );
    }
    state.camera.position.copy(s.pos);
    state.camera.lookAt(s.look);
  });

  return (
    <>
      <Laptop
        rig={rig}
        logoTexture={logoTexture}
        demoTexture={demo?.texture ?? posterTexture}
        slideTextures={slideTextures}
      />
      <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0.05]} renderOrder={-1}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          ref={shadowMat}
          map={shadowTexture}
          color="#000000"
          transparent
          opacity={0}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </>
  );
}

export default function LaptopScene({
  active,
  onSceneReady,
}: {
  active: boolean;
  onSceneReady?: () => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [mobile] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 767px)").matches : false,
  );

  // Skip per-frame full-canvas CSS blur so the landing stays locked at 60fps
  const onFocus = useCallback(() => {}, []);

  const onReady = useCallback(() => {
    wrap.current?.setAttribute("data-scene-ready", "true");
    onSceneReady?.();
  }, [onSceneReady]);

  return (
    <div ref={wrap} className="h-full w-full">
      <Canvas
        dpr={mobile ? [1, 1.35] : [1, 1.5]}
        frameloop={active ? "always" : "never"}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
        }}
        camera={{ fov: 30, near: 0.1, far: 60, position: [0.6, 1.25, 10.6] }}
      >
        <hemisphereLight args={["#ffffff", "#9fb4d6", 0.55]} />
        <directionalLight position={[3.5, 7, 4.5]} intensity={2.4} color="#ffffff" />
        <directionalLight position={[-5, 2.5, 3]} intensity={0.7} color="#cfe0ff" />

        <Environment resolution={128} frames={1}>
          <color attach="background" args={["#dfe9fb"]} />
          <Lightformer form="rect" intensity={5} color="#ffffff" position={[0, 6, 1]} rotation-x={Math.PI / 2} scale={[9, 5, 1]} />
          <Lightformer form="rect" intensity={3.2} color="#ffffff" position={[6, 2.5, 3]} rotation-y={-Math.PI / 2.4} scale={[5, 4, 1]} />
          <Lightformer form="rect" intensity={2.2} color="#cfe0ff" position={[-6, 2, 2]} rotation-y={Math.PI / 2.4} scale={[5, 4, 1]} />
          <Lightformer form="rect" intensity={1.6} color="#ffffff" position={[0, 2.5, 8]} rotation-y={Math.PI} scale={[10, 2, 1]} />
          <Lightformer form="rect" intensity={0.5} color="#20283a" position={[0, -4, 0]} rotation-x={-Math.PI / 2} scale={[20, 20, 1]} />
        </Environment>

        <Stage mobile={mobile} active={active} onFocus={onFocus} />
        <Suspense fallback={null}>
          <Stone detail={mobile ? 14 : 20} onReady={onReady} />
        </Suspense>
      </Canvas>
    </div>
  );
}
