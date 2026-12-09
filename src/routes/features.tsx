import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { FocusFlowNavbar } from "@/components/hero/FocusFlowNavbar";
import {
  FeatureBentoVisual,
  type BentoVisualKind,
} from "@/components/features/FeatureBentoVisuals";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export const Route = createFileRoute("/features")({
  head: () => ({
    meta: [
      { title: "Features — FocusFlow" },
      {
        name: "description",
        content:
          "Powerful tools for a more focused student life. Voice Assistant, Study, Track and Create — all in one place.",
      },
      { property: "og:title", content: "Features — FocusFlow" },
      {
        property: "og:description",
        content:
          "Everything you need to plan, study, track and create — all in one place.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FeaturesPage,
});

interface BentoFeature {
  kind: BentoVisualKind;
  title: string;
  description: string;
  to: string;
  spanClass: string;
  layoutClass: string;
  visualClass: string;
  accentBg: string;
}

const BENTO_FEATURES: BentoFeature[] = [
  {
    kind: "voice",
    title: "Voice Assistant",
    description:
      "Speak naturally to plan your day, summarize notes and stay in flow.",
    to: "/chat",
    spanClass: "lg:col-span-8",
    layoutClass: "grid-cols-1 md:grid-cols-[1.18fr_0.82fr] items-center",
    visualClass: "min-h-[240px] sm:min-h-[270px]",
    accentBg:
      "radial-gradient(ellipse 72% 88% at 14% 22%, rgba(120, 184, 255, 0.56) 0%, rgba(188, 221, 255, 0.36) 44%, rgba(255, 255, 255, 0.94) 84%)",
  },
  {
    kind: "study",
    title: "Study",
    description: "Focus, learn and retain more effectively.",
    to: "/resources",
    spanClass: "lg:col-span-4",
    layoutClass: "flex flex-col justify-between",
    visualClass: "min-h-[195px] sm:min-h-[210px]",
    accentBg:
      "radial-gradient(ellipse 78% 70% at 50% 18%, rgba(188, 220, 255, 0.54) 0%, rgba(255, 255, 255, 0.95) 80%)",
  },
  {
    kind: "track",
    title: "Track",
    description: "See your progress and stay motivated.",
    to: "/dashboard",
    spanClass: "lg:col-span-5",
    layoutClass: "grid-cols-1 sm:grid-cols-[1.05fr_0.95fr] items-center",
    visualClass: "min-h-[205px] sm:min-h-[225px]",
    accentBg:
      "radial-gradient(ellipse 75% 78% at 22% 78%, rgba(188, 220, 255, 0.5) 0%, rgba(255, 255, 255, 0.95) 82%)",
  },
  {
    kind: "create",
    title: "Create",
    description: "Turn ideas, notes and learning into real results.",
    to: "/projects",
    spanClass: "lg:col-span-7",
    layoutClass: "grid-cols-1 sm:grid-cols-[1fr_1fr] items-center",
    visualClass: "min-h-[210px] sm:min-h-[225px]",
    accentBg:
      "radial-gradient(ellipse 74% 80% at 20% 75%, rgba(182, 217, 255, 0.52) 0%, rgba(255, 255, 255, 0.95) 82%)",
  },
];

function FeatureBentoCard({ item }: { item: BentoFeature }) {
  const [hovered, setHovered] = useState(false);

  return (
    <article
      className={`ff-bento-card group relative overflow-hidden rounded-[24px] border border-[#BBD8F8]/85 bg-white/90 p-6 shadow-[0_14px_40px_-18px_rgba(11,20,40,0.08)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-[#7AB8FF] hover:shadow-[0_22px_50px_-18px_rgba(0,102,255,0.2)] sm:p-8 ${item.spanClass}`}
      style={{ backgroundImage: item.accentBg }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className={`grid h-full gap-5 ${item.layoutClass}`}>
        <div className={`flex w-full items-center ${item.visualClass}`}>
          <FeatureBentoVisual kind={item.kind} hovered={hovered} />
        </div>

        <div className="relative z-10 flex h-full flex-col justify-between gap-4">
          <div className="my-auto">
            <h2
              className="text-[clamp(24px,2.1vw,30px)] font-bold tracking-[-0.025em] text-[#0B1220]"
              style={{
                fontFamily: '"Urbanist", ui-sans-serif, system-ui, sans-serif',
              }}
            >
              {item.title}
            </h2>
            <p
              className="mt-2 max-w-[28ch] text-[clamp(14.5px,1.05vw,16px)] leading-[1.5] text-[#4A5A75]"
              style={{
                fontFamily: '"Urbanist", ui-sans-serif, system-ui, sans-serif',
              }}
            >
              {item.description}
            </p>
          </div>

          <div className="flex justify-end">
            <Link
              to={item.to}
              aria-label={`Open ${item.title}`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0066FF] text-white shadow-[0_8px_20px_-6px_rgba(0,102,255,0.55)] transition-transform duration-300 ease-out group-hover:scale-105 group-hover:bg-[#0055E0]"
            >
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

function FeaturesPage() {
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = pageRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".ff-page-reveal",
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: "power3.out",
        },
      );

      gsap.fromTo(
        ".ff-bento-card",
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".ff-bento-grid",
            start: "top 85%",
            once: true,
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <motion.div
      ref={pageRef}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen w-full overflow-x-clip text-[#0B1220]"
      style={{
        fontFamily: '"Urbanist", ui-sans-serif, system-ui, sans-serif',
        background:
          "radial-gradient(ellipse 70% 55% at 86% 8%, rgba(206, 229, 255, 0.65) 0%, transparent 65%), radial-gradient(ellipse 65% 55% at 10% 38%, rgba(220, 235, 250, 0.52) 0%, transparent 70%), linear-gradient(180deg, #F6FAFF 0%, #FFFFFF 45%, #F7FBFF 100%)",
      }}
    >
      <FocusFlowNavbar />

      <main className="mx-auto w-full max-w-[1360px] px-5 pt-10 pb-24 sm:px-8 md:pt-14">
        {/* Editorial Header */}
        <section className="mb-12 grid grid-cols-1 items-end gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="ff-page-reveal mb-4 text-[13px] font-semibold tracking-[0.26em] text-[#1E293B] uppercase">
              FEATURES
            </p>
            <h1
              className="ff-page-reveal text-[clamp(44px,5.2vw,84px)] leading-[0.94] font-normal tracking-[-0.025em] text-[#0B1220] uppercase"
              style={{ fontFamily: "var(--font-anton)" }}
            >
              POWERFUL TOOLS
              <br />
              FOR A MORE{" "}
              <span className="text-[#0066FF]">FOCUSED</span>
              <br />
              STUDENT LIFE.
            </h1>
          </div>

          <div className="ff-page-reveal flex lg:justify-end lg:pb-2">
            <p className="max-w-[30ch] text-[clamp(15px,1.15vw,18px)] leading-[1.55] font-normal text-[#4A5A75]">
              Everything you need to plan, study, track and create — all in one
              place.
            </p>
          </div>
        </section>

        {/* Asymmetric Bento Grid */}
        <section
          className="ff-bento-grid grid grid-cols-1 gap-6 lg:grid-cols-12"
          aria-label="FocusFlow interactive features"
        >
          {BENTO_FEATURES.map((item) => (
            <FeatureBentoCard key={item.kind} item={item} />
          ))}
        </section>
      </main>
    </motion.div>
  );
}
