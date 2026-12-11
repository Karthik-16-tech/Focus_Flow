import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Loader2 } from "lucide-react";
import { Logo } from "@/components/onboarding/ui";
import { SplineScene } from "@/components/onboarding/spline-scene";
import { steps, type Data } from "@/components/onboarding/steps";
import { cn } from "@/lib/utils";
import { useStudentStore } from "@/stores/studentStore";
import { useAuthStore } from "@/stores/authStore";
import { onboardingService } from "@/services/onboardingService";

export const Route = createFileRoute("/onboarding/questions")({
  head: () => ({
    meta: [
      { title: "Personalize Your Space | FocusFlow" },
      { name: "description", content: "Set up your personal FocusFlow student workspace in a few steps." },
    ],
  }),
  component: OnboardingQuestionsPage,
});

type Phase = "steps" | "building";

function validateStep(stepIndex: number, d: Data): string | null {
  if (stepIndex === 0) {
    if (!d.fullName.trim() && !d.preferredName.trim()) {
      return "Please enter your full name or preferred name to continue.";
    }
  }
  if (stepIndex === 1) {
    if (!d.university.trim() || !d.department.trim()) {
      return "Please enter your university and department to continue.";
    }
  }
  return null;
}

function OnboardingQuestionsPage() {
  const navigate = useNavigate();
  const data = useStudentStore((s) => s.profile);
  const step = useStudentStore((s) => s.currentStep);
  const updateProfile = useStudentStore((s) => s.updateProfile);
  const updateStage = useStudentStore((s) => s.updateStage);
  const setCurrentStep = useStudentStore((s) => s.setCurrentStep);
  const completeOnboarding = useStudentStore((s) => s.completeOnboarding);
  const hydrateFromBackend = useStudentStore((s) => s.hydrateFromBackend);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const [phase, setPhase] = useState<Phase>("steps");
  const [dir, setDir] = useState(1);
  const [saving, setSaving] = useState(false);
  const [stepError, setStepError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    void Promise.all([
      onboardingService.getResponses(),
      onboardingService.getProgress(),
    ]).then(([responses, progress]) => {
      if (cancelled) return;
      if (responses || progress) {
        hydrateFromBackend((responses ?? {}) as Partial<Data>, progress ?? undefined);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, hydrateFromBackend]);

  const set = (p: Partial<Data>) => {
    setStepError(null);
    updateProfile(p);
  };

  const go = (n: number) => {
    setStepError(null);
    setDir(n > step ? 1 : -1);
    setCurrentStep(n);
  };

  const next = async () => {
    const err = validateStep(step, data);
    if (err) {
      setStepError(err);
      return;
    }
    setStepError(null);
    setSaving(true);
    try {
      updateStage(step, data);
      if (isAuthenticated) {
        try {
          await onboardingService.saveStep(step + 1, data);
        } catch {
          // Allow local progress if backend is offline
        }
      }
      if (step < steps.length - 1) {
        go(step + 1);
      } else {
        if (isAuthenticated) {
          try {
            await onboardingService.complete();
          } catch {
            // Allow local completion if backend is offline
          }
        }
        completeOnboarding();
        setPhase("building");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEnterFocusFlow = () => {
    completeOnboarding();
    navigate({ to: "/dashboard" });
  };

  return (
    <div
      className={cn(
        "onboarding-wizard relative bg-flow font-sans text-foreground",
        phase === "building" ? "min-h-svh overflow-x-hidden" : "h-screen min-h-[680px] overflow-hidden",
      )}
    >
      <Curves />
      <AnimatePresence mode="wait">
        {phase === "steps" && (
          <motion.div
            key="s"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="relative mx-auto flex h-full max-w-[1700px] flex-col px-5 pb-6 sm:px-10 sm:pb-10"
          >
            <header className="flex h-[88px] shrink-0 items-center justify-between">
              <Logo />
              <div className="flex items-center gap-4 text-sm font-medium text-muted-foreground">
                Step {step + 1} of {steps.length}
                <div className="hidden h-2 w-56 overflow-hidden rounded-full bg-field/50 sm:block">
                  <motion.div
                    className="bg-brand-gradient h-full rounded-full"
                    animate={{ width: `${((step + 1) / steps.length) * 100}%` }}
                    transition={{ type: "spring", stiffness: 120, damping: 20 }}
                  />
                </div>
              </div>
            </header>
            <div className="flex min-h-0 flex-1 gap-4 sm:gap-6">
              <nav
                className="glass hidden w-[68px] shrink-0 flex-col items-center gap-2 self-center rounded-full py-4 sm:flex"
                aria-label="Onboarding steps"
              >
                {steps.map((s, i) => {
                  const Icon = s.icon;
                  const done = i < step;
                  const active = i === step;
                  return (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => i <= step && go(i)}
                      aria-label={s.title}
                      aria-current={active ? "step" : undefined}
                      className={cn(
                        "relative grid size-11 place-items-center rounded-full transition-colors",
                        active ? "text-primary-foreground" : done ? "text-brand hover:bg-background/60" : "cursor-default text-foreground/50",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="rail"
                          className="bg-brand-gradient absolute inset-0 rounded-full shadow-lg shadow-brand/30"
                          transition={{ type: "spring", stiffness: 300, damping: 28 }}
                        />
                      )}
                      <span className="relative">{done ? <Check className="size-[18px]" /> : <Icon className="size-[18px]" />}</span>
                    </button>
                  );
                })}
              </nav>
              <main className="glass relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-[32px] p-6 sm:p-12">
                <AnimatePresence mode="wait" custom={dir}>
                  {(() => {
                    const S = steps[step]!;
                    const C = S.C;
                    return (
                      <motion.section
                        key={S.key}
                        custom={dir}
                        initial={{ opacity: 0, x: dir * 40, filter: "blur(6px)" }}
                        animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                        exit={{ opacity: 0, x: dir * -40, filter: "blur(6px)" }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="flex min-h-0 flex-1 flex-col"
                      >
                        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{S.title}</h1>
                        <p className="mt-2 text-base text-muted-foreground sm:text-lg">{S.sub}</p>
                        <div className="mt-6 min-h-0 flex-1 overflow-y-auto pr-1 pb-2 sm:mt-8">
                          <C d={data} set={set} />
                        </div>
                      </motion.section>
                    );
                  })()}
                </AnimatePresence>
                {stepError && (
                  <p role="alert" className="mt-3 rounded-xl bg-destructive/10 px-4 py-2 text-sm font-medium text-destructive">
                    {stepError}
                  </p>
                )}
                <footer className="mt-6 flex shrink-0 items-center justify-between">
                  <button
                    type="button"
                    onClick={() => (step === 0 ? navigate({ to: "/onboarding/welcome" }) : go(step - 1))}
                    aria-label="Back"
                    disabled={saving}
                    className="glass-soft grid size-12 cursor-pointer place-items-center rounded-full transition hover:-translate-x-0.5 hover:bg-background/80 disabled:opacity-50"
                  >
                    <ArrowLeft className="size-5" />
                  </button>
                  <div className="flex items-center gap-6">
                    {"skippable" in steps[step]! && (
                      <button type="button" onClick={next} disabled={saving} className="cursor-pointer text-sm font-semibold text-brand hover:underline disabled:opacity-50">
                        Skip for now
                      </button>
                    )}
                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={next}
                      disabled={saving}
                      className="bg-brand-gradient inline-flex h-12 cursor-pointer items-center gap-2 rounded-full px-8 font-semibold text-primary-foreground shadow-lg shadow-brand/30 disabled:opacity-70"
                    >
                      {saving ? "Saving…" : step === steps.length - 1 ? "Build my workspace" : "Continue"} <ArrowRight className="size-4" />
                    </motion.button>
                  </div>
                </footer>
              </main>
            </div>
          </motion.div>
        )}
        {phase === "building" && (
          <Building
            key="b"
            name={data.preferredName || data.fullName.split(" ")[0] || ""}
            onEnter={handleEnterFocusFlow}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function Curves() {
  return (
    <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] w-full" viewBox="0 0 1440 400" preserveAspectRatio="none" aria-hidden>
      <motion.path
        d="M0 260 C 360 160, 720 360, 1440 200 L1440 400 L0 400Z"
        fill="#2e75ff"
        opacity="0.10"
        animate={{
          d: [
            "M0 260 C 360 160, 720 360, 1440 200 L1440 400 L0 400Z",
            "M0 240 C 400 340, 900 160, 1440 240 L1440 400 L0 400Z",
            "M0 260 C 360 160, 720 360, 1440 200 L1440 400 L0 400Z",
          ],
        }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.path
        d="M0 320 C 480 240, 960 380, 1440 280 L1440 400 L0 400Z"
        fill="#2e75ff"
        opacity="0.12"
        animate={{
          d: [
            "M0 320 C 480 240, 960 380, 1440 280 L1440 400 L0 400Z",
            "M0 300 C 520 380, 1000 260, 1440 320 L1440 400 L0 400Z",
            "M0 320 C 480 240, 960 380, 1440 280 L1440 400 L0 400Z",
          ],
        }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
      />
    </svg>
  );
}

const tasks = [
  "Creating your student profile…",
  "Organizing your academics…",
  "Importing your selected projects…",
  "Setting up your goals…",
  "Personalizing your AI assistant…",
];

function Building({ name, onEnter }: { name: string; onEnter: () => void }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= tasks.length) return;
    const t = setTimeout(() => setN(n + 1), 900);
    return () => clearTimeout(t);
  }, [n]);
  const done = n >= tasks.length;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative mx-auto flex min-h-svh max-w-[1400px] flex-col px-5 pb-8 sm:px-8 lg:px-16">
      <div className="pt-6">
        <Logo />
      </div>
      <div className="text-center">
        <h1 className="mt-6 text-3xl font-bold sm:text-4xl lg:text-5xl">
          {done ? (
            <>You&apos;re all set{name && `, ${name}`}.</>
          ) : (
            <>
              Building your personal <span className="text-brand">Flow.</span>
            </>
          )}
        </h1>
        <p className="mt-3 text-lg text-muted-foreground sm:text-xl">
          {done ? "Your workspace is ready." : "Setting up everything for you…"}
        </p>
      </div>
      <div className="mt-6 grid flex-1 grid-cols-1 items-center gap-6 md:grid-cols-2 lg:gap-12">
        <SplineScene />
        <div className="flex min-w-0 flex-col gap-3">
          {tasks.map((t, i) => (
            <motion.div
              key={t}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: i <= n ? 1 : 0.4, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="glass flex items-center gap-3 rounded-2xl px-5 py-4 shadow-sm shadow-brand/5"
            >
              <CheckCircle2 className={cn("size-5", i < n ? "text-success" : "text-field")} />
              <span className="flex-1 font-medium">{t}</span>
              {i < n ? (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}>
                  <Check className="size-5 text-brand" />
                </motion.span>
              ) : i === n ? (
                <Loader2 className="size-5 animate-spin text-brand" />
              ) : null}
            </motion.div>
          ))}
          <div className="mt-4 flex items-center gap-4">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-field/50">
              <motion.div className="bg-brand-gradient h-full rounded-full" animate={{ width: `${(n / tasks.length) * 100}%` }} />
            </div>
            <span className="w-12 font-semibold text-brand">{Math.round((n / tasks.length) * 100)}%</span>
          </div>
          {done && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              type="button"
              onClick={onEnter}
              className="bg-brand-gradient mt-4 inline-flex h-12 w-fit cursor-pointer items-center gap-2 rounded-full px-8 font-semibold text-primary-foreground shadow-lg shadow-brand/30"
            >
              Enter FocusFlow <ArrowRight className="size-4" />
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
