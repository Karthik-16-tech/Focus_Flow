import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

const PILLARS = [
  { word: "Plan", copy: "Map your semester, your week and your day in one calm view." },
  { word: "Study", copy: "Focused sessions that keep your notes and tasks side by side." },
  { word: "Track", copy: "See your progress build, subject by subject, week by week." },
  { word: "Create", copy: "Turn what you learn into work you are proud to hand in." },
] as const;

export function ProductPillars() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set("[data-rise], [data-rule]", { clearProps: "all" });
        return;
      }
      gsap.utils.toArray<HTMLElement>("[data-row]").forEach((row) => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: row, start: "top 86%", toggleActions: "play none none reverse" },
        });
        const rules = row.querySelectorAll("[data-rule]");
        if (rules.length) {
          tl.fromTo(rules, { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: "power3.inOut" }, 0);
        }
        tl.fromTo(
          row.querySelectorAll("[data-rise]"),
          { yPercent: 112 },
          { yPercent: 0, duration: 0.95, ease: "power4.out", stagger: 0.07 },
          0.1,
        );
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative bg-background px-5 pb-10 pt-24 md:px-10 md:pt-36">
      <div className="mx-auto max-w-[1500px]">
        <div data-row>
          <p className="overflow-hidden text-xs font-semibold uppercase tracking-[0.32em] text-ink/70">
            <span data-rise className="block">
              Inside FocusFlow
            </span>
          </p>
          <h2 className="mt-5 font-display text-[clamp(2.6rem,6vw,6rem)] font-extrabold uppercase leading-[0.92] text-ink">
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-rise className="block">
                One flow.
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-rise className="block text-primary">
                Four ways forward.
              </span>
            </span>
          </h2>
        </div>

        <ol className="mt-16 md:mt-24">
          {PILLARS.map((p, i) => (
            <li key={p.word} data-row className="relative">
              <span
                data-rule
                className="absolute inset-x-0 top-0 block h-px origin-left bg-ink/15"
              />
              <div className="grid grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-x-4 gap-y-2 py-7 md:grid-cols-[6rem_minmax(0,1fr)_minmax(0,24rem)] md:py-10">
                <span className="overflow-hidden text-sm font-semibold tabular-nums text-primary">
                  <span data-rise className="block">
                    0{i + 1}
                  </span>
                </span>
                <h3 className="overflow-hidden pb-[0.06em] font-display text-[clamp(2.4rem,7vw,6.5rem)] font-extrabold uppercase leading-[0.9] text-ink">
                  <span data-rise className="block">
                    {p.word}
                  </span>
                </h3>
                <p className="col-start-2 overflow-hidden text-base leading-relaxed text-ink/70 md:col-start-3 md:text-lg">
                  <span data-rise className="block">
                    {p.copy}
                  </span>
                </p>
              </div>
            </li>
          ))}
        </ol>

        <footer className="mt-10 flex items-center justify-between border-t border-ink/15 pt-6 text-sm text-ink/60">
          <span>FocusFlow</span>
          <span>Built for students</span>
        </footer>
      </div>
    </section>
  );
}
