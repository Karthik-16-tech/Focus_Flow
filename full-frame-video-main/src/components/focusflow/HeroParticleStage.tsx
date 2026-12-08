import { Html, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

import { ParticleSculpture } from "@/components/focusflow/ParticleSculpture";

type DeviceConfig = {
  count: number;
  dpr: number;
  reducedMotion: boolean;
};

class SceneErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  override state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="ff-scene-message" role="alert">
          The student sculpture could not be formed.
        </div>
      );
    }
    return this.props.children;
  }
}

function getDeviceConfig(): DeviceConfig {
  const width = window.innerWidth;
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (width < 640) {
    return {
      count: 90000,
      dpr: Math.min(window.devicePixelRatio || 1, 1.25),
      reducedMotion,
    };
  }
  if (width < 1024) {
    return {
      count: 160000,
      dpr: Math.min(window.devicePixelRatio || 1, 1.35),
      reducedMotion,
    };
  }
  const lowPower = cores <= 4 || memory <= 4;
  return {
    count: lowPower ? 260000 : 400000,
    dpr: Math.min(window.devicePixelRatio || 1, 1.5),
    reducedMotion,
  };
}

function hasWebGLSupport(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function HeroParticleStage({
  scrollProgress,
  sceneVisible,
}: {
  scrollProgress: RefObject<number>;
  sceneVisible: boolean;
}) {
  const [config, setConfig] = useState<DeviceConfig | null>(null);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    setWebglAvailable(hasWebGLSupport());
    const updateDevice = () => {
      const next = getDeviceConfig();
      setConfig((current) =>
        current?.count === next.count &&
        current.dpr === next.dpr &&
        current.reducedMotion === next.reducedMotion
          ? current
          : next,
      );
    };
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    updateDevice();
    window.addEventListener("resize", updateDevice, { passive: true });
    motionPreference.addEventListener("change", updateDevice);
    return () => {
      window.removeEventListener("resize", updateDevice);
      motionPreference.removeEventListener("change", updateDevice);
    };
  }, []);

  const markSceneReady = useCallback(() => setSceneReady(true), []);

  return (
    <div
      className="ff-particle-stage"
      data-scene-ready={sceneReady ? "true" : undefined}
      aria-label="Interactive particle sculpture of a student"
      role="img"
    >
      {!webglAvailable && (
        <div className="ff-scene-message">
          Interactive 3D particle sculpture requires WebGL.
        </div>
      )}

      {webglAvailable && config && (
        <SceneErrorBoundary>
          <Canvas
            aria-label="Interactive particle sculpture of a student"
            camera={{ position: [0, 0.12, 6], fov: 36, near: 0.1, far: 30 }}
            dpr={config.dpr}
            fallback={
              <div className="ff-scene-message">
                3D is unavailable in this browser.
              </div>
            }
            frameloop={sceneVisible && !config.reducedMotion ? "always" : "demand"}
            gl={{
              alpha: true,
              antialias: true,
              powerPreference: "high-performance",
            }}
          >
            <Suspense
              fallback={
                <Html center>
                  <span className="ff-loading-label">Forming student flow…</span>
                </Html>
              }
            >
              <ParticleSculpture
                count={config.count}
                onReady={markSceneReady}
                reducedMotion={config.reducedMotion}
                scrollProgress={scrollProgress}
              />
              <OrbitControls
                enableDamping
                dampingFactor={0.06}
                enablePan={false}
                enableZoom={false}
                rotateSpeed={0.85}
                target={[0, 0.12, 0]}
              />
            </Suspense>
          </Canvas>
        </SceneErrorBoundary>
      )}

      {webglAvailable && !config && (
        <span className="ff-loading-label">Preparing the student sculpture</span>
      )}
    </div>
  );
}
