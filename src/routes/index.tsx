import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FocusFlowHero } from "@/components/hero/FocusFlowHero";
import { FocusFlowSplineShowcase } from "@/components/focusflow-spline-showcase";
import { FocusFlowFeatures } from "@/components/focusflow-features";
import { FocusFooter } from "@/components/FocusFooter";
import { WhyFocusFlow } from "@/components/hero/WhyFocusFlow";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FocusFlow — Your Student Life. In One Flow." },
      {
        name: "description",
        content:
          "FocusFlow brings your student life — study, projects, internships and career — into one flow.",
      },
      { property: "og:title", content: "FocusFlow — Your Student Life. In One Flow." },
      {
        property: "og:description",
        content: "Study, projects, internships and career in one flow.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion) {
        if (document.querySelectorAll("#why-focusflow .spline-feature-item").length > 0) {
          gsap.fromTo(
            "#why-focusflow .spline-feature-item",
            { opacity: 0, y: 24 },
            {
              scrollTrigger: {
                trigger: "#why-focusflow .feature-layout",
                start: "top 80%",
                toggleActions: "play none none reverse",
              },
              opacity: 1,
              y: 0,
              duration: 0.7,
              stagger: 0.08,
              ease: "power2.out",
            },
          );
        }

        if (document.querySelector("#why-focusflow .center-stage")) {
          gsap.fromTo(
            "#why-focusflow .center-stage",
            { y: 30, scale: 0.95 },
            {
              scrollTrigger: {
                trigger: "#why-focusflow",
                start: "top 80%",
                end: "bottom 30%",
                scrub: 1.2,
              },
              y: -15,
              scale: 1,
              ease: "power1.out",
            },
          );
        }
      }

      if (document.querySelector("#why-focusflow .feature-layout")) {
        gsap.fromTo(
          "#why-focusflow .feature-layout",
          { y: 45, opacity: 0.9, scale: 0.98 },
          {
            scrollTrigger: {
              trigger: "#why-focusflow",
              start: "top 85%",
              end: "top 40%",
              scrub: 1,
            },
            y: 0,
            opacity: 1,
            scale: 1,
            ease: "power2.out",
          },
        );
      }

      if (document.querySelector(".footer-bg")) {
        gsap.fromTo(
          ".footer-bg",
          { opacity: 0.88, y: 30 },
          {
            scrollTrigger: {
              trigger: ".footer-bg",
              start: "top 92%",
              end: "top 55%",
              scrub: 1,
            },
            opacity: 1,
            y: 0,
            ease: "power2.out",
          },
        );
      }

      ScrollTrigger.refresh();
    });

    return () => ctx.revert();
  }, []);

  return (
    <div className="focusflow-page">
      <FocusFlowHero />
      <WhyFocusFlow />
      <FocusFlowSplineShowcase />
      <FocusFlowFeatures />
      <FocusFooter />
    </div>
  );
}
