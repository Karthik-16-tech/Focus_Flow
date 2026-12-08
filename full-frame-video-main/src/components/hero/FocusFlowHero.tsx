import { lazy, Suspense, useEffect, useState } from "react";
import { BackgroundTitle } from "./BackgroundTitle";
import { FocusFlowNavbar } from "./FocusFlowNavbar";

const ParticleScene = lazy(() => import("./ParticleScene"));

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function FocusFlowHero() {
  const [mode, setMode] = useState<"none" | "desktop" | "mobile">("none");

  useEffect(() => {
    if (!hasWebGL()) return;
    const mq = window.matchMedia("(min-width: 900px)");
    const set = () => setMode(mq.matches ? "desktop" : "mobile");
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  return (
    <section
      className="hero-bg hero-atmosphere relative z-0 h-dvh min-h-0 w-full overflow-hidden font-sans text-[#0B1428]"
      style={{ fontFamily: '"Urbanist", ui-sans-serif, system-ui, sans-serif', touchAction: "pan-y" }}
    >
      {/* z-index 1: Oversized FOCUS FLOW typography behind the student */}
      <BackgroundTitle text="FOCUS FLOW" />

      {/* z-index 2: Full-hero transparent WebGL particle student */}
      {mode !== "none" && (
        <Suspense fallback={null}>
          <ParticleScene layout={mode} />
        </Suspense>
      )}

      {/* z-index 10: Transparent navigation bar */}
      <FocusFlowNavbar />

      {/* z-index 3: Bottom-left two-line headline */}
      <div className="pointer-events-none relative z-[3] h-[calc(100%-64px)] w-full">
        <div className="pointer-events-auto absolute bottom-[11vh] left-5 sm:left-6 min-[900px]:bottom-[5vh] min-[900px]:left-[1.8vw]">
          <span className="enter-bar mb-3 block h-[3px] w-[28px] rounded-full bg-[#0066FF]" />
          <h1 className="text-[clamp(24px,2.92vw,52px)] leading-[1.04] font-bold tracking-[-0.04em] text-[#0B1428]">
            <span className="line-mask" style={{ ["--i" as string]: 0 }}>
              <span>Your Student Life.</span>
            </span>
            <span className="line-mask" style={{ ["--i" as string]: 1 }}>
              <span>
                In One{" "}
                <em className="flow-word font-extrabold tracking-[-0.04em] text-[#0066FF] italic">
                  Flow.
                </em>
              </span>
            </span>
          </h1>
        </div>

        {/* z-index 3: Bottom-right supporting description */}
        <p className="enter-desc pointer-events-auto absolute right-5 bottom-[3.5vh] max-w-[275px] text-left text-[clamp(11.5px,1.08vw,18px)] leading-[1.4] font-medium text-[#405779] sm:right-6 min-[900px]:right-[1.5vw] min-[900px]:bottom-[5vh] min-[900px]:max-w-none min-[900px]:text-right">
          A focused space to plan, study and
          <br className="hidden min-[900px]:inline" /> track your academic journey.
        </p>
      </div>
    </section>
  );
}
