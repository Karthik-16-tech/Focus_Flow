import { motion } from "framer-motion";
import { AssistantMessage } from "./AssistantMessage";
import { GetStartedButton } from "./GetStartedButton";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const BRAND_LETTERS = "FocusFlow.".split("");

export function WelcomeContent({
  onGetStarted,
  busy = false,
  reduced = false,
}: {
  onGetStarted: () => void;
  busy?: boolean;
  reduced?: boolean;
}) {
  return (
    <div className="relative z-10 flex w-full max-w-[560px] flex-col items-start gap-5 sm:gap-6">
      <div className="flex flex-col items-start">
        <h1
          className="m-0 font-bold tracking-[-0.04em]"
          style={{
            fontFamily: "'Urbanist', 'Inter', sans-serif",
            fontSize: "clamp(38px, 4.3vw, 72px)",
            lineHeight: 1.0,
          }}
        >
          {/* Line 1: Welcome to (masked upward reveal 350-900ms) */}
          <span className="block overflow-hidden pb-1">
            <motion.span
              className="block text-[#0B1730]"
              initial={reduced ? false : { y: "110%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              transition={{ duration: 0.55, delay: reduced ? 0 : 0.35, ease: EASE }}
            >
              Welcome to
            </motion.span>
          </span>

          {/* Line 2: FocusFlow. (staggered letter reveal 550-1200ms) */}
          <span
            className="block overflow-hidden pb-2 italic"
            aria-label="FocusFlow."
          >
            <span className="inline-flex">
              {BRAND_LETTERS.map((char, idx) => (
                <motion.span
                  key={`${char}-${idx}`}
                  className="inline-block pr-[0.015em]"
                  initial={reduced ? false : { y: "115%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 0.5,
                    delay: reduced ? 0 : 0.55 + idx * 0.038,
                    ease: EASE,
                  }}
                  style={{
                    background:
                      "linear-gradient(110deg, #699AF8 0%, #167DFF 50%, #0069E8 100%)",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  {char}
                </motion.span>
              ))}
            </span>
          </span>
        </h1>

        {/* Subtitle (850-1400ms) */}
        <motion.p
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: reduced ? 0 : 0.85, ease: EASE }}
          className="mt-3.5 max-w-[460px] text-[16px] leading-[1.48] font-normal tracking-[-0.01em] text-[#42526B] sm:mt-4 sm:text-[17.5px]"
          style={{ fontFamily: "'Inter', 'Manrope', ui-sans-serif, system-ui, sans-serif" }}
        >
          A space built around you, your ambitions, and everything you&apos;re becoming.
        </motion.p>
      </div>

      <AssistantMessage reduced={reduced} />

      <GetStartedButton
        onClick={onGetStarted}
        disabled={busy}
        reduced={reduced}
      />
    </div>
  );
}
