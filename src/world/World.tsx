import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { BUILDINGS } from "./data";
import { live, useWorld, type Quality } from "./store";
import { BUILD_DURATION } from "./timeline";
import { setWireframe } from "./materials";
import { Campus } from "./scene/Campus";
import { Tower } from "./scene/Tower";
import { Building } from "./scene/Building";
import { CameraRig } from "./scene/CameraRig";
import { Hud } from "./ui/Hud";

const BG = "#eef1f5";

function Director() {
  const frames = useRef(0);
  useFrame((_, dtRaw) => {
    frames.current++;
    if (frames.current === 3) useWorld.getState().setReady();
    if (!live.playing) return;
    if (frames.current > 3) live.t = Math.min(BUILD_DURATION, live.t + Math.min(dtRaw, 0.1) * live.warp * (live.skipping ? 14 : 1));
    if (live.t >= BUILD_DURATION) useWorld.getState().finishBuild();
  });
  return null;
}

function Lights({ quality }: { quality: Quality }) {
  const sun = useRef<THREE.DirectionalLight>(null);
  useEffect(() => {
    const cam = sun.current?.shadow.camera;
    if (!cam) return;
    cam.left = -150;
    cam.right = 150;
    cam.top = 150;
    cam.bottom = -150;
    cam.near = 10;
    cam.far = 520;
    cam.updateProjectionMatrix();
  }, []);
  const map = quality === "high" ? 4096 : quality === "balanced" ? 2048 : 1024;
  return (
    <>
      <hemisphereLight args={["#ffffff", "#d5dde6", 0.38]} />
      <directionalLight
        ref={sun}
        position={[-120, 190, 150]}
        intensity={1.55}
        color="#fff4e6"
        castShadow
        shadow-mapSize={[map, map]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.35}
      />
      <directionalLight position={[140, 60, -120]} intensity={0.3} color="#cfe6ff" />
      {/* studio lighting rig rendered locally: no network HDRI */}
      <Environment resolution={256} frames={1} background={false}>
        <color attach="background" args={["#aab6c4"]} />
        <Lightformer form="rect" intensity={1.6} color="#ffffff" position={[0, 60, 0]} rotation-x={Math.PI / 2} scale={[160, 160, 1]} />
        <Lightformer form="rect" intensity={2.0} color="#fff3e2" position={[-90, 30, 60]} rotation-y={Math.PI / 2.6} scale={[120, 50, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#d6ecff" position={[90, 24, -40]} rotation-y={-Math.PI / 2} scale={[120, 40, 1]} />
        <Lightformer form="rect" intensity={1.0} color="#ffffff" position={[0, 16, 110]} rotation-y={Math.PI} scale={[160, 30, 1]} />
        <Lightformer form="ring" intensity={2.0} color="#bfe6ff" position={[0, 40, -100]} scale={40} />
        <mesh rotation-x={-Math.PI / 2} position={[0, -20, 0]}>
          <planeGeometry args={[600, 600]} />
          <meshBasicMaterial color="#c9d1da" />
        </mesh>
      </Environment>
    </>
  );
}

class Boundary extends Component<{ children: ReactNode }, { error: string | null }> {
  override state = { error: null as string | null };
  static getDerivedStateFromError(e: unknown) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
  override render() {
    if (this.state.error)
      return (
        <div className="ff-fallback">
          <h1>The 3D campus couldn't start</h1>
          <p>{this.state.error}</p>
        </div>
      );
    return this.props.children;
  }
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function World() {
  const quality = useWorld((s) => s.quality);
  const wireframe = useWorld((s) => s.wireframe);
  const ready = useWorld((s) => s.ready);
  const [ok] = useState(hasWebGL);
  const [pinned] = useState(() => new URLSearchParams(window.location.search).get("q"));

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const s = useWorld.getState();
    if (pinned === "high" || pinned === "balanced" || pinned === "low") s.setQuality(pinned);
    else if (window.innerWidth < 760) s.setQuality("low");
    if (q.get("skip")) s.skip();
    if (import.meta.env.DEV) (window as unknown as { __ff: unknown }).__ff = { world: useWorld, live };
    return () => {
      document.body.style.cursor = "";
    };
  }, [pinned]);

  useEffect(() => {
    setWireframe(wireframe);
  }, [wireframe]);

  if (!ok)
    return (
      <div className="ff-fallback">
        <h1>3D isn't available in this browser</h1>
        <p>The Focus Flow campus needs WebGL. Try a recent version of Chrome, Edge, Safari or Firefox.</p>
      </div>
    );

  const dpr: [number, number] = quality === "high" ? [1, 2] : quality === "balanced" ? [1, 1.5] : [0.75, 1];

  return (
    <div className="ff-world" data-scene-ready={ready ? "true" : undefined} data-testid="world">
      <Boundary>
        <Canvas
          shadows={quality === "low" ? false : "soft"}
          dpr={dpr}
          camera={{ fov: 35, near: 0.4, far: 3000, position: [-210, 22, 270] }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.NeutralToneMapping;
            gl.toneMappingExposure = 1.0;
          }}
        >
          <color attach="background" args={[wireframe ? "#f7f9fb" : BG]} />
          <fog attach="fog" args={[BG, 420, 1300]} />
          {!pinned && (
            <PerformanceMonitor
              onDecline={() => {
                const s = useWorld.getState();
                if (s.quality === "high") s.setQuality("balanced");
                else if (s.quality === "balanced") s.setQuality("low");
              }}
            />
          )}
          <Lights quality={quality} />
          <Director />
          <CameraRig />
          <Suspense fallback={null}>
            <Campus />
            <Tower />
            {BUILDINGS.map((b, i) => (
              <Building key={b.id} def={b} index={i} />
            ))}
          </Suspense>
        </Canvas>
      </Boundary>
      <Hud />
    </div>
  );
}
