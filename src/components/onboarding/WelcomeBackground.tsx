import { motion } from "framer-motion";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function WelcomeBackground({ reduced = false }: { reduced?: boolean }) {
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: EASE }}
      style={{
        background: `
          radial-gradient(
            ellipse at 82% 35%,
            rgba(161, 204, 255, 0.35),
            transparent 55%
          ),
          linear-gradient(
            125deg,
            #F4F8FD 0%,
            #E5EFFC 48%,
            #D4E6FC 100%
          )
        `,
      }}
    >
      {/* Subtle translucent layered curves along the bottom */}
      <svg
        viewBox="0 0 1440 340"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-[34vh] min-h-[200px] w-full"
      >
        <defs>
          <linearGradient id="ob-wave-back" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D7E8FC" stopOpacity="0.45" />
            <stop offset="55%" stopColor="#BDD8FA" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#9BC4F8" stopOpacity="0.48" />
          </linearGradient>
          <linearGradient id="ob-wave-front" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C8E0FC" stopOpacity="0.38" />
            <stop offset="50%" stopColor="#E9F2FE" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#A9CEFB" stopOpacity="0.42" />
          </linearGradient>
        </defs>
        <path
          d="M0,210 C320,120 620,275 980,190 C1210,136 1350,150 1440,185 L1440,340 L0,340 Z"
          fill="url(#ob-wave-back)"
        />
        <path
          d="M0,260 C380,310 740,175 1120,235 C1270,258 1375,245 1440,225 L1440,340 L0,340 Z"
          fill="url(#ob-wave-front)"
        />
      </svg>
    </motion.div>
  );
}
