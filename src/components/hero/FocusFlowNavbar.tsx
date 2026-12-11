import { useEffect, useId, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { Link, useRouterState } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { AuthDialog } from "@/components/auth-dialog";

export function FocusFlowWingIcon({
  className = "h-[25px] w-auto shrink-0",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 64 56" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-wt`} x1="12%" y1="0%" x2="92%" y2="85%">
          <stop offset="0%" stopColor="#DCEEFF" />
          <stop offset="55%" stopColor="#8BD0FF" />
          <stop offset="100%" stopColor="#42AEFF" />
        </linearGradient>
        <linearGradient id={`${uid}-wtf`} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0075FF" />
          <stop offset="100%" stopColor="#48B2FF" />
        </linearGradient>
        <linearGradient id={`${uid}-wb`} x1="15%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="#2CC6FF" />
          <stop offset="55%" stopColor="#0088FF" />
          <stop offset="100%" stopColor="#0052EB" />
        </linearGradient>
        <linearGradient id={`${uid}-wbf`} x1="0%" y1="100%" x2="100%" y2="15%">
          <stop offset="0%" stopColor="#0044E0" />
          <stop offset="100%" stopColor="#007BFF" />
        </linearGradient>
      </defs>
      <path
        d="M11 26 C15 11, 24 3, 38 3 L58 3 C53 15, 44 20, 31 20 C22 20, 17 22, 11 26 Z"
        fill={`url(#${uid}-wt)`}
      />
      <path
        d="M11 26 C17 21, 24 18, 34 18 C44 18, 51 15, 56 8 C52 17, 44 21, 32 21 C23 21, 17 23, 11 26 Z"
        fill={`url(#${uid}-wtf)`}
        opacity="0.78"
      />
      <path
        d="M6 53 C10 38, 18 28, 33 28 L52 28 C47 39, 39 44, 27 44 C21 44, 17 47, 13 53 Z"
        fill={`url(#${uid}-wb)`}
      />
      <path
        d="M6 53 C12 46, 19 42, 29 42 C39 42, 46 38, 50 32 C46 40, 39 45, 28 45 C21 45, 17 48, 13 53 Z"
        fill={`url(#${uid}-wbf)`}
        opacity="0.82"
      />
    </svg>
  );
}

export function FocusFlowLogo({
  iconClassName = "h-[25px] w-auto shrink-0",
  textClassName = "text-[1.18rem]",
}: {
  iconClassName?: string;
  textClassName?: string;
}) {
  return (
    <span className="inline-flex items-center gap-2 select-none">
      <FocusFlowWingIcon className={iconClassName} />
      <span className={`${textClassName} leading-none font-extrabold tracking-[-0.03em] italic`}>
        <span className="text-[#0C1424]">Focus</span>
        <span
          className="bg-clip-text text-transparent"
          style={{
            backgroundImage: "linear-gradient(110deg, #00A8FF 0%, #0062FF 100%)",
          }}
        >
          Flow
        </span>
      </span>
    </span>
  );
}

/** Restrained magnetic pull toward the cursor, desktop + fine pointer only. */
export function useMagnetic<T extends HTMLElement>(strength = 0.22, max = 7) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ok = window.matchMedia(
      "(min-width: 900px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    const move = (e: PointerEvent) => {
      if (!ok.matches) return;
      const r = el.getBoundingClientRect();
      const dx = Math.max(
        -max,
        Math.min(max, (e.clientX - (r.left + r.width / 2)) * strength),
      );
      const dy = Math.max(
        -max,
        Math.min(max, (e.clientY - (r.top + r.height / 2)) * strength),
      );
      el.style.translate = `${dx}px ${dy}px`;
    };
    const leave = () => {
      el.style.translate = "0px 0px";
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [strength, max]);
  return ref;
}

const NAV_ITEMS = [
  { to: "/", label: "Home" },
  { to: "/features", label: "Features" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function FocusFlowNavbar() {
  const ctaRef = useMagnetic<HTMLButtonElement>(0.2, 6);
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  return (
    <header className="enter-nav relative z-10 flex h-[64px] w-full items-center justify-between px-5 sm:px-6 min-[900px]:px-[3.2vw]">
      <Link to="/" aria-label="FocusFlow home" className="flex items-center">
        <FocusFlowLogo />
      </Link>

      <nav
        aria-label="Main"
        className="flex items-center gap-3 text-[13.5px] leading-none font-medium text-[#0B1428] sm:gap-6"
      >
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.to === "/"
              ? pathname === "/"
              : pathname.startsWith(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={isActive ? "page" : undefined}
              className={`relative rounded-full px-3.5 py-1.5 transition-colors duration-300 ${
                item.to === "/about" || item.to === "/contact"
                  ? "hidden sm:block"
                  : ""
              } ${
                isActive
                  ? "text-[#0066FF]"
                  : "text-[#0B1428] hover:text-[#0066FF]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="ff-nav-active-pill"
                  className="absolute inset-0 -z-10 rounded-full bg-[#DCEBFC]/90"
                  transition={{
                    type: "spring",
                    stiffness: 380,
                    damping: 32,
                  }}
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <AuthDialog>
        <button
          ref={ctaRef}
          type="button"
          id="get-started"
          className="group magnetic inline-flex h-[36px] cursor-pointer items-center gap-1.5 rounded-full bg-[#0066FF] px-[18px] text-[13px] font-semibold text-white shadow-[0_8px_22px_-6px_rgba(0,102,255,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#0055E0]"
        >
          <span>Launch FocusFlow</span>
          <ArrowRight
            className="h-3 w-3 transition-transform duration-300 ease-out group-hover:translate-x-1"
            strokeWidth={2.2}
          />
        </button>
      </AuthDialog>
    </header>
  );
}
