import { Sparkles, Mic, Volume2 } from "lucide-react";
import { GlowingOrbLogo } from "./HomeProjectCard";

interface FloatingChatbotOrbProps {
  isListening?: boolean;
  isSpeaking?: boolean;
  onClick: () => void;
}

export function FloatingChatbotOrb({
  isListening = false,
  isSpeaking = false,
  onClick,
}: FloatingChatbotOrbProps) {
  return (
    <aside
      aria-label="JARVIS AI Voice Assistant"
      className="fixed bottom-6 right-6 z-[999] pointer-events-auto flex items-center gap-2 group select-none"
    >
      {/* Speech / Listening Bubble on hover or active */}
      <div
        className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/80 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl shadow-[0_8px_24px_rgba(15,23,42,0.12)] transition-all duration-300 ${
          isListening || isSpeaking
            ? "opacity-100 translate-x-0"
            : "opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 pointer-events-none"
        }`}
      >
        {isListening ? (
          <span className="flex items-center gap-1 text-[11px] font-bold text-amber-600 dark:text-amber-400">
            <span className="size-2 rounded-full bg-amber-500 animate-ping" />
            Listening...
          </span>
        ) : isSpeaking ? (
          <span className="flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
            <Volume2 className="size-3 animate-pulse" />
            Speaking...
          </span>
        ) : (
          <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
            <Sparkles className="size-3 text-blue-500" />
            Talk to JARVIS
          </span>
        )}
      </div>

      {/* Main Glassmorphic Orb Button */}
      <button
        type="button"
        onClick={onClick}
        title="Open JARVIS Voice Assistant"
        aria-label="Open JARVIS Voice Assistant"
        className={`relative flex size-13 sm:size-14 items-center justify-center rounded-full border border-white/90 bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl shadow-[0_12px_36px_rgba(99,102,241,0.28),inset_0_1.5px_2px_rgba(255,255,255,1)] transition-all duration-300 hover:scale-110 hover:shadow-[0_16px_44px_rgba(99,102,241,0.45)] cursor-pointer ${
          isSpeaking
            ? "ring-3 ring-indigo-500/80 shadow-[0_0_30px_rgba(99,102,241,0.6)] animate-pulse"
            : isListening
              ? "ring-3 ring-amber-500/80 shadow-[0_0_30px_rgba(245,158,11,0.6)] scale-105"
              : "hover:border-blue-300"
        }`}
      >
        {/* Ambient Glow Aura */}
        <span
          className={`absolute -inset-2 rounded-full blur-lg pointer-events-none transition-all duration-500 ${
            isSpeaking
              ? "bg-gradient-to-tr from-indigo-500/50 to-violet-500/60 animate-pulse"
              : isListening
                ? "bg-gradient-to-tr from-amber-500/50 to-orange-500/60 animate-pulse"
                : "bg-gradient-to-tr from-blue-500/30 via-indigo-500/25 to-purple-500/30 group-hover:from-blue-500/50 group-hover:to-purple-500/60"
          }`}
        />

        {/* Inner Mascot Orb Logo */}
        <div className="relative z-10 flex items-center justify-center">
          <GlowingOrbLogo size={36} />
        </div>

        {/* Floating Mini Mic Badge */}
        <span className="absolute -bottom-0.5 -right-0.5 z-20 flex size-5.5 items-center justify-center rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-[0_2px_8px_rgba(37,99,235,0.4)] border border-white">
          <Mic className="size-3" />
        </span>
      </button>
    </aside>
  );
}

