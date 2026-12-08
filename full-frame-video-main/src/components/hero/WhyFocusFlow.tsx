import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const HEADLINE_LINES = [
  "SMARTER TOOLS",
  "FOR A BRIGHTER",
  "STUDENT",
  "JOURNEY",
] as const;

export function WhyFocusFlow() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const label = section.querySelector<HTMLElement>("[data-reveal-label]");
    const lines = Array.from(
      section.querySelectorAll<HTMLElement>("[data-line]"),
    ).map((line) => ({
      element: line,
      characters: Array.from(
        line.querySelectorAll<HTMLElement>("[data-character]"),
      ),
    }));
    const descriptions = Array.from(
      section.querySelectorAll<HTMLElement>("[data-description]"),
    );
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const clampProgress = (value: number) => Math.min(1, Math.max(0, value));

    const applyProgress = (progress: number) => {
      const labelProgress = clampProgress(progress / 0.11);
      label?.style.setProperty("--label-opacity", String(labelProgress));
      label?.style.setProperty(
        "--label-offset",
        `${(1 - labelProgress) * 18}px`,
      );

      lines.forEach(({ element, characters }, lineIndex) => {
        const lineStart = 0.12 + lineIndex * 0.18;
        const lineProgress = clampProgress((progress - lineStart) / 0.22);
        element.style.setProperty(
          "--line-offset",
          `${(1 - lineProgress) * 20}px`,
        );

        characters.forEach((character, characterIndex) => {
          const characterStagger =
            characters.length > 1
              ? (characterIndex / (characters.length - 1)) * 0.055
              : 0;
          const characterProgress = clampProgress(
            (progress - lineStart - characterStagger) / 0.22,
          );
          character.style.setProperty(
            "--character-progress",
            `${characterProgress * 100}%`,
          );
        });
      });

      const descriptionProgress = clampProgress((progress - 0.37) / 0.3);
      descriptions.forEach((description) => {
        description.style.setProperty(
          "--description-opacity",
          String(descriptionProgress),
        );
        description.style.setProperty(
          "--description-offset",
          `${(1 - descriptionProgress) * 18}px`,
        );
      });
    };

    const triggerElement = label ?? section;
    let trigger: ScrollTrigger | null = null;

    const setupTrigger = () => {
      trigger?.kill();
      if (reducedMotion.matches) {
        applyProgress(1);
        return;
      }
      applyProgress(0);
      trigger = ScrollTrigger.create({
        trigger: triggerElement,
        start: "top 88%",
        end: "top 18%",
        scrub: 0.35,
        invalidateOnRefresh: true,
        onUpdate: (self) => applyProgress(self.progress),
      });
    };

    const handleMotionPreference = () => {
      setupTrigger();
      ScrollTrigger.refresh();
    };

    setupTrigger();
    reducedMotion.addEventListener("change", handleMotionPreference);

    return () => {
      reducedMotion.removeEventListener("change", handleMotionPreference);
      trigger?.kill();
    };
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="focusflow-section"
      aria-label="Why FocusFlow"
    >
      <p className="focusflow-label" data-reveal-label>
        WHY FOCUSFLOW
      </p>

      <div className="focusflow-composition">
        <p
          className="focusflow-description focusflow-description-left"
          data-description
        >
          Everything you need
          <br />
          to learn, grow and
          <br />
          create your future.
        </p>

        <h1 className="focusflow-title" aria-label={HEADLINE_LINES.join(" ")}>
          {HEADLINE_LINES.map((line) => (
            <span
              className="focusflow-line"
              data-line
              key={line}
              aria-hidden="true"
            >
              {Array.from(line).map((character, characterIndex) => (
                <span
                  className="focusflow-character"
                  data-character
                  key={`${line}-${characterIndex}`}
                >
                  {character === " " ? "\u00a0" : character}
                </span>
              ))}
            </span>
          ))}
        </h1>

        <p
          className="focusflow-description focusflow-description-right"
          data-description
        >
          All in one place —
          <br />
          plan, study, track and
          <br />
          stay focused.
        </p>
      </div>
    </section>
  );
}
