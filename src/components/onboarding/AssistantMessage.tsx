import { motion } from "framer-motion";
import { GlowingOrbLogo } from "@/components/focusflow/HomeProjectCard";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function AssistantMessage({ reduced = false }: { reduced?: boolean }) {
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: reduced ? 0 : 1.1, ease: EASE }}
      className="flex min-h-[76px] w-full max-w-[400px] items-center gap-3.5 rounded-[22px] px-4 py-3.5"
      style={{
        background:
          "linear-gradient(135deg, rgba(255,255,255,0.65), rgba(229,240,255,0.32))",
        backdropFilter: "blur(24px) saturate(150%)",
        WebkitBackdropFilter: "blur(24px) saturate(150%)",
        border: "1px solid rgba(255,255,255,0.85)",
        boxShadow:
          "0 10px 30px rgba(80,130,190,0.06), inset 0 1px 2px rgba(255,255,255,0.9)",
      }}
    >
      <motion.div
        className="flex size-[46px] shrink-0 items-center justify-center"
        animate={reduced ? undefined : { scale: [1, 1.045, 1] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <GlowingOrbLogo size={44} />
      </motion.div>

      <motion.p
        initial={reduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: reduced ? 0 : 1.25, ease: EASE }}
        className="m-0 text-[14px] leading-[1.45] font-medium tracking-[-0.01em] text-[#0E1A2E] sm:text-[14.5px]"
        style={{ fontFamily: "'Inter', 'Manrope', ui-sans-serif, system-ui, sans-serif" }}
      >
        Before we begin, I&apos;d love to know a little about you.
      </motion.p>
    </motion.div>
  );
}
