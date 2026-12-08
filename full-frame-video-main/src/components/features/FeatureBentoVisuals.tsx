import { motion, useReducedMotion } from "framer-motion";
import { Check, Mic, Sparkles } from "lucide-react";

export type BentoVisualKind = "voice" | "study" | "track" | "create";

const EASE = [0.22, 1, 0.36, 1] as const;

/** VOICE ASSISTANT — Interactive acoustic orb, waveform & live smart-plan transcript */
function VoiceAssistantVisual({ hovered }: { hovered: boolean }) {
  const reduce = useReducedMotion();
  const bars = [0.42, 0.78, 0.56, 0.95, 0.68, 0.86, 0.48, 0.72, 0.38];

  return (
    <div className="relative flex h-full w-full items-center justify-center px-2 py-2">
      {/* Main frosted glass voice console */}
      <motion.div
        animate={
          reduce
            ? undefined
            : {
                y: hovered ? -4 : 0,
                rotateX: hovered ? 2 : 0,
                rotateY: hovered ? -3 : 0,
              }
        }
        transition={{ duration: 0.45, ease: EASE }}
        className="relative w-full max-w-[360px] rounded-[20px] border border-white/85 bg-white/78 p-4 shadow-[0_20px_44px_-16px_rgba(0,102,255,0.22),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl sm:p-5"
      >
        {/* Top bar: Voice Orb + Live Waveform */}
        <div className="flex items-center gap-3.5">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#29A3FF] via-[#0066FF] to-[#0046CC] text-white shadow-[0_10px_24px_-6px_rgba(0,102,255,0.6)]">
            {!reduce && (
              <motion.span
                className="absolute inset-0 rounded-2xl bg-[#0066FF]/35"
                animate={{
                  scale: hovered ? [1, 1.32, 1] : [1, 1.18, 1],
                  opacity: [0.55, 0, 0.55],
                }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              />
            )}
            <Mic className="relative z-10 h-5 w-5" strokeWidth={2} />
          </div>

          <div className="flex flex-1 items-center justify-between gap-1 rounded-xl border border-[#DCEBFA] bg-[#F5FAFF]/90 px-3 py-2.5">
            <div className="flex h-6 items-center gap-[3.5px]">
              {bars.map((h, i) => (
                <motion.span
                  key={i}
                  className="w-[3px] rounded-full bg-gradient-to-t from-[#0066FF] to-[#38BDF8]"
                  animate={
                    reduce
                      ? { height: `${h * 20}px` }
                      : {
                          height: hovered
                            ? [`${h * 12}px`, `${Math.min(22, h * 24)}px`, `${h * 12}px`]
                            : [`${h * 10}px`, `${h * 18}px`, `${h * 10}px`],
                        }
                  }
                  transition={{
                    duration: 1.15 + (i % 3) * 0.2,
                    repeat: Infinity,
                    delay: i * 0.08,
                    ease: "easeInOut",
                  }}
                />
              ))}
            </div>
            <span className="text-[11px] font-semibold tracking-[0.04em] text-[#0066FF]">
              Listening
            </span>
          </div>
        </div>

        {/* Spoken prompt bubble */}
        <div className="mt-3.5 rounded-xl border border-[#E2EEFC] bg-white/90 px-3.5 py-2.5 text-[12.5px] leading-[1.45] font-medium text-[#0B1428] shadow-[0_4px_14px_-6px_rgba(11,20,40,0.06)]">
          “Schedule my Calculus review and summarize today’s notes.”
        </div>

        {/* Assistant response action chips */}
        <motion.div
          animate={reduce ? undefined : { y: hovered ? -2 : 0 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-[#CFE4FF] bg-gradient-to-r from-[#EAF4FF] to-[#F5FAFF] px-3 py-2"
        >
          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#0055E0]">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
            Added 2 study blocks · 4:30 PM
          </span>
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#0066FF] text-white">
            <Check className="h-3 w-3" strokeWidth={2.6} />
          </span>
        </motion.div>
      </motion.div>
    </div>
  );
}

/** STUDY — Layered Focus Timer & Translucent Study Notes */
function StudyVisual({ hovered }: { hovered: boolean }) {
  const reduce = useReducedMotion();

  return (
    <div className="relative flex h-full w-full items-center justify-center px-2 py-1">
      {/* Back floating note card */}
      <motion.div
        animate={
          reduce
            ? undefined
            : {
                y: hovered ? -8 : 0,
                x: hovered ? 6 : 0,
                rotate: hovered ? 4 : 2.5,
              }
        }
        transition={{ duration: 0.45, ease: EASE }}
        className="absolute top-3 right-5 h-[116px] w-[176px] rounded-[16px] border border-[#CFE3FA] bg-[#EDF5FF]/90 p-3 shadow-[0_10px_24px_-12px_rgba(0,102,255,0.18)]"
      >
        <div className="h-2 w-14 rounded-full bg-[#8FC1FF]" />
        <div className="mt-2.5 space-y-1.5">
          <div className="h-1.5 w-full rounded-full bg-[#C8DFF9]" />
          <div className="h-1.5 w-4/5 rounded-full bg-[#C8DFF9]" />
          <div className="h-1.5 w-3/5 rounded-full bg-[#DCEBFA]" />
        </div>
      </motion.div>

      {/* Foreground Focus Timer + Active Session Sheet */}
      <motion.div
        animate={
          reduce
            ? undefined
            : {
                y: hovered ? -3 : 0,
                rotate: hovered ? -1.5 : -0.5,
              }
        }
        transition={{ duration: 0.45, ease: EASE }}
        className="relative z-10 mt-5 flex w-full max-w-[248px] items-center gap-3.5 rounded-[18px] border border-white/90 bg-white/88 p-3.5 shadow-[0_18px_36px_-16px_rgba(11,20,40,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl"
      >
        {/* Circular Focus Ring */}
        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
          <svg viewBox="0 0 56 56" className="h-14 w-14 -rotate-90">
            <circle
              cx="28"
              cy="28"
              r="22"
              fill="none"
              stroke="#E3EFFC"
              strokeWidth="4.5"
            />
            <motion.circle
              cx="28"
              cy="28"
              r="22"
              fill="none"
              stroke="#0066FF"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray={138.2}
              animate={{
                strokeDashoffset: hovered ? 24 : 42,
              }}
              transition={{ duration: 0.65, ease: EASE }}
            />
          </svg>
          <span className="absolute text-[11px] font-bold tracking-[-0.02em] text-[#0B1428]">
            25:00
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <span className="inline-block rounded-full bg-[#EAF4FF] px-2 py-0.5 text-[10px] font-semibold text-[#0066FF]">
            Deep Focus
          </span>
          <p className="mt-1 truncate text-[13px] font-semibold text-[#0B1428]">
            Algorithms Ch. 4
          </p>
          <p className="text-[11px] text-[#5B6B84]">Distraction shield on</p>
        </div>
      </motion.div>
    </div>
  );
}

/** TRACK — Clean Gradient Bar & Spline Progress Dashboard */
function TrackVisual({ hovered }: { hovered: boolean }) {
  const reduce = useReducedMotion();
  const heights = [44, 68, 54, 86, 100];

  return (
    <div className="relative flex h-full w-full items-center justify-center px-2 py-2">
      <motion.div
        animate={reduce ? undefined : { y: hovered ? -4 : 0 }}
        transition={{ duration: 0.45, ease: EASE }}
        className="w-full max-w-[250px] rounded-[18px] border border-white/90 bg-white/86 p-4 shadow-[0_18px_36px_-16px_rgba(0,102,255,0.16)] backdrop-blur-xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10.5px] font-semibold tracking-[0.06em] text-[#5B6B84] uppercase">
              Weekly Goal
            </p>
            <p className="text-[20px] leading-tight font-bold tracking-[-0.03em] text-[#0B1428]">
              88%
            </p>
          </div>
          <span className="rounded-full bg-[#EAF4FF] px-2.5 py-1 text-[11px] font-semibold text-[#0066FF]">
            +14%
          </span>
        </div>

        {/* Gradient Columns */}
        <div className="mt-4 flex h-[86px] items-end gap-2.5">
          {heights.map((h, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
              <motion.div
                className={`w-full rounded-t-[7px] rounded-b-[3px] ${
                  i >= 3
                    ? "bg-gradient-to-t from-[#0055E0] to-[#38A3FF] shadow-[0_6px_14px_-4px_rgba(0,102,255,0.45)]"
                    : "bg-gradient-to-t from-[#C7E0FC] to-[#E6F1FE]"
                }`}
                animate={
                  reduce
                    ? { height: `${h * 0.72}px` }
                    : {
                        height: hovered
                          ? `${Math.min(76, h * 0.78)}px`
                          : `${h * 0.68}px`,
                      }
                }
                transition={{
                  duration: 0.45,
                  delay: i * 0.04,
                  ease: EASE,
                }}
              />
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

/** CREATE — Stacked Frosted Canvas Layers & Connected Idea Nodes */
function CreateVisual({ hovered }: { hovered: boolean }) {
  const reduce = useReducedMotion();

  return (
    <div className="relative flex h-full w-full items-center justify-center px-2 py-2">
      <div className="relative h-[180px] w-full max-w-[270px]">
        {/* Bottom ice-blue sheet */}
        <motion.div
          animate={
            reduce
              ? undefined
              : {
                  y: hovered ? 12 : 6,
                  x: hovered ? -8 : -4,
                  rotate: hovered ? -4 : -2,
                }
          }
          transition={{ duration: 0.45, ease: EASE }}
          className="absolute inset-x-4 bottom-2 h-[126px] rounded-[18px] border border-[#C6DFFA] bg-[#E6F2FF]/85 shadow-[0_10px_24px_-12px_rgba(0,102,255,0.18)]"
        />

        {/* Middle frosted sheet */}
        <motion.div
          animate={
            reduce
              ? undefined
              : {
                  y: hovered ? 2 : 0,
                  x: hovered ? 4 : 2,
                  rotate: hovered ? 1.5 : 0.8,
                }
          }
          transition={{ duration: 0.45, ease: EASE }}
          className="absolute inset-x-3 bottom-5 h-[132px] rounded-[18px] border border-[#D4E6FC] bg-[#F5FAFF]/92 shadow-[0_12px_28px_-14px_rgba(11,20,40,0.1)]"
        />

        {/* Top interactive idea-map canvas */}
        <motion.div
          animate={
            reduce
              ? undefined
              : {
                  y: hovered ? -10 : -4,
                  rotate: hovered ? -1 : 0,
                }
          }
          transition={{ duration: 0.45, ease: EASE }}
          className="absolute inset-x-2 top-2 h-[138px] rounded-[18px] border border-white/95 bg-white/92 p-4 shadow-[0_20px_40px_-16px_rgba(0,102,255,0.18),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl"
        >
          <svg
            viewBox="0 0 220 90"
            className="h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <motion.path
              d="M32 62 C68 62, 76 24, 112 24 C146 24, 154 58, 190 32"
              fill="none"
              stroke="#0066FF"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="5 5"
              animate={
                reduce
                  ? undefined
                  : { strokeDashoffset: hovered ? -20 : 0 }
              }
              transition={{ duration: 1.2, ease: "linear", repeat: hovered ? Infinity : 0 }}
            />
            {[
              { cx: 32, cy: 62, label: "Notes" },
              { cx: 112, cy: 24, label: "Draft" },
              { cx: 190, cy: 32, label: "Project" },
            ].map((node, i) => (
              <g key={i}>
                <circle
                  cx={node.cx}
                  cy={node.cy}
                  r="14"
                  fill="#EAF4FF"
                  stroke="#9CCAF5"
                  strokeWidth="1.5"
                />
                <circle cx={node.cx} cy={node.cy} r="5.5" fill="#0066FF" />
                <text
                  x={node.cx}
                  y={node.cy + 24}
                  textAnchor="middle"
                  fill="#334155"
                  fontSize="10"
                  fontWeight="600"
                >
                  {node.label}
                </text>
              </g>
            ))}
          </svg>
        </motion.div>
      </div>
    </div>
  );
}

export function FeatureBentoVisual({
  kind,
  hovered,
}: {
  kind: BentoVisualKind;
  hovered: boolean;
}) {
  if (kind === "voice") return <VoiceAssistantVisual hovered={hovered} />;
  if (kind === "study") return <StudyVisual hovered={hovered} />;
  if (kind === "track") return <TrackVisual hovered={hovered} />;
  return <CreateVisual hovered={hovered} />;
}
