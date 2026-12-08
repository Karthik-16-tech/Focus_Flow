import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/lib/projects";

const N = projects.length;

export function ProjectShowcase() {
  const [active, setActive] = useState(1);
  const [hover, setHover] = useState(false);
  const [lifted, setLifted] = useState<number | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const wrap = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (hover || lifted !== null) return;
    const t = setInterval(() => setActive((a) => (a + 1) % N), 3200);
    return () => clearInterval(t);
  }, [hover, lifted]);

  const onMove = (e: React.PointerEvent) => {
    if (!wrap.current) return;
    const r = wrap.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setTilt({ x: (px - 0.5) * 2, y: (py - 0.5) * 2 });
    wrap.current.style.setProperty("--mx", `${px * 100}%`);
    wrap.current.style.setProperty("--my", `${py * 100}%`);
  };

  const open = (i: number, slug: string) => {
    if (i !== active) return setActive(i);
    setLifted(i);
    setTimeout(() => {
      navigate({ to: "/projects/$slug", params: { slug } });
    }, 650);
  };

  return (
    <div
      ref={wrap}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => {
        setHover(false);
        setTilt({ x: 0, y: 0 });
      }}
      onPointerMove={onMove}
      className="relative h-[490px] w-full select-none max-w-[580px] mx-auto"
      style={{ perspective: "1350px" }}
    >
      <div
        className="absolute inset-0 transition-transform duration-700 ease-out"
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateY(${-15 + tilt.x * 7}deg) rotateX(${3 - tilt.y * 5}deg)`,
        }}
      >
        {projects.map((p, i) => {
          let off = i - active;
          if (off > 1) off -= N;
          if (off < -1) off += N;
          const isActive = off === 0;
          const isLift = lifted === i;
          const dim = lifted !== null && !isLift;
          const z = isActive ? 95 + (isLift ? 70 : 0) : 0;

          return (
            <button
              key={p.slug}
              type="button"
              onClick={() => open(i, p.slug)}
              aria-label={`Open ${p.name}`}
              className={`glass-card group absolute left-0 right-0 mx-auto flex h-[138px] w-[94%] overflow-hidden rounded-[26px] text-left transition-all duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] ${
                isActive ? "glass-active" : ""
              }`}
              style={{
                top: "50%",
                transform: `translateY(calc(-50% + ${off * 152}px)) translateZ(${z}px) translateX(${
                  isActive ? -20 : 0
                }px) scale(${isActive ? 1.03 : 0.95})`,
                opacity: dim ? 0.45 : isActive ? 1 : 0.88,
                filter: dim ? "blur(3px)" : "none",
                zIndex: isActive ? 3 : 1,
              }}
            >
              {/* Left text portion of the card */}
              <div className="relative z-10 flex w-[50%] flex-col justify-center gap-0.5 pl-6 pr-2">
                <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                  PROJECT {p.no}
                  <span className="h-px w-8 bg-muted-foreground/30" />
                </div>
                <h3 className="text-xl sm:text-[22px] font-bold leading-tight text-[#0d1829] tracking-tight">
                  {p.name}
                </h3>
                <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">{p.tagline}</p>
                <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
                  {p.tags.map((t) => (
                    <span
                      key={t}
                      className="glass-pill whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-medium text-[#0d1829]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Right image portion with curved gradient blend */}
              <div className="absolute inset-y-1.5 right-1.5 w-[56%] overflow-hidden rounded-[22px]">
                <img
                  src={p.img}
                  alt={p.name}
                  width={1280}
                  height={640}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: "linear-gradient(to right, rgba(255, 255, 255, 0.98) 0%, rgba(255, 255, 255, 0.6) 35%, rgba(255, 255, 255, 0.1) 75%, transparent 100%)",
                  }}
                />
              </div>

              {/* Top-right action arrow pill button */}
              <span
                className={`glass-pill absolute right-3.5 top-3.5 z-10 grid h-8 w-8 place-items-center rounded-xl text-[#0d1829] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 shadow-sm ${
                  isLift ? "scale-110" : ""
                }`}
              >
                <ArrowUpRight className="h-4 w-4" />
              </span>

              <span className="sheen pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
