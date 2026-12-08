import { ClientOnly } from "@tanstack/react-router";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";

import { INTRO_END, stageState } from "@/lib/product-timeline";

const LaptopScene = lazy(() => import("./LaptopScene"));

const CHAPTERS = [
  { word: "Plan", copy: "Your semester, week and day in one calm view." },
  { word: "Study", copy: "Focused sessions with everything you need beside you." },
  { word: "Track", copy: "Progress you can see building, week by week." },
  { word: "Create", copy: "Turn what you learn into work you are proud of." },
] as const;

const HIDDEN_BELOW = { transform: "translateY(115%)" } as const;

export function ProductShowcase() {
  const wrap = useRef<HTMLElement>(null);
  const introTween = useRef<gsap.core.Tween | null>(null);
  const [inView, setInView] = useState(true);
  const [sceneReady, setSceneReady] = useState(false);
  const handleSceneReady = useCallback(() => setSceneReady(true), []);

  useEffect(() => {
    if (!sceneReady) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      stageState.t = INTRO_END;
      gsap.set("[data-line] > span", { y: 0 });
      gsap.set("[data-desc], [data-cue]", { autoAlpha: 1, y: 0 });
      return;
    }
    stageState.t = 0;
    introTween.current?.kill();
    const tl = gsap.timeline();
    introTween.current = tl as unknown as gsap.core.Tween;

    // 1. First: laptop lands smoothly onto the stone and opens its lid
    tl.to(
      stageState,
      {
        t: INTRO_END,
        duration: INTRO_END,
        ease: "none",
      },
      0,
    );

    // 2. Then (once landed ~1.35s): left heading & right subtitle slowly appear
    tl.to(
      "[data-line] > span",
      {
        y: 0,
        duration: 1.25,
        ease: "power3.out",
        stagger: 0.12,
      },
      1.35,
    );
    tl.fromTo(
      "[data-desc]",
      { autoAlpha: 0, y: 18 },
      { autoAlpha: 1, y: 0, duration: 1.15, ease: "power3.out" },
      1.65,
    );
    tl.fromTo(
      "[data-cue]",
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.9, ease: "power2.out" },
      2.6,
    );

    return () => {
      tl.kill();
      introTween.current = null;
    };
  }, [sceneReady]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    stageState.reduced = reduced;
    stageState.frozen = false;
    stageState.t = reduced ? INTRO_END : 0;
    stageState.u = 0;

    const ctx = gsap.context(() => {
      if (!reduced) {
        gsap.set("[data-desc], [data-cue]", { autoAlpha: 0 });
        gsap.set("[data-chapter]", { autoAlpha: 0 });
      }

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: reduced ? true : 0.5,
          onUpdate: (self) => {
            if (stageState.frozen) return;
            stageState.u = reduced ? 0 : self.progress;
            if (introTween.current && self.progress > 0.02) {
              introTween.current.timeScale(3);
            }
          },
        },
      });
      tl.to({}, { duration: 1 }, 0);
      tl.to("[data-head]", { yPercent: -35, autoAlpha: 0, duration: 0.2, ease: "power2.in" }, 0.02);
      tl.to("[data-side]", { yPercent: -60, autoAlpha: 0, duration: 0.16, ease: "power2.in" }, 0.02);
      tl.to("[data-cue-wrap]", { autoAlpha: 0, duration: 0.05 }, 0.01);
      tl.fromTo("[data-progress]", { scaleY: 0 }, { scaleY: 1, duration: 1 }, 0);

      const start = 0.26;
      const span = 0.135;
      gsap.utils.toArray<HTMLElement>("[data-chapter]").forEach((chapter, i) => {
        const parts = chapter.querySelectorAll("[data-rise]");
        const at = start + i * span;
        tl.to(chapter, { autoAlpha: 1, duration: 0.01 }, at);
        tl.fromTo(
          parts,
          { yPercent: 115, y: 0 },
          { yPercent: 0, y: 0, duration: 0.045, ease: "power3.out", stagger: 0.008 },
          at,
        );
        tl.to(
          parts,
          { yPercent: -115, duration: 0.04, ease: "power3.in", stagger: 0.006 },
          at + span - 0.045,
        );
        tl.to(chapter, { autoAlpha: 0, duration: 0.01 }, at + span - 0.005);
      });
    }, el);

    const sticky = el.querySelector<HTMLElement>("[data-stage]");
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      stageState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      stageState.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onLeave = () => {
      stageState.pointerX = 0;
      stageState.pointerY = 0;
    };
    sticky?.addEventListener("pointermove", onMove);
    sticky?.addEventListener("pointerleave", onLeave);

    const io = new IntersectionObserver(([entry]) => setInView(entry?.isIntersecting ?? true), {
      rootMargin: "80px",
    });
    io.observe(el);

    return () => {
      io.disconnect();
      sticky?.removeEventListener("pointermove", onMove);
      sticky?.removeEventListener("pointerleave", onLeave);
      ctx.revert();
      gsap.killTweensOf(stageState);
    };
  }, []);

  return (
    <section ref={wrap} aria-label="FocusFlow about showcase" className="relative -mt-[64px] h-[340vh]">
      <div data-stage className="about-sky sticky top-0 h-screen overflow-hidden">
        <Backdrop />

        <div className="absolute inset-0">
          <ClientOnly>
            <Suspense fallback={null}>
              <LaptopScene active={inView} onSceneReady={handleSceneReady} />
            </Suspense>
          </ClientOnly>
        </div>

        <div className="pointer-events-none absolute inset-0 mx-auto max-w-[1500px] px-5 md:px-10">
          <div className="grid gap-6 pt-[11vh] md:grid-cols-[minmax(0,1fr)_minmax(0,19rem)] md:items-center md:gap-10 md:pt-[11vh]">
            <div data-head>
              <p className="about-line-mask text-xs font-semibold uppercase tracking-[0.32em] text-ink" data-line>
                <span>The platform</span>
              </p>
              <h1 className="mt-3.5 font-display text-[clamp(2.1rem,4.1vw,4.35rem)] font-extrabold uppercase leading-[0.9] text-ink">
                <span className="about-line-mask" data-line>
                  <span>A unified space</span>
                </span>
                <span className="about-line-mask" data-line>
                  <span>for your entire</span>
                </span>
                <span className="about-line-mask" data-line>
                  <span className="text-primary">Student journey.</span>
                </span>
              </h1>
            </div>
            <div data-side className="md:pt-[3vw]">
              <p
                data-desc
                className="max-w-[19rem] text-base leading-snug text-ink/80 md:text-lg"
              >
                Plan, study, track and create with an integrated experience built for students.
              </p>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute left-5 top-24 md:left-10 md:top-1/2 md:-translate-y-1/2">
          {CHAPTERS.map((c, i) => (
            <div key={c.word} data-chapter style={{ opacity: 0 }} className="absolute left-0 top-0 w-[min(80vw,24rem)]">
              <p className="overflow-hidden text-xs font-semibold tabular-nums tracking-[0.28em] text-primary">
                <span data-rise className="block" style={HIDDEN_BELOW}>
                  0{i + 1} / 04
                </span>
              </p>
              <p className="overflow-hidden pb-[0.06em] font-display text-6xl font-extrabold uppercase leading-[0.9] text-ink md:text-8xl">
                <span data-rise className="block" style={HIDDEN_BELOW}>
                  {c.word}
                </span>
              </p>
              <p className="mt-2 max-w-60 overflow-hidden pb-1 text-sm leading-snug text-ink/75 md:text-base">
                <span data-rise className="block" style={HIDDEN_BELOW}>
                  {c.copy}
                </span>
              </p>
            </div>
          ))}
        </div>

        <div className="pointer-events-none absolute right-5 top-1/2 hidden h-28 w-px -translate-y-1/2 bg-ink/15 md:right-10 md:block">
          <span data-progress className="block h-full w-full origin-top scale-y-0 bg-primary" />
        </div>

        <div
          data-cue-wrap
          className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center"
        >
          <span
            data-cue
            className="text-[0.7rem] font-semibold uppercase tracking-[0.32em] text-primary-foreground/80"
          >
            Scroll to explore
          </span>
        </div>
      </div>
    </section>
  );
}

function Backdrop() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-[62%] w-full blur-2xl"
      >
        <path
          d="M0 520 C 220 400 380 470 560 430 C 760 385 900 300 1120 360 C 1280 400 1380 350 1440 330 L1440 900 L0 900 Z"
          fill="oklch(0.87 0.065 250 / 0.45)"
        />
        <path
          d="M0 660 C 180 600 330 640 520 600 C 760 550 980 620 1180 560 C 1300 525 1400 560 1440 540 L1440 900 L0 900 Z"
          fill="oklch(0.87 0.065 250 / 0.70)"
        />
      </svg>
      <div
        className="absolute inset-x-0 bottom-0 h-1/3"
        style={{
          backgroundImage:
            "linear-gradient(to top, rgba(185, 209, 248, 0.60), transparent)",
        }}
      />
    </div>
  );
}
