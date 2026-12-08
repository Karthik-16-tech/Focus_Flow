import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

let lenisInstance: Lenis | null = null;

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export interface GsapSmoothScrollOptions {
  /**
   * Linear interpolation factor for frame-rate-independent smoothing.
   * Default: 0.075
   */
  lerp?: number;
  /**
   * Wheel sensitivity multiplier.
   * Default: 0.85
   */
  wheelMultiplier?: number;
  /**
   * Touch multiplier for smooth touch scrolling.
   * Default: 1
   */
  touchMultiplier?: number;
}

/**
 * Programmatically smooth-scroll to a position, target element, or CSS selector using Lenis + GSAP.
 */
export function gsapScrollTo(
  target: number | HTMLElement | string,
  options: { duration?: number; offset?: number; immediate?: boolean; ease?: string } = {}
) {
  if (typeof window === "undefined") return;

  const { offset = 0, immediate = false } = options;

  if (lenisInstance) {
    if (typeof target === "number") {
      lenisInstance.scrollTo(target, { offset, immediate });
    } else {
      const el = typeof target === "string" ? document.querySelector(target) : target;
      if (el) {
        lenisInstance.scrollTo(el as HTMLElement, { offset, immediate });
      }
    }
    return;
  }

  // Fallback if Lenis is not active (e.g. reduced motion):
  let destY = 0;
  if (typeof target === "number") {
    destY = target;
  } else {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (el) {
      const rect = el.getBoundingClientRect();
      destY = window.scrollY + rect.top + offset;
    }
  }
  window.scrollTo({
    top: destY,
    behavior: immediate ? "auto" : "smooth",
  });
}

/**
 * Inline Lenis + GSAP Smooth Scrolling Hook.
 * Attaches Lenis natural inertial physics synchronized directly with GSAP's ticker
 * and ScrollTrigger updates.
 */
export function useGsapSmoothScroll(options: GsapSmoothScrollOptions = {}) {
  const {
    lerp = 0.085,
    wheelMultiplier = 0.9,
    touchMultiplier = 1,
  } = options;

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Respect user's motion preference
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      ScrollTrigger.refresh();
      return;
    }

    // Initialize Lenis with frame-rate-independent lerp damping
    const lenis = new Lenis({
      lerp,
      smoothWheel: true,
      wheelMultiplier,
      touchMultiplier,
      syncTouch: false,
      autoRaf: false, // Driven strictly by GSAP ticker for 100% sync
    });

    lenisInstance = lenis;

    // 1. Synchronize Lenis scroll position with GSAP ScrollTrigger
    lenis.on("scroll", ScrollTrigger.update);

    // 2. Drive Lenis updates directly through GSAP's ticker
    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    // 3. Smooth in-page anchor links click handler (#about, #why-focusflow, etc.)
    const onAnchorClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement)?.closest("a");
      if (!link) return;
      const href = link.getAttribute("href");
      if (href && href.startsWith("#") && href.length > 1) {
        const id = href.slice(1);
        const element = document.getElementById(id);
        if (element) {
          e.preventDefault();
          lenis.scrollTo(element, { offset: 0 });
        }
      }
    };
    document.addEventListener("click", onAnchorClick);

    // 4. Refresh ScrollTrigger once fonts, images, and layout have settled
    if (document.fonts) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }

    const onWindowLoad = () => {
      ScrollTrigger.refresh();
    };
    window.addEventListener("load", onWindowLoad);

    // Refresh after short delay for dynamic hydration
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 250);

    // 5. Cleanup on unmount
    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", onWindowLoad);
      document.removeEventListener("click", onAnchorClick);
      lenis.off("scroll", ScrollTrigger.update);
      gsap.ticker.remove(updateLenis);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      if (lenisInstance === lenis) {
        lenisInstance = null;
      }
    };
  }, [lerp, wheelMultiplier, touchMultiplier]);
}

/**
 * Provider component for Lenis + GSAP Smooth Scrolling.
 */
export function GsapSmoothScroll({
  children,
  ...options
}: GsapSmoothScrollOptions & { children?: ReactNode }) {
  useGsapSmoothScroll(options);
  return children as any;
}
