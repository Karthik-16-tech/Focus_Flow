import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  BookOpen,
  Calendar,
  ChartNoAxesColumnIncreasing,
  ChevronDown,
  Layers,
} from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const HEADING_LINES = ["BUILT FOR", "A MORE FOCUSED", "STUDENT LIFE."] as const;

const FEATURES = [
  {
    id: "academic-planning",
    title: "Academic Planning",
    icon: Calendar,
    description: "Organize classes, tasks and deadlines with ease.",
  },
  {
    id: "focused-study",
    title: "Focused Study",
    icon: BookOpen,
    description:
      "Build productive study habits and stay focused on what matters.",
  },
  {
    id: "progress-tracking",
    title: "Progress Tracking",
    icon: ChartNoAxesColumnIncreasing,
    description:
      "Track your academic performance, goals and daily progress.",
  },
  {
    id: "skill-growth",
    title: "Skill Growth",
    icon: Layers,
    description: "Develop essential skills and prepare for your future.",
  },
] as const;

const ACCORDION_EASE = [0.22, 1, 0.36, 1] as const;

export function FocusFlowFeatures() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const sectionRef = useRef<HTMLElement>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReduced) {
      return;
    }

    const ctx = gsap.context(() => {
      const label = section.querySelector(".ff-features-label");
      const lines = section.querySelectorAll(".ff-features-line");
      const summary = section.querySelector(".ff-features-summary");
      const items = section.querySelectorAll(".ff-accordion-item");

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 78%",
          toggleActions: "play none none reverse",
        },
        defaults: {
          ease: "power3.out",
        },
      });

      if (label) {
        tl.fromTo(
          label,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.8 },
          0,
        );
      }

      if (lines.length > 0) {
        tl.fromTo(
          lines,
          { yPercent: 100 },
          { yPercent: 0, duration: 0.9, stagger: 0.12 },
          0.06,
        );
      }

      if (summary) {
        tl.fromTo(
          summary,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.85 },
          0.24,
        );
      }

      if (items.length > 0) {
        tl.fromTo(
          items,
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.85, stagger: 0.1 },
          0.16,
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  const handleToggle = (index: number) => {
    setActiveIndex(index);
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (index + 1) % FEATURES.length;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (index - 1 + FEATURES.length) % FEATURES.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = FEATURES.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      setActiveIndex(nextIndex);
      buttonRefs.current[nextIndex]?.focus({ preventScroll: true });
    }
  };

  return (
    <section
      className="ff-features-section"
      ref={sectionRef}
      id="features"
      aria-label="FocusFlow features"
    >
      <div className="ff-features-container">
        <div className="ff-features-left">
          <p className="ff-features-label">FEATURES</p>

          <h2
            className="ff-features-heading"
            aria-label={HEADING_LINES.join(" ")}
          >
            {HEADING_LINES.map((line) => (
              <span
                className="ff-features-line-mask"
                key={line}
                aria-hidden="true"
              >
                <span className="ff-features-line">{line}</span>
              </span>
            ))}
          </h2>

          <p className="ff-features-summary">
            Everything you need to plan, study, track and grow — in one powerful
            space.
          </p>
        </div>

        <div
          className="ff-features-right"
          role="region"
          aria-label="Feature highlights"
        >
          <div className="ff-accordion-list">
            {FEATURES.map(({ id, title, icon: Icon, description }, index) => {
              const isOpen = activeIndex === index;
              return (
                <div
                  className="ff-accordion-item"
                  key={id}
                  data-active={isOpen}
                >
                  <button
                    type="button"
                    ref={(node) => {
                      buttonRefs.current[index] = node;
                    }}
                    className="ff-accordion-trigger"
                    aria-expanded={isOpen}
                    aria-controls={`ff-feature-panel-${id}`}
                    onClick={() => handleToggle(index)}
                    onKeyDown={(event) => handleKeyDown(event, index)}
                  >
                    <span className="ff-accordion-icon" aria-hidden="true">
                      <Icon size={21} strokeWidth={1.75} />
                    </span>

                    <span className="ff-accordion-content">
                      <span className="ff-accordion-title">{title}</span>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.span
                            id={`ff-feature-panel-${id}`}
                            className="ff-accordion-panel"
                            initial={
                              reduceMotion
                                ? { opacity: 1, height: "auto" }
                                : { opacity: 0, height: 0, y: 6 }
                            }
                            animate={{ opacity: 1, height: "auto", y: 0 }}
                            exit={
                              reduceMotion
                                ? { opacity: 0, height: 0 }
                                : { opacity: 0, height: 0, y: 4 }
                            }
                            transition={{
                              duration: reduceMotion ? 0 : 0.4,
                              ease: ACCORDION_EASE,
                            }}
                          >
                            <span className="ff-accordion-description">
                              {description}
                            </span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>

                    <motion.span
                      className="ff-accordion-chevron"
                      aria-hidden="true"
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.38,
                        ease: ACCORDION_EASE,
                      }}
                    >
                      <ChevronDown size={18} strokeWidth={1.75} />
                    </motion.span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
