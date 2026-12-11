import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";

const SCENE_URL = "https://prod.spline.design/OzNZUoKPdhCLtnbm/scene.splinecode";
const VIEWER_URL = "https://cdn.spline.design/@splinetool/viewer@2.0.237/build/spline-viewer.js";
let viewerReady: Promise<void> | undefined;

function loadViewer() {
  if (customElements.get("spline-viewer")) return Promise.resolve();
  if (!viewerReady) {
    viewerReady = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.type = "module";
      script.src = VIEWER_URL;
      script.onload = () => {
        void customElements.whenDefined("spline-viewer").then(() => resolve());
      };
      script.onerror = () => {
        script.remove();
        viewerReady = undefined;
        reject(new Error("Viewer unavailable"));
      };
      document.head.appendChild(script);
    });
  }
  return viewerReady;
}

function hideSplineWatermark(viewer: HTMLElement) {
  try {
    const shadow = viewer.shadowRoot;
    if (shadow) {
      if (!shadow.querySelector("style[data-hide-logo]")) {
        const style = document.createElement("style");
        style.setAttribute("data-hide-logo", "true");
        style.textContent = `
          #logo, #spline-logo, #spline-watermark, #spline-badge,
          a[href*="spline"], a[href*="spline.design"],
          .spline-watermark, [aria-label*="Spline" i], [title*="Spline" i] {
            display: none !important;
            opacity: 0 !important;
            visibility: hidden !important;
            pointer-events: none !important;
            width: 0 !important;
            height: 0 !important;
            overflow: hidden !important;
          }
        `;
        shadow.appendChild(style);
      }
      shadow
        .querySelectorAll('#logo, #spline-logo, #spline-watermark, #spline-badge, a[href*="spline"], .spline-watermark')
        .forEach((el) => el.remove());
    }
    viewer
      .querySelectorAll('a[href*="spline"], #logo, .spline-watermark, [class*="watermark"], [class*="badge"]')
      .forEach((el) => el.remove());
  } catch {
    // ignore shadowDOM access constraints
  }
}

export function SplineScene() {
  const host = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let cancelled = false;
    let viewer: HTMLElement | undefined;
    let observer: MutationObserver | undefined;
    const timeout = window.setTimeout(() => {
      if (!cancelled) setStatus("error");
    }, 45000);
    const loaded = () => {
      window.clearTimeout(timeout);
      if (!cancelled && viewer) {
        hideSplineWatermark(viewer);
        setStatus("ready");
        window.setTimeout(() => observer?.disconnect(), 2000);
      }
    };
    void loadViewer()
      .then(() => {
        if (cancelled) return;
        viewer = document.createElement("spline-viewer");
        viewer.setAttribute("url", SCENE_URL);
        viewer.setAttribute("loading", "eager");
        viewer.setAttribute("aria-label", "Interactive FocusFlow 3D scene");
        viewer.className = "block h-full w-full";
        viewer.addEventListener("load-complete", loaded);
        container.appendChild(viewer);
        hideSplineWatermark(viewer);
        if (viewer.shadowRoot) {
          observer = new MutationObserver(() => viewer && hideSplineWatermark(viewer));
          observer.observe(viewer.shadowRoot, { childList: true, subtree: true });
        }
      })
      .catch(() => {
        window.clearTimeout(timeout);
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      observer?.disconnect();
      viewer?.removeEventListener("load-complete", loaded);
      viewer?.remove();
    };
  }, []);

  return (
    <div className="relative h-[320px] w-full min-w-0 md:h-[400px] lg:h-[480px]" aria-busy={status === "loading"}>
      <div ref={host} className="absolute inset-0" />
      {status === "loading" && (
        <div role="status" className="pointer-events-none absolute inset-0 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-5 animate-spin motion-reduce:animate-none" />
          Loading your 3D scene…
        </div>
      )}
      {status === "error" && (
        <div role="status" className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <p className="rounded-lg bg-background/90 px-4 py-3 text-sm text-muted-foreground">
            The 3D scene couldn&apos;t load. Please refresh to try again.
          </p>
        </div>
      )}
    </div>
  );
}
