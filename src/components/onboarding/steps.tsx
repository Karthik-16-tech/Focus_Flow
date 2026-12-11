import { useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Plus,
  Code2,
  Brain,
  BarChart3,
  PenTool,
  Shield,
  Cloud,
  Rocket,
  GraduationCap,
  FlaskConical,
  Trophy,
  HelpCircle,
  Compass,
  Github,
  ArrowUpRight,
  Check,
  Building2,
  Award,
  Medal,
  BookOpen,
  Coins,
  FileText,
  Sun,
  Moon,
  Sunrise,
  Sunset,
  Timer,
  Bot,
  Sparkles,
  Heart,
  Zap,
  Trash2,
} from "lucide-react";
import { Field, TextInput, SelectInput, Chips, SelectCard, Toggle } from "./ui";
import { cn } from "@/lib/utils";

export type Project = { id: string; name: string; desc: string; lang: string; selected: boolean };
export type Internship = {
  id: string;
  company: string;
  role: string;
  type: string;
  start: string;
  end: string;
  skills: string[];
};
export type Data = {
  photo: string;
  fullName: string;
  preferredName: string;
  education: string;
  language: string;
  timezone: string;
  university: string;
  degree: string;
  department: string;
  year: string;
  semester: string;
  cgpa: string;
  targetCgpa: string;
  subjects: string[];
  careers: string[];
  mainGoal: string;
  haveSkills: string[];
  learnSkills: string[];
  milestone: string;
  githubConnected: boolean;
  projects: Project[];
  interned: boolean;
  internships: Internship[];
  achievementTypes: string[];
  achievements: string[];
  studyTime: string;
  sessionLength: string;
  hours: number;
  days: string[];
  tone: string;
  focusAreas: string[];
  nudges: boolean;
};

export const initialData: Data = {
  photo: "",
  fullName: "",
  preferredName: "",
  education: "Undergraduate",
  language: "English",
  timezone: "(GMT+05:30) India",
  university: "",
  degree: "B.Tech",
  department: "",
  year: "3rd Year",
  semester: "Semester 5",
  cgpa: "",
  targetCgpa: "",
  subjects: ["DBMS", "Operating Systems"],
  careers: [],
  mainGoal: "",
  haveSkills: [],
  learnSkills: [],
  milestone: "",
  githubConnected: false,
  projects: [
    { id: "a", name: "AttendX", desc: "Attendance Intelligence Platform", lang: "Python", selected: true },
    { id: "b", name: "Decision Twin AI", desc: "AI Career Decision Simulator", lang: "TypeScript", selected: true },
    { id: "c", name: "Naval Ops Simulator", desc: "INS Vikrant 3D Training Platform", lang: "Three.js", selected: false },
  ],
  interned: true,
  internships: [{ id: "i1", company: "", role: "", type: "Virtual", start: "", end: "", skills: [] }],
  achievementTypes: [],
  achievements: [],
  studyTime: "Evening",
  sessionLength: "50 min",
  hours: 4,
  days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
  tone: "Encouraging",
  focusAreas: ["Placements"],
  nudges: true,
};

type P = { d: Data; set: (p: Partial<Data>) => void };
const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
const stagger = { animate: { transition: { staggerChildren: 0.04 } } };
const item = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 } };

function Profile({ d, set }: P) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="grid h-full grid-cols-1 items-center gap-8 md:grid-cols-[260px_1fr] md:gap-12">
      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={() => ref.current?.click()}
          className="group relative size-44 rounded-full border-[6px] border-background/90 bg-linear-to-br from-ice to-brand/20 shadow-xl shadow-brand/10 transition-transform hover:scale-[1.03] md:size-48"
        >
          {d.photo ? (
            <img src={d.photo} alt="Profile" className="size-full rounded-full object-cover" />
          ) : (
            <User className="mx-auto size-20 text-brand/40" />
          )}
          <span className="bg-brand-gradient absolute right-3 bottom-3 grid size-11 place-items-center rounded-full text-primary-foreground shadow-lg ring-4 ring-background">
            <Plus className="size-5" />
          </span>
        </button>
        <input
          ref={ref}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) set({ photo: URL.createObjectURL(f) });
          }}
        />
        <p className="text-center text-sm text-muted-foreground">
          Upload Profile Photo
          <br />
          (Optional)
        </p>
      </div>
      <motion.div variants={stagger} initial="initial" animate="animate" className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
        <motion.div variants={item} className="sm:col-span-2">
          <Field label="Full Name" required>
            <TextInput value={d.fullName} onChange={(e) => set({ fullName: e.target.value })} placeholder="Karthik Bhuvan Palla" />
          </Field>
        </motion.div>
        <motion.div variants={item}>
          <Field label="Preferred Name">
            <TextInput value={d.preferredName} onChange={(e) => set({ preferredName: e.target.value })} placeholder="Karthik" />
          </Field>
        </motion.div>
        <motion.div variants={item}>
          <Field label="Education Level" required>
            <SelectInput
              value={d.education}
              onChange={(v) => set({ education: v })}
              options={["School", "Intermediate", "Diploma", "Undergraduate", "Postgraduate", "Research Scholar", "Other"]}
            />
          </Field>
        </motion.div>
        <motion.div variants={item}>
          <Field label="Preferred Language">
            <SelectInput value={d.language} onChange={(v) => set({ language: v })} options={["English", "Hindi", "Telugu", "Tamil", "Spanish"]} />
          </Field>
        </motion.div>
        <motion.div variants={item}>
          <Field label="Time Zone">
            <SelectInput
              value={d.timezone}
              onChange={(v) => set({ timezone: v })}
              options={["(GMT+05:30) India", "(GMT+00:00) London", "(GMT-05:00) New York", "(GMT+08:00) Singapore"]}
            />
          </Field>
        </motion.div>
      </motion.div>
    </div>
  );
}

function Academic({ d, set }: P) {
  return (
    <motion.div variants={stagger} initial="initial" animate="animate" className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-[1.85fr_1fr]">
      <motion.div variants={item}>
        <Field label="University / College" required>
          <TextInput value={d.university} onChange={(e) => set({ university: e.target.value })} placeholder="Andhra University" />
        </Field>
      </motion.div>
      <motion.div variants={item}>
        <Field label="Degree" required>
          <SelectInput value={d.degree} onChange={(v) => set({ degree: v })} options={["B.Tech", "B.E.", "B.Sc", "BCA", "M.Tech", "MCA", "MBA", "Other"]} />
        </Field>
      </motion.div>
      <motion.div variants={item}>
        <Field label="Department / Specialization" required>
          <TextInput value={d.department} onChange={(e) => set({ department: e.target.value })} placeholder="Computer Science & Engineering" />
        </Field>
      </motion.div>
      <motion.div variants={item}>
        <Field label="Current Year" required>
          <SelectInput value={d.year} onChange={(v) => set({ year: v })} options={["1st Year", "2nd Year", "3rd Year", "4th Year", "5th Year"]} />
        </Field>
      </motion.div>
      <motion.div variants={item} className="grid grid-cols-1 gap-6 sm:grid-cols-3 md:col-span-2">
        <Field label="Current Semester" required>
          <SelectInput
            value={d.semester}
            onChange={(v) => set({ semester: v })}
            options={Array.from({ length: 10 }, (_, i) => `Semester ${i + 1}`)}
          />
        </Field>
        <Field label="Current CGPA">
          <TextInput value={d.cgpa} onChange={(e) => set({ cgpa: e.target.value })} placeholder="8.9" inputMode="decimal" />
        </Field>
        <Field label="Target CGPA">
          <TextInput value={d.targetCgpa} onChange={(e) => set({ targetCgpa: e.target.value })} placeholder="9.5" inputMode="decimal" />
        </Field>
      </motion.div>
      <motion.div variants={item} className="flex flex-col gap-2 md:col-span-2">
        <span className="text-sm font-semibold">Current Subjects</span>
        <Chips items={d.subjects} onChange={(v) => set({ subjects: v })} placeholder="Add Subject" />
      </motion.div>
    </motion.div>
  );
}

const careers = [
  ["Software Development", Code2],
  ["Artificial Intelligence", Brain],
  ["Data Science", BarChart3],
  ["UI/UX Design", PenTool],
  ["Cybersecurity", Shield],
  ["Cloud Computing", Cloud],
  ["Entrepreneurship", Rocket],
  ["Higher Studies", GraduationCap],
  ["Research", FlaskConical],
  ["Competitive Examinations", Trophy],
  ["Other", HelpCircle],
  ["Still Exploring", Compass],
] as const;

function Career({ d, set }: P) {
  return (
    <div className="flex flex-col gap-6">
      <motion.div variants={stagger} initial="initial" animate="animate" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {careers.map(([l, I]) => (
          <motion.div variants={item} key={l}>
            <SelectCard
              label={l}
              icon={<I className="size-5" />}
              selected={d.careers.includes(l)}
              onClick={() => set({ careers: toggle(d.careers, l) })}
            />
          </motion.div>
        ))}
      </motion.div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Field label="Your Main Career Goal">
          <TextInput value={d.mainGoal} onChange={(e) => set({ mainGoal: e.target.value })} placeholder="Become an ML Engineer at a product company" />
        </Field>
        <Field label="Target Milestone">
          <TextInput value={d.milestone} onChange={(e) => set({ milestone: e.target.value })} placeholder="Land a summer internship by May 2027" />
        </Field>
        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold">Skills You Already Have</span>
          <Chips items={d.haveSkills} onChange={(v) => set({ haveSkills: v })} placeholder="Add Skill" />
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold">Skills You Want to Learn</span>
          <Chips items={d.learnSkills} onChange={(v) => set({ learnSkills: v })} placeholder="Add Skill" />
        </div>
      </div>
    </div>
  );
}

function Projects({ d, set }: P) {
  const upd = (id: string) =>
    set({ projects: d.projects.map((p) => (p.id === id ? { ...p, selected: !p.selected } : p)) });
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <div className="glass-soft flex items-center gap-4 rounded-2xl p-5">
        <span className="grid size-12 place-items-center rounded-full bg-foreground text-background">
          <Github className="size-6" />
        </span>
        <div className="flex-1">
          <p className="font-semibold">
            Connect GitHub{" "}
            <span className="ml-2 rounded-full bg-ice px-2 py-0.5 text-xs font-medium text-muted-foreground">Demo</span>
          </p>
          <p className="text-sm text-muted-foreground">Import your repositories automatically</p>
        </div>
        <button
          type="button"
          onClick={() => set({ githubConnected: !d.githubConnected })}
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all",
            d.githubConnected
              ? "bg-success/15 text-success"
              : "bg-brand-gradient text-primary-foreground shadow-md shadow-brand/25 hover:shadow-lg",
          )}
        >
          {d.githubConnected ? (
            <>
              <Check className="size-4" /> Connected
            </>
          ) : (
            <>
              Connect <ArrowUpRight className="size-4" />
            </>
          )}
        </button>
      </div>
      <p className="text-center text-sm text-muted-foreground">
        {d.githubConnected ? "Select repositories to import" : "Or add projects manually"}
      </p>
      <motion.div variants={stagger} initial="initial" animate="animate" className="flex flex-col gap-3">
        {d.projects.map((p) => (
          <motion.button
            variants={item}
            type="button"
            key={p.id}
            onClick={() => upd(p.id)}
            whileHover={{ x: 4 }}
            className={cn(
              "glass-soft flex items-center gap-4 rounded-2xl p-4 text-left transition-all",
              p.selected
                ? "border-[#2e75ff]! bg-[#2e75ff]/8! ring-2 ring-[#2e75ff]/25"
                : "hover:-translate-y-[1px] hover:bg-white/70",
            )}
          >
            <span
              className={cn(
                "grid size-6 place-items-center rounded-md border-2 transition-all",
                p.selected ? "border-brand bg-brand text-primary-foreground" : "border-field",
              )}
            >
              {p.selected && <Check className="size-4" />}
            </span>
            <span className="flex-1">
              <span className="block font-semibold">{p.name}</span>
              <span className="text-sm text-muted-foreground">{p.desc}</span>
            </span>
            <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand-deep">{p.lang}</span>
            <ArrowUpRight className="size-4 text-muted-foreground" />
          </motion.button>
        ))}
      </motion.div>
    </div>
  );
}

function Internships({ d, set }: P) {
  const upd = (id: string, p: Partial<Internship>) =>
    set({ internships: d.internships.map((x) => (x.id === id ? { ...x, ...p } : x)) });
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <div className="glass-soft grid grid-cols-2 gap-3 rounded-full p-1.5">
        {[true, false].map((v) => (
          <button
            key={String(v)}
            type="button"
            onClick={() => set({ interned: v })}
            className={cn(
              "relative rounded-full py-2.5 text-sm font-semibold transition-colors",
              d.interned === v ? "text-primary-foreground" : "text-foreground",
            )}
          >
            {d.interned === v && (
              <motion.span layoutId="seg" className="bg-brand-gradient absolute inset-0 rounded-full shadow-md shadow-brand/25" />
            )}
            <span className="relative">{v ? "I've done internships" : "Not yet"}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="popLayout">
        {d.interned ? (
          d.internships.map((x) => (
            <motion.div
              key={x.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="glass-soft grid grid-cols-1 gap-4 rounded-2xl p-5 md:grid-cols-3"
            >
              <Field label="Company / Organization" required>
                <TextInput value={x.company} onChange={(e) => upd(x.id, { company: e.target.value })} placeholder="Infosys Springboard" />
              </Field>
              <Field label="Role / Designation" required>
                <TextInput value={x.role} onChange={(e) => upd(x.id, { role: e.target.value })} placeholder="Python Development" />
              </Field>
              <Field label="Type">
                <SelectInput value={x.type} onChange={(v) => upd(x.id, { type: v })} options={["Virtual", "On-site", "Hybrid"]} />
              </Field>
              <Field label="Start Date">
                <TextInput type="month" value={x.start} onChange={(e) => upd(x.id, { start: e.target.value })} />
              </Field>
              <Field label="End Date">
                <TextInput type="month" value={x.end} onChange={(e) => upd(x.id, { end: e.target.value })} />
              </Field>
              <div className="flex items-end justify-end">
                {d.internships.length > 1 && (
                  <button
                    type="button"
                    onClick={() => set({ internships: d.internships.filter((i) => i.id !== x.id) })}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="size-4" /> Remove
                  </button>
                )}
              </div>
              <div className="flex flex-col gap-2 md:col-span-3">
                <span className="text-sm font-semibold">Skills Gained</span>
                <Chips items={x.skills} onChange={(v) => upd(x.id, { skills: v })} placeholder="Add Skill" />
              </div>
            </motion.div>
          ))
        ) : (
          <motion.div
            key="none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="glass-soft flex flex-col items-center gap-3 rounded-2xl py-14 text-center"
          >
            <Building2 className="size-10 text-brand" />
            <p className="text-lg font-semibold">That&apos;s completely fine.</p>
            <p className="max-w-md text-muted-foreground">FocusFlow will help you find and prepare for your first internship.</p>
          </motion.div>
        )}
      </AnimatePresence>
      {d.interned && (
        <button
          type="button"
          onClick={() =>
            set({ internships: [...d.internships, { id: String(Date.now()), company: "", role: "", type: "Virtual", start: "", end: "", skills: [] }] })
          }
          className="glass-soft mx-auto inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-brand hover:bg-background/80"
        >
          <Plus className="size-4" /> Add Another Internship
        </button>
      )}
    </div>
  );
}

const achTypes = [
  ["Hackathon Wins", Trophy],
  ["Competition Awards", Medal],
  ["Certifications", Award],
  ["Academic Achievements", BookOpen],
  ["Scholarships", Coins],
  ["Research Publications", FileText],
] as const;

function Achievements({ d, set }: P) {
  return (
    <div className="flex flex-col gap-7">
      <motion.div variants={stagger} initial="initial" animate="animate" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {achTypes.map(([l, I]) => (
          <motion.div variants={item} key={l}>
            <SelectCard
              label={l}
              icon={<I className="size-5" />}
              selected={d.achievementTypes.includes(l)}
              onClick={() => set({ achievementTypes: toggle(d.achievementTypes, l) })}
            />
          </motion.div>
        ))}
      </motion.div>
      <div className="glass-soft flex flex-col gap-2 rounded-2xl p-5">
        <span className="text-sm font-semibold">Your achievements</span>
        <p className="text-sm text-muted-foreground">Add a title, press Enter to save.</p>
        <Chips items={d.achievements} onChange={(v) => set({ achievements: v })} placeholder="Smart India Hackathon 2026" />
      </div>
    </div>
  );
}

const times = [
  ["Morning", Sunrise],
  ["Afternoon", Sun],
  ["Evening", Sunset],
  ["Late Night", Moon],
] as const;
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function Schedule({ d, set }: P) {
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
      <div className="flex flex-col gap-3">
        <span className="text-sm font-semibold">When do you focus best?</span>
        <div className="grid grid-cols-2 gap-3">
          {times.map(([l, I]) => (
            <SelectCard key={l} label={l} icon={<I className="size-5" />} selected={d.studyTime === l} onClick={() => set({ studyTime: l })} />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <span className="text-sm font-semibold">Focus session length</span>
          <div className="flex flex-wrap gap-2">
            {["25 min", "50 min", "90 min"].map((s) => (
              <Toggle key={s} label={s} on={d.sessionLength === s} onClick={() => set({ sessionLength: s })} />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <span className="flex justify-between text-sm font-semibold">
            Daily study goal <span className="text-brand">{d.hours} hrs</span>
          </span>
          <input
            type="range"
            min={1}
            max={10}
            value={d.hours}
            onChange={(e) => set({ hours: Number(e.target.value) })}
            className="accent-brand"
            aria-label="Daily study hours"
          />
        </div>
        <div className="flex flex-col gap-3">
          <span className="text-sm font-semibold">Study days</span>
          <div className="flex flex-wrap gap-2">
            {days.map((x) => (
              <Toggle key={x} label={x} on={d.days.includes(x)} onClick={() => set({ days: toggle(d.days, x) })} />
            ))}
          </div>
        </div>
        <div className="glass-soft flex items-center gap-3 rounded-2xl p-4 text-sm">
          <Timer className="size-5 text-brand" />
          About <b>{d.hours * d.days.length} hours</b> of focused work per week.
        </div>
      </div>
    </div>
  );
}

const tones = [
  ["Encouraging", Heart],
  ["Direct", Zap],
  ["Calm", Sparkles],
  ["Analytical", Bot],
] as const;

function Personalize({ d, set }: P) {
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
      <div className="flex flex-col gap-3">
        <span className="text-sm font-semibold">
          How should your AI assistant talk to you?{" "}
          <span className="ml-1 rounded-full bg-ice px-2 py-0.5 text-xs font-medium text-muted-foreground">Demo</span>
        </span>
        <div className="grid grid-cols-2 gap-3">
          {tones.map(([l, I]) => (
            <SelectCard key={l} label={l} icon={<I className="size-5" />} selected={d.tone === l} onClick={() => set({ tone: l })} />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <span className="text-sm font-semibold">What should FocusFlow prioritise?</span>
          <div className="flex flex-wrap gap-2">
            {["Placements", "Exams", "Projects", "Skill Building", "Wellbeing", "Research"].map((x) => (
              <Toggle key={x} label={x} on={d.focusAreas.includes(x)} onClick={() => set({ focusAreas: toggle(d.focusAreas, x) })} />
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => set({ nudges: !d.nudges })}
          className="glass-soft flex items-center justify-between rounded-2xl p-4 text-left"
        >
          <span>
            <span className="block font-semibold">Smart nudges</span>
            <span className="text-sm text-muted-foreground">Gentle reminders when you drift off plan</span>
          </span>
          <span className={cn("relative h-7 w-12 rounded-full transition-colors", d.nudges ? "bg-brand" : "bg-field")}>
            <motion.span layout className={cn("absolute top-1 size-5 rounded-full bg-background shadow", d.nudges ? "right-1" : "left-1")} />
          </span>
        </button>
      </div>
    </div>
  );
}

export const steps = [
  { key: "profile", title: "Let's get to know you.", sub: "Your identity in FocusFlow.", icon: User, C: Profile },
  { key: "academic", title: "Your academic journey.", sub: "Tell us about your current education.", icon: GraduationCap, C: Academic },
  { key: "career", title: "Where are you headed?", sub: "Pick the paths that excite you.", icon: Compass, C: Career },
  { key: "projects", title: "Show me what you've built.", sub: "Bring your projects into your workspace.", icon: Github, C: Projects, skippable: true },
  { key: "work", title: "Where have you worked?", sub: "Add your internships and experiences.", icon: Building2, C: Internships, skippable: true },
  { key: "achievements", title: "Moments you're proud of.", sub: "Wins, awards and certifications.", icon: Trophy, C: Achievements, skippable: true },
  { key: "schedule", title: "Your study rhythm.", sub: "We'll plan around how you work best.", icon: Timer, C: Schedule },
  { key: "personal", title: "Make it yours.", sub: "Shape how FocusFlow supports you.", icon: Sparkles, C: Personalize },
] as const;
