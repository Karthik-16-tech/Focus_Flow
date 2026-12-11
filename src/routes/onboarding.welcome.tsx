import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { FocusFlowLogo } from "@/components/hero/FocusFlowNavbar";
import { WelcomeBackground } from "@/components/onboarding/WelcomeBackground";
import { WelcomeContent } from "@/components/onboarding/WelcomeContent";
import { OnboardingStudentScene } from "@/components/onboarding/OnboardingStudentScene";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const ONBOARDING_DONE_KEY = "focusflow_onboarding_done";

export const Route = createFileRoute("/onboarding/welcome")({
  head: () => ({
    meta: [
      { title: "Welcome to FocusFlow" },
      {
        name: "description",
        content:
          "A space built around you, your ambitions, and everything you're becoming.",
      },
    ],
  }),
  component: OnboardingWelcomePage,
});

function OnboardingWelcomePage() {
  const navigate = useNavigate();
  const [reduced, setReduced] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(ONBOARDING_DONE_KEY) === "true") {
        navigate({ to: "/dashboard", replace: true });
        return;
      }
    } catch {
      // ignore storage errors
    }

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [navigate]);

  const handleGetStarted = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(() => {
      navigate({ to: "/onboarding/questions" });
    }, reduced ? 0 : 320);
  };

  return (
    <motion.div
      className="relative min-h-[100dvh] w-full overflow-x-hidden overflow-y-auto lg:h-[100dvh] lg:overflow-hidden"
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: exiting ? 0 : 1 }}
      transition={{ duration: exiting ? 0.28 : 0.35, ease: EASE }}
    >
      <WelcomeBackground reduced={reduced} />

      {/* Top Bar: FocusFlow logo (top-left) */}
      <motion.header
        initial={reduced ? false : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
        className="relative z-20 flex w-full items-center justify-between px-6 pt-6 sm:px-[40px] sm:pt-[26px]"
      >
        <div
          className="flex items-center"
          style={{ fontFamily: "'Urbanist', 'Inter', sans-serif" }}
        >
          <FocusFlowLogo
            iconClassName="h-[22px] w-auto shrink-0"
            textClassName="text-[1.05rem]"
          />
        </div>
      </motion.header>

      {/* Main Two-Column Composition */}
      <main className="relative z-10 flex min-h-[calc(100dvh-90px)] w-full flex-col justify-between lg:h-[calc(100dvh-86px)] lg:flex-row lg:items-center">
        {/* Left: Welcome Content (~7-8% from left edge, max-width 650px) */}
        <section className="flex w-full items-center px-6 pt-8 pb-6 sm:px-[7.5vw] lg:w-[54%] lg:pr-4 lg:pb-10 lg:pl-[7.5vw]">
          <WelcomeContent
            onGetStarted={handleGetStarted}
            busy={exiting}
            reduced={reduced}
          />
        </section>

        {/* Right: 3D Particle Student Canvas (rightmost 45-50% on desktop) */}
        <section
          aria-label="Interactive 3D student illustration"
          className="relative h-[46vh] min-h-[340px] w-full shrink-0 lg:absolute lg:top-0 lg:right-0 lg:bottom-0 lg:h-full lg:w-[48%]"
        >
          <OnboardingStudentScene reduced={reduced} />
        </section>
      </main>
    </motion.div>
  );
}
