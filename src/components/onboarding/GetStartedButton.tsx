import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function GetStartedButton({
  onClick,
  disabled = false,
  reduced = false,
}: {
  onClick: () => void;
  disabled?: boolean;
  reduced?: boolean;
}) {
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: reduced ? 0 : 1.4, ease: EASE }}
    >
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="group relative inline-flex h-[48px] cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full px-7 text-[15px] font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#0069E8] disabled:cursor-not-allowed disabled:opacity-70"
        style={{
          fontFamily: "'Urbanist', 'Inter', sans-serif",
          background:
            "linear-gradient(115deg, #159BFF, #0075FA 55%, #005CE8)",
          boxShadow: "0 8px 22px rgba(0,110,240,0.15)",
        }}
      >
        {/* Subtle metallic sheen reflection on hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-20 bg-gradient-to-r from-transparent via-white/40 to-transparent transition-[left] duration-600 ease-out group-hover:left-[120%]"
        />
        <span className="relative z-10">Let&apos;s Get Started</span>
        <ArrowRight
          className="relative z-10 h-[18px] w-[18px] transition-transform duration-300 ease-out group-hover:translate-x-1"
          strokeWidth={2.2}
          aria-hidden="true"
        />
      </button>
    </motion.div>
  );
}
