import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Box,
  Briefcase,
  Check,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Database,
  GraduationCap,
  Layers,
  Medal,
  Sparkles,
  Star,
  Trophy,
  X,
} from "lucide-react";
import glassAvatar from "@/assets/glass-avatar.png";
import { useStudentStore } from "@/stores/studentStore";
import { generatePersonalization } from "@/utils/personalizationEngine";

export function GlowingOrbLogo({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Ambient ethereal halo glow */}
      <span className="absolute -inset-1 rounded-full bg-blue-400/25 blur-md pointer-events-none" />
      <span className="absolute -inset-0.5 rounded-full bg-white/70 blur-[3px] pointer-events-none" />

      {/* 3D Pearl-White Ball Shell with smooth spherical shading and specular highlights */}
      <span
        className="relative size-full rounded-full flex items-center justify-center shadow-[0_4px_12px_rgba(15,23,42,0.12),0_0_8px_rgba(255,255,255,0.9),inset_0_2px_3px_rgba(255,255,255,1),inset_0_-2px_4px_rgba(148,163,184,0.4)] border border-white/90"
        style={{
          background: "radial-gradient(circle at 35% 30%, #ffffff 0%, #f8fafc 40%, #e2e8f0 75%, #cbd5e1 100%)",
        }}
      >
        {/* Recessed bezel for inner glowing circle */}
        <span className="relative flex items-center justify-center rounded-full size-[56%] p-[1.5px] shadow-[inset_0_1px_3px_rgba(15,23,42,0.35),0_1px_1px_rgba(255,255,255,0.8)] bg-slate-800/10">
          {/* Inner Glowing Circle / Core */}
          <span
            className="size-full rounded-full flex items-center justify-center animate-pulse"
            style={{
              background: "radial-gradient(circle, #ffffff 15%, #38bdf8 50%, #2563eb 85%, #1d4ed8 100%)",
              boxShadow: "0 0 8px rgba(56, 189, 248, 0.8), inset 0 0 3px rgba(255, 255, 255, 0.9)",
            }}
          >
            <span className="size-0.75 rounded-full bg-white shadow-[0_0_3px_#ffffff]" />
          </span>
        </span>

        {/* 3D Sphere Curved Specular Glint */}
        <span
          className="pointer-events-none absolute top-[14%] left-[20%] w-[32%] h-[20%] rounded-full bg-white/95 blur-[0.3px] rotate-[-25deg]"
          style={{ opacity: 0.9 }}
        />
      </span>
    </div>
  );
}

function CircularMeter({
  value,
  total,
  color,
  size = 42,
}: {
  value: number;
  total: number;
  color: string;
  size?: number;
}) {
  const stroke = 3.5;
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const fraction = Math.min(Math.max(value / total, 0), 1);
  const offset = circ * (1 - fraction);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#f1f5f9"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-slate-800 tracking-tight">
        {value}/{total}
      </div>
    </div>
  );
}

function PercentageCircularMeter({
  percentage,
  color,
  size = 44,
  stroke = 3.5,
}: {
  percentage: number;
  color: string;
  size?: number;
  stroke?: number;
}) {
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const offset = circ * (1 - percentage / 100);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#f1f5f9"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-slate-800 tracking-tight">
        {percentage}%
      </div>
    </div>
  );
}

interface TaskItem {
  id: string;
  title: string;
  duration: string;
  completed: boolean;
}

const INITIAL_TASKS: TaskItem[] = [
  { id: "1", title: "DBMS - Revise Normalization", duration: "2h", completed: true },
  { id: "2", title: "Python - Practice Problems", duration: "1h", completed: true },
  { id: "3", title: "Complete Internship Report", duration: "1h", completed: false },
  { id: "4", title: "Read OS Notes", duration: "1h", completed: false },
];

const SLIDES_COUNT = 4;

export function HomeProjectCard({
  onClose,
  onViewProfile,
  initialSlide = 0,
}: {
  onClose?: () => void;
  onViewProfile?: () => void;
  initialSlide?: number;
}) {
  const studentProfile = useStudentStore((s) => s.profile);
  const personalization = useMemo(() => generatePersonalization(studentProfile), [studentProfile]);

  const [active, setActive] = useState(initialSlide);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [tasks, setTasks] = useState<TaskItem[]>(() =>
    personalization.dailyActionPlan.map((t) => ({
      id: String(t.id),
      title: t.title,
      duration: t.duration,
      completed: t.done,
    })),
  );
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTasks(
      personalization.dailyActionPlan.map((t) => ({
        id: String(t.id),
        title: t.title,
        duration: t.duration,
        completed: t.done,
      })),
    );
  }, [personalization.dailyActionPlan]);

  useEffect(() => {
    if (typeof initialSlide === "number") {
      setActive(initialSlide);
    }
  }, [initialSlide]);

  // Note: Automatic slide timer removed per user request. Controlled purely by user.

  const onMove = (e: React.PointerEvent) => {
    if (!cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setTilt({ x: (px - 0.5) * 2, y: (py - 0.5) * 2 });
    cardRef.current.style.setProperty("--mx", `${px * 100}%`);
    cardRef.current.style.setProperty("--my", `${py * 100}%`);
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const completedCount = tasks.filter((t) => t.completed).length;

  const slideTitles = [
    "PROFILE & GOAL",
    "TODAY'S TO-DO",
    "ACADEMIC EXAMS",
    "MONTHLY WINS",
  ];

  return (
    <div
      ref={cardRef}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      onPointerMove={onMove}
      className="pointer-events-auto relative select-none w-full max-w-[360px]"
      style={{ perspective: "1200px" }}
    >
      <div
        className="glass-card glass-active group relative flex h-[360px] sm:h-[375px] w-full flex-col justify-between overflow-hidden rounded-[28px] p-5 text-left transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-2xl"
        style={{
          transform: `rotateY(${-10 + tilt.x * 6}deg) rotateX(${3 - tilt.y * 5}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Top Header Bar - Compact & Refined */}
        <div className="relative z-20 flex items-center justify-between pb-2 border-b border-slate-200/50">
          <div className="flex items-center gap-2">
            <GlowingOrbLogo size={20} />
            <span className="h-px w-3 bg-muted-foreground/25" />
            <span className="text-[8.5px] font-bold tracking-[0.2em] text-[#0d1829]/65 uppercase">
              0{active + 1} · {slideTitles[active]}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {onClose && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
                title="Close"
                aria-label="Close card"
                className="glass-pill grid h-6.5 w-6.5 place-items-center rounded-xl text-muted-foreground hover:text-foreground transition-all duration-200 hover:scale-105 cursor-pointer shadow-sm"
              >
                <X className="h-3 w-3" />
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onViewProfile) onViewProfile();
              }}
              title="View full profile"
              aria-label="View full profile"
              className="glass-pill grid h-7 w-7 place-items-center rounded-xl text-[#0d1829] transition-transform duration-300 hover:scale-105 shadow-sm cursor-pointer"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* 4-Slide Carousel Content Area with smooth horizontal slide motion */}
        <div className="relative z-10 flex-1 overflow-hidden pt-2">
          <div
            className="flex h-full w-full transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${active * 100}%)` }}
          >
            {/* ========================================================= */}
            {/* SLIDE 1: User Profile & Goals UI (Enlarged Profile Avatar) */}
            {/* ========================================================= */}
            <div className="h-full w-full flex-shrink-0 flex flex-col justify-between pr-0.5">
              {/* Profile Header: Larger 3D Translucent Glass Avatar */}
              <div className="flex items-center gap-3.5">
                <div className="relative flex-shrink-0">
                  <div className="size-[64px] sm:size-[68px] rounded-full p-0.5 bg-gradient-to-tr from-sky-400/50 via-blue-500/25 to-purple-400/40 shadow-[0_8px_24px_rgba(59,130,246,0.28)]">
                    <img
                      src={studentProfile.photo || glassAvatar}
                      alt={`${personalization.greetingName} Avatar`}
                      className="size-full rounded-full object-cover"
                      width={136}
                      height={136}
                    />
                  </div>
                  {/* Teal / Emerald Status Dot */}
                  <span className="absolute bottom-0.5 right-0.5 size-4 rounded-full bg-emerald-400 border-2 border-white shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-[19px] font-black text-[#0d1829] tracking-tight leading-tight truncate">
                    {personalization.greetingName}
                  </h3>
                  <p className="text-[12px] font-semibold text-slate-400 leading-tight mt-0.5 truncate">
                    {personalization.academicSummary}
                  </p>
                </div>
              </div>

              {/* 3 Stat Cards Row: Achievements, Internship, Projects */}
              <div className="grid grid-cols-3 gap-2 my-1">
                {/* 1. Achievements Card */}
                <div className="rounded-2xl border border-white/80 bg-white/70 p-2 shadow-xs backdrop-blur-md flex flex-col items-center justify-between text-center transition-all hover:bg-white hover:scale-[1.02]">
                  <div className="flex w-full items-center justify-between">
                    <span className="grid size-5 place-items-center rounded-full bg-amber-100 text-amber-600 shadow-xs">
                      <Trophy className="size-3" />
                    </span>
                    <ArrowRight className="size-2.5 text-slate-400" />
                  </div>
                  <span className="text-[9.5px] font-bold text-slate-700 leading-tight mt-1 mb-1 truncate w-full">
                    Achievements
                  </span>
                  <CircularMeter value={personalization.achievementsCount} total={Math.max(5, personalization.achievementsCount + 4)} color="#f97316" size={38} />
                  <span className="text-[8.5px] font-medium text-slate-400 mt-1">
                    Completed
                  </span>
                </div>

                {/* 2. Internship Card */}
                <div className="rounded-2xl border border-white/80 bg-white/70 p-2 shadow-xs backdrop-blur-md flex flex-col items-center justify-between text-center transition-all hover:bg-white hover:scale-[1.02]">
                  <div className="flex w-full items-center justify-between">
                    <span className="grid size-5 place-items-center rounded-full bg-purple-100 text-purple-600 shadow-xs">
                      <Briefcase className="size-3" />
                    </span>
                    <ArrowRight className="size-2.5 text-slate-400" />
                  </div>
                  <span className="text-[9.5px] font-bold text-slate-700 leading-tight mt-1 mb-1 truncate w-full">
                    Internship
                  </span>
                  <CircularMeter value={personalization.internshipsCount} total={Math.max(2, personalization.internshipsCount + 1)} color="#a855f7" size={38} />
                  <span className="text-[8.5px] font-medium text-slate-400 mt-1">
                    Completed
                  </span>
                </div>

                {/* 3. Projects Card */}
                <div className="rounded-2xl border border-white/80 bg-white/70 p-2 shadow-xs backdrop-blur-md flex flex-col items-center justify-between text-center transition-all hover:bg-white hover:scale-[1.02]">
                  <div className="flex w-full items-center justify-between">
                    <span className="grid size-5 place-items-center rounded-full bg-emerald-100 text-emerald-600 shadow-xs">
                      <Box className="size-3" />
                    </span>
                    <ArrowRight className="size-2.5 text-slate-400" />
                  </div>
                  <span className="text-[9.5px] font-bold text-slate-700 leading-tight mt-1 mb-1 truncate w-full">
                    Projects
                  </span>
                  <CircularMeter value={personalization.projectsCount} total={Math.max(5, personalization.projectsCount + 4)} color="#10b981" size={38} />
                  <span className="text-[8.5px] font-medium text-slate-400 mt-1">
                    Completed
                  </span>
                </div>
              </div>

              {/* Full-Width Main Goal Banner from Bottom of Image */}
              <div className="relative flex items-center justify-between gap-2 rounded-2xl border border-blue-100/80 bg-gradient-to-r from-blue-50/90 via-white/90 to-indigo-50/80 px-2.5 py-1.5 shadow-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="grid size-6 place-items-center rounded-xl bg-blue-600 text-white shadow-[0_2px_8px_rgba(37,99,235,0.4)] flex-shrink-0">
                    <Star className="size-3 fill-white text-white" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[8px] font-extrabold tracking-wider text-blue-600 uppercase leading-none">
                      MAIN GOAL
                    </span>
                    <h4 className="text-[12px] font-black text-slate-900 leading-tight truncate">
                      {personalization.mainGoalLabel}
                    </h4>
                  </div>
                </div>

                {/* Progress bar in center */}
                <div className="flex-1 max-w-[85px] sm:max-w-[105px] mx-1">
                  <div className="h-1.5 w-full rounded-full bg-slate-200/80 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-sky-400 shadow-[0_0_8px_rgba(59,130,246,0.6)]"
                      style={{ width: `${personalization.profileCompletionPct}%` }}
                    />
                  </div>
                </div>

                <span className="text-[11px] font-black text-blue-700 flex-shrink-0">{personalization.profileCompletionPct}%</span>

                <span className="grid size-5.5 place-items-center rounded-full bg-white/90 text-blue-600 shadow-xs border border-blue-100 flex-shrink-0">
                  <ArrowRight className="size-3" />
                </span>
              </div>
            </div>

            {/* ========================================================= */}
            {/* SLIDE 2: Interactive Today's Tasks */}
            {/* ========================================================= */}
            <div className="h-full w-full flex-shrink-0 flex flex-col justify-between pr-0.5">
              <div className="flex items-center justify-between pb-1">
                <div className="flex items-center gap-1.5">
                  <CheckSquare className="size-4 text-blue-600" />
                  <span className="text-xs font-bold text-slate-900">Today's Tasks</span>
                </div>
                <span className="rounded-full bg-blue-100/80 px-2 py-0.5 text-[10px] font-black text-blue-700">
                  {completedCount}/{tasks.length} Done
                </span>
              </div>

              {/* Task list with interactive checkboxes */}
              <div className="space-y-1.5 my-auto">
                {tasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    className={`group/task flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left transition-all duration-200 border cursor-pointer ${
                      task.completed
                        ? "bg-slate-50/70 border-slate-200/50 text-slate-400"
                        : "bg-white/80 border-white hover:border-blue-200/80 hover:bg-white text-slate-800 shadow-xs"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span
                        className={`grid size-4 place-items-center rounded-md border transition-colors ${
                          task.completed
                            ? "bg-blue-600 border-blue-600 text-white"
                            : "border-slate-300 bg-white group-hover/task:border-blue-400"
                        }`}
                      >
                        {task.completed && <Check className="size-2.5 stroke-[3]" />}
                      </span>
                      <span
                        className={`text-[11px] font-semibold truncate ${
                          task.completed ? "line-through text-slate-400" : "text-slate-800"
                        }`}
                      >
                        {task.title}
                      </span>
                    </div>
                    <span className="text-[10px] font-medium text-slate-400 pl-2 flex-shrink-0">
                      {task.duration}
                    </span>
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between rounded-xl bg-blue-50/60 px-3 py-1.5 border border-blue-100/60 text-[10.5px]">
                <span className="font-semibold text-blue-700">⚡ Daily Focus</span>
                <span className="text-slate-500">Keep building. You're doing great!</span>
              </div>
            </div>

            {/* ========================================================= */}
            {/* SLIDE 3: Academic Exams (Subjects in Circular Meters) */}
            {/* ========================================================= */}
            <div className="h-full w-full flex-shrink-0 flex flex-col justify-between pr-0.5">
              <div className="flex items-center justify-between pb-1">
                <div className="flex items-center gap-1.5">
                  <Layers className="size-4 text-blue-600" />
                  <span className="text-xs font-bold text-slate-900">Academic Subjects</span>
                </div>
                <span className="rounded-full bg-blue-100/80 px-2 py-0.5 text-[10px] font-black text-blue-700">
                  {studentProfile.semester || "Semester 5"}
                </span>
              </div>

              {/* 3 Circular Subject Cards */}
              <div className="grid grid-cols-3 gap-2 my-auto">
                {/* 1. DBMS */}
                <div className="rounded-2xl border border-white/80 bg-white/70 p-2 shadow-xs backdrop-blur-md flex flex-col items-center justify-between text-center transition-all hover:bg-white hover:scale-[1.02]">
                  <div className="flex w-full items-center justify-between">
                    <span className="grid size-5 place-items-center rounded-full bg-blue-100 text-blue-600 shadow-xs">
                      <Database className="size-3" />
                    </span>
                    <span className="text-[8px] font-bold text-blue-600">Core</span>
                  </div>
                  <span className="text-[10px] font-black text-slate-800 leading-tight mt-1 mb-1 truncate w-full">
                    DBMS
                  </span>
                  <PercentageCircularMeter percentage={70} color="#3b82f6" size={42} />
                  <span className="text-[8.5px] font-medium text-slate-400 mt-1">
                    Normal forms
                  </span>
                </div>

                {/* 2. Operating Systems */}
                <div className="rounded-2xl border border-white/80 bg-white/70 p-2 shadow-xs backdrop-blur-md flex flex-col items-center justify-between text-center transition-all hover:bg-white hover:scale-[1.02]">
                  <div className="flex w-full items-center justify-between">
                    <span className="grid size-5 place-items-center rounded-full bg-purple-100 text-purple-600 shadow-xs">
                      <Cpu className="size-3" />
                    </span>
                    <span className="text-[8px] font-bold text-purple-600">Lab</span>
                  </div>
                  <span className="text-[10px] font-black text-slate-800 leading-tight mt-1 mb-1 truncate w-full">
                    OS
                  </span>
                  <PercentageCircularMeter percentage={40} color="#a855f7" size={42} />
                  <span className="text-[8.5px] font-medium text-slate-400 mt-1">
                    Threads & Mem
                  </span>
                </div>

                {/* 3. Microprocessors */}
                <div className="rounded-2xl border border-white/80 bg-white/70 p-2 shadow-xs backdrop-blur-md flex flex-col items-center justify-between text-center transition-all hover:bg-white hover:scale-[1.02]">
                  <div className="flex w-full items-center justify-between">
                    <span className="grid size-5 place-items-center rounded-full bg-emerald-100 text-emerald-600 shadow-xs">
                      <Sparkles className="size-3" />
                    </span>
                    <span className="text-[8px] font-bold text-emerald-600">Theory</span>
                  </div>
                  <span className="text-[10px] font-black text-slate-800 leading-tight mt-1 mb-1 truncate w-full">
                    Microproc
                  </span>
                  <PercentageCircularMeter percentage={60} color="#10b981" size={42} />
                  <span className="text-[8.5px] font-medium text-slate-400 mt-1">
                    8086 Arch
                  </span>
                </div>
              </div>

              {/* Exam countdown footer */}
              <div className="flex items-center justify-between rounded-xl bg-blue-50/70 p-2 border border-blue-100/60 text-[10.5px]">
                <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                  <GraduationCap className="size-3.5 text-blue-600" />
                  <span>Mid-Term Exam Finals</span>
                </div>
                <span className="text-[10px] font-black text-blue-700">12 Days Left</span>
              </div>
            </div>

            {/* ========================================================= */}
            {/* SLIDE 4: Hackathons, Achievements & Monthly Projects */}
            {/* ========================================================= */}
            <div className="h-full w-full flex-shrink-0 flex flex-col justify-between pr-0.5">
              <div className="flex items-center justify-between pb-1">
                <div className="flex items-center gap-1.5">
                  <Trophy className="size-4 text-amber-500" />
                  <span className="text-xs font-bold text-slate-900">Wins This Month</span>
                </div>
                <span className="rounded-full bg-amber-100/90 px-2 py-0.5 text-[10px] font-black text-amber-700">
                  2 Wins · 3 Projects
                </span>
              </div>

              {/* 2 Hackathon & Achievement Cards */}
              <div className="space-y-1.5 my-auto">
                <div className="flex items-center justify-between rounded-xl border border-amber-100/80 bg-amber-50/60 px-2.5 py-1.5 shadow-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="grid size-6 place-items-center rounded-lg bg-amber-500 text-white shadow-xs flex-shrink-0">
                      <Trophy className="size-3.5" />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[11px] font-bold text-slate-900 truncate leading-tight">
                        AgriTech Hackathon 2026
                      </h4>
                      <p className="text-[9.5px] font-medium text-amber-700 leading-none mt-0.5">
                        Winner · 1st Place Overall
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[9px] font-extrabold text-amber-700 border border-amber-200 shadow-xs flex-shrink-0">
                    $5K Prize
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-purple-100/80 bg-purple-50/60 px-2.5 py-1.5 shadow-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="grid size-6 place-items-center rounded-lg bg-purple-500 text-white shadow-xs flex-shrink-0">
                      <Medal className="size-3.5" />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[11px] font-bold text-slate-900 truncate leading-tight">
                        Global Algorithmic Duel
                      </h4>
                      <p className="text-[9.5px] font-medium text-purple-700 leading-none mt-0.5">
                        Speed Round Winner · 6/6 Solved
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[9px] font-extrabold text-purple-700 border border-purple-200 shadow-xs flex-shrink-0">
                    Top 3
                  </span>
                </div>
              </div>

              {/* Projects Done This Month Progress Bar */}
              <div className="rounded-xl border border-emerald-100/80 bg-emerald-50/70 p-2 shadow-xs">
                <div className="flex items-center justify-between text-[10.5px]">
                  <div className="flex items-center gap-1.5">
                    <Award className="size-3.5 text-emerald-600" />
                    <span className="font-bold text-slate-800">Projects Shipped This Month</span>
                  </div>
                  <span className="font-black text-emerald-700">3 / 4 Target</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-emerald-200/60 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]"
                    style={{ width: "75%" }}
                  />
                </div>
                <div className="mt-1 flex items-center justify-between text-[8.5px] text-slate-500">
                  <span>Farm2City · FitLoop · StudySphere</span>
                  <span className="font-bold text-emerald-700">75%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Navigation & Slide Indicator Controls (4 Dots) */}
        <div className="relative z-20 flex items-center justify-between pt-2 border-t border-slate-200/50 mt-1">
          {/* Navigation Dots for 4 slides */}
          <div className="flex items-center gap-1.5">
            {Array.from({ length: SLIDES_COUNT }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActive(idx);
                }}
                className={`transition-all duration-300 cursor-pointer ${
                  idx === active
                    ? "h-1.5 w-6 rounded-full bg-[#0d1829]"
                    : "h-1.5 w-1.5 rounded-full bg-muted-foreground/35 hover:bg-muted-foreground/60"
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>

          {/* Quick prev / next buttons */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActive((prev) => (prev - 1 + SLIDES_COUNT) % SLIDES_COUNT);
              }}
              title="Previous slide"
              aria-label="Previous slide"
              className="glass-pill grid size-6 place-items-center rounded-lg text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <ChevronLeft className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActive((prev) => (prev + 1) % SLIDES_COUNT);
              }}
              title="Next slide"
              aria-label="Next slide"
              className="glass-pill grid size-6 place-items-center rounded-lg text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        </div>

        {/* Sheen effect on hover */}
        <span className="sheen pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </div>
    </div>
  );
}

export default HomeProjectCard;
