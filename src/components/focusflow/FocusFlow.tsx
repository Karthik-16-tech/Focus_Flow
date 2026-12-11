import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { FocusFlowLogo } from "@/components/hero/FocusFlowNavbar";
import { useStudentStore } from "@/stores/studentStore";
import { generatePersonalization } from "@/utils/personalizationEngine";
import gsap from "gsap";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CalendarDays,
  Check,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Flame,
  FolderGit2,
  Globe,
  Home,
  Medal,
  MessageSquare,
  Mic,
  Plus,
  Sparkles,
  Target,
  Trophy,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SplineScene } from "./SplineScene";
import {
  ActionCapsule,
  AchievementsCapsule,
  TodayTodoCapsule,
  ProfileCapsule,
  CompetitionsCapsule,
} from "./ActionCapsules";
import { TasksDashboard } from "./TasksDashboard";
import { AcademicCalendarDashboard } from "./AcademicCalendarDashboard";
import { SpatialCreationStudio } from "./SpatialCreationStudio";
import { GoalsDiscoveryDashboard } from "./GoalsDiscoveryDashboard";
import { ProjectsDashboard } from "./ProjectsDashboard";
export { ProjectsDashboard } from "./ProjectsDashboard";
import { CityDashboard } from "./CityDashboard";
export { CityDashboard } from "./CityDashboard";
import { HomeProjectCard, GlowingOrbLogo } from "./HomeProjectCard";
import { VoiceAssistantDialog } from "./VoiceAssistantDialog";
import { FloatingChatbotOrb } from "./FloatingChatbotOrb";
import { HomeVoiceCard } from "./HomeVoiceCard";
import { type ProfileData, defaultProfileData } from "@/lib/voiceEngine";
import { demoTasks, type Task as DataTask, type CalendarEvent } from "./data";

export type Task = { id: number; title: string; done: boolean; time: string };

const initialTasks: Task[] = [
  { id: 1, title: "Review organic chemistry mechanisms", done: true, time: "08:30" },
  { id: 2, title: "Complete algorithmic complexity problem set", done: false, time: "10:15" },
  { id: 3, title: "Draft literature review introduction", done: false, time: "14:00" },
];

export type PlannerContextType = {
  tasks: Task[];
  addTask: (title: string, time: string) => void;
  toggleTask: (id: number) => void;
  activeTab: number;
  setActiveTab: (index: number) => void;
  profileData: ProfileData;
  setProfileData: (data: Partial<ProfileData> | ((prev: ProfileData) => ProfileData)) => void;
  openVoiceAssistant: () => void;
};

export const PlannerContext = createContext<PlannerContextType>({
  tasks: [],
  addTask: () => {},
  toggleTask: () => {},
  activeTab: 0,
  setActiveTab: () => {},
  profileData: defaultProfileData,
  setProfileData: () => {},
  openVoiceAssistant: () => {},
});

export const destinations = [
  { label: "Home", tab: 0, icon: Home },
  { label: "Tasks", tab: 1, icon: CheckSquare },
  { label: "Chat", tab: 3, icon: MessageSquare },
  { label: "Career Hub", tab: 8, icon: FolderGit2 },
  { label: "3D World", tab: 9, icon: Globe },
] as const;

export function Sparkle({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 56" fill="none" aria-hidden="true">
      <path
        d="M24 3C22 22 19 25 3 28C19 30 22 34 24 53C27 34 30 30 45 28C30 25 27 22 24 3Z"
        stroke="currentColor"
        strokeWidth="2.4"
      />
    </svg>
  );
}

export function FocusFlowDashboard({ initialTab = 0 }: { initialTab?: number }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [profile, setProfile] = useState(false);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [profileData, setProfileData] = useState<ProfileData>(defaultProfileData);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [dialogEvents] = useState<CalendarEvent[]>([
    {
      id: "demo-ev-1",
      title: "Computer Networks",
      starts_at: new Date().toISOString(),
      duration_minutes: 180,
    },
    {
      id: "demo-ev-2",
      title: "Operating Systems Lab",
      starts_at: new Date(Date.now() + 86400000).toISOString(),
      duration_minutes: 120,
    },
  ]);

  const addTask = (title: string, time: string) => {
    setTasks((old) => [...old, { id: Date.now(), title, time, done: false }]);
  };

  const toggleTask = (id: number) => {
    setTasks((old) =>
      old.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    );
  };

  const handleUpdateProfile = (patch: Partial<ProfileData>) => {
    setProfileData((prev) => ({ ...prev, ...patch }));
  };

  return (
    <PlannerContext.Provider
      value={{
        tasks,
        addTask,
        toggleTask,
        activeTab,
        setActiveTab,
        profileData,
        setProfileData: (patch) => {
          setProfileData((prev) => (typeof patch === "function" ? patch(prev) : { ...prev, ...patch }));
        },
        openVoiceAssistant: () => setIsVoiceOpen(true),
      }}
    >
      {activeTab === 1 ? (
        <div key="tab-tasks" className="ff-tab-pane w-full min-h-screen">
          <TasksDashboard onNavigateHome={() => setActiveTab(0)} />
        </div>
      ) : activeTab === 3 ? (
        <div key="tab-chat" className="ff-tab-pane w-full min-h-screen">
          <SpatialCreationStudio />
        </div>
      ) : activeTab === 4 ? (
        <div key="tab-goals" className="ff-tab-pane w-full min-h-screen">
          <GoalsDiscoveryDashboard />
        </div>
      ) : activeTab === 8 ? (
        <div key="tab-projects" className="ff-tab-pane w-full min-h-screen">
          <ProjectsDashboard onNavigateHome={() => setActiveTab(0)} />
        </div>
      ) : activeTab === 9 ? (
        <div key="tab-world" className="ff-tab-pane w-full min-h-screen">
          <CityDashboard onNavigateHome={() => setActiveTab(0)} />
        </div>
      ) : (
        <div
          key={`tab-${activeTab}`}
          className={`ff-app ff-tab-pane ${activeTab === 0 ? "ff-is-home" : "ff-is-workspace"}`}
        >
          <SplineScene isWorkspace={activeTab !== 0} />

          <header className="ff-header">
            <div className="flex items-center gap-4">
              <Link to="/dashboard" onClick={() => setActiveTab(0)} className="ff-brand" aria-label="FocusFlow dashboard">
                <FocusFlowLogo />
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to="/"
                className="ff-back-link"
                title="Return to Landing Page"
              >
                <ArrowLeft className="size-3.5" />
                <span>Landing Page</span>
              </Link>

              <div className="ff-profile-wrap">
                <Button
                  variant="profile"
                  className="ff-avatar"
                  aria-label="Open profile menu"
                  aria-expanded={profile}
                  onClick={() => setProfile(!profile)}
                >
                  <span className="ff-avatar-landscape" />
                </Button>
                {profile && (
                  <div className="ff-profile-menu">
                    <strong>{profileData.name}</strong>
                    <span>My FocusFlow space</span>
                    <div className="ff-profile-divider" />
                    <button
                      type="button"
                      onClick={() => {
                        setProfile(false);
                        setActiveTab(6);
                      }}
                      className="ff-menu-link text-left w-full cursor-pointer"
                    >
                      View Student Profile
                    </button>
                    <Link to="/" className="ff-menu-link">
                      Return to Showcase
                    </Link>
                    <Button variant="ghost" onClick={() => setProfile(false)}>
                      <X className="size-4" /> Close
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </header>

          <main className="ff-main">
            {activeTab === 0 && <HomePage onPlanClick={() => setActiveTab(1)} onOpenAssistant={() => setIsVoiceOpen(true)} />}
            {activeTab === 2 && <CalendarPage />}
            {activeTab === 5 && <AchievementsPage />}
            {activeTab === 6 && <ProfilePage />}
            {activeTab === 7 && <CompetitionsPage />}
          </main>

          {(() => {
            const dockActiveIndex = destinations.findIndex((d) => d.tab === activeTab);
            return (
              <nav
                className="ff-dock"
                aria-label="Main navigation"
                data-active={dockActiveIndex >= 0 ? dockActiveIndex : 0}
              >
                <span className="ff-dock-indicator" />
                {destinations.map(({ label, tab, icon: Icon }) => (
                  <Button
                    variant="navigation"
                    key={label}
                    className={`ff-nav-button${activeTab === tab ? " is-active" : ""}`}
                    aria-current={activeTab === tab ? "page" : undefined}
                    onClick={() => setActiveTab(tab)}
                  >
                    <Icon strokeWidth={1.8} />
                    <span>{label}</span>
                  </Button>
                ))}
              </nav>
            );
          })()}
        </div>
      )}

      {/* Floating Chatbot Orb (hidden on Home tab 0 and Tasks tab 1) */}
      {activeTab !== 0 && activeTab !== 1 && (
        <FloatingChatbotOrb
          onClick={() => setIsVoiceOpen(true)}
        />
      )}

      {/* Global JARVIS Voice Assistant Dialog */}
      <VoiceAssistantDialog
        open={isVoiceOpen}
        onOpenChange={setIsVoiceOpen}
        tasks={tasks.map((t) => ({
          id: String(t.id),
          title: t.title,
          completed: t.done,
          due_label: t.time || "Today",
          kind: "task",
        }))}
        onToggleTask={(dataTask) => {
          toggleTask(Number(dataTask.id) || 0);
        }}
        onAddTask={(title, due) => {
          addTask(title, due || "5:00 PM");
        }}
        events={dialogEvents}
        profileData={profileData}
        onUpdateProfile={handleUpdateProfile}
        onNavigateTab={(tab) => {
          setActiveTab(tab);
        }}
        currentTab={activeTab}
        onStartFocus={() => {
          setIsVoiceOpen(false);
          setActiveTab(1);
        }}
        isFocusRunning={false}
      />
    </PlannerContext.Provider>
  );
}

export function getTimeGreeting(): { text: string; upper: string; phrase: string } {
  if (typeof window === "undefined") {
    return { text: "Good morning,", upper: "GOOD MORNING", phrase: "Ready for a calm, focused day? Pick up where you left off." };
  }
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return { text: "Good morning,", upper: "GOOD MORNING", phrase: "Ready for a calm, focused day? Pick up where you left off." };
  } else if (hour >= 12 && hour < 17) {
    return { text: "Good afternoon,", upper: "GOOD AFTERNOON", phrase: "Keep your momentum going and tackle your next goal." };
  } else if (hour >= 17 && hour < 22) {
    return { text: "Good evening,", upper: "GOOD EVENING", phrase: "Wrap up today's accomplishments and unwind peacefully." };
  } else {
    return { text: "Good night,", upper: "GOOD NIGHT", phrase: "Review your highlights today and recharge for tomorrow." };
  }
}

export function SoundWaveIcon({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-1 h-5 flex-shrink-0 ${className}`} aria-hidden="true">
      <span className="w-1 h-2.5 rounded-full bg-indigo-400/90 animate-[ffWavePulse_1.2s_ease-in-out_infinite]" />
      <span className="w-1 h-3.5 rounded-full bg-blue-400/90 animate-[ffWavePulse_1.2s_ease-in-out_0.2s_infinite]" />
      <span className="w-1 h-5 rounded-full bg-indigo-600 animate-[ffWavePulse_1.2s_ease-in-out_0.4s_infinite]" />
      <span className="w-1 h-5 rounded-full bg-indigo-500 animate-[ffWavePulse_1.2s_ease-in-out_0.6s_infinite]" />
      <span className="w-1 h-3 rounded-full bg-sky-400 animate-[ffWavePulse_1.2s_ease-in-out_0.8s_infinite]" />
    </div>
  );
}

export function TypewriterGreeting({
  greetingText,
  name = "Karthik",
  tagline = "Same dreams. Better plans.",
  showVoiceCard = false,
  onCloseVoiceCard,
  profileData,
  tasks = [],
  events = [],
  onNavigateTab,
  onUpdateProfile,
  onAddTask,
  onToggleTask,
  onOpenProjectCard,
}: {
  greetingText: string;
  name?: string;
  tagline?: string;
  showVoiceCard?: boolean;
  onCloseVoiceCard?: () => void;
  profileData?: ProfileData;
  tasks?: Task[];
  events?: CalendarEvent[];
  onNavigateTab?: (tab: number) => void;
  onUpdateProfile?: (patch: Partial<ProfileData>) => void;
  onAddTask?: (title: string, due?: string) => void;
  onToggleTask?: (id: number) => void;
  onOpenProjectCard?: (slide?: number) => void;
}) {
  const [helloChars, setHelloChars] = useState(greetingText);
  const [nameChars, setNameChars] = useState(name);
  const [taglineChars, setTaglineChars] = useState(tagline);
  const [phase, setPhase] = useState<"hello" | "name" | "tagline" | "done">("done");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    setHelloChars("");
    setNameChars("");
    setTaglineChars("");
    setPhase("hello");

    let isMounted = true;
    let hIdx = 0;
    let nIdx = 0;
    let tIdx = 0;
    let timeoutId: ReturnType<typeof setTimeout>;

    const typeHello = () => {
      if (!isMounted) return;
      if (hIdx <= greetingText.length) {
        setHelloChars(greetingText.slice(0, hIdx));
        hIdx++;
        timeoutId = setTimeout(typeHello, 45);
      } else {
        setPhase("name");
        timeoutId = setTimeout(typeName, 120);
      }
    };

    const typeName = () => {
      if (!isMounted) return;
      if (nIdx <= name.length) {
        setNameChars(name.slice(0, nIdx));
        nIdx++;
        timeoutId = setTimeout(typeName, 70);
      } else {
        setPhase("tagline");
        timeoutId = setTimeout(typeTagline, 140);
      }
    };

    const typeTagline = () => {
      if (!isMounted) return;
      if (tIdx <= tagline.length) {
        setTaglineChars(tagline.slice(0, tIdx));
        tIdx++;
        timeoutId = setTimeout(typeTagline, 35);
      } else {
        setPhase("done");
      }
    };

    timeoutId = setTimeout(typeHello, 180);

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
    };
  }, [greetingText, name, tagline]);

  return (
    <section className="ff-greeting">
      <p className="ff-hello">
        <span>{helloChars}</span>
        {phase === "hello" && <span className="ff-typing-cursor" aria-hidden="true" />}
      </p>
      <h1>
        <span>{nameChars}</span>
        {phase === "name" && <span className="ff-typing-cursor" aria-hidden="true" />}
      </h1>
      <p className="ff-tagline">
        <span>{taglineChars}</span>
        {(phase === "tagline" || phase === "done") && (
          <span className={`ff-typing-cursor ${phase === "done" ? "ff-cursor-soft" : ""}`} aria-hidden="true" />
        )}
      </p>

      {/* Live Voice Assistant Card (speaks and shows reply directly in the card on the home page) */}
      <HomeVoiceCard
        showVoiceCard={showVoiceCard}
        onClose={onCloseVoiceCard || (() => {})}
        profileData={profileData}
        tasks={tasks}
        events={events}
        onNavigateTab={onNavigateTab}
        onUpdateProfile={onUpdateProfile}
        onAddTask={onAddTask}
        onToggleTask={onToggleTask}
        onOpenProjectCard={onOpenProjectCard}
      />
    </section>
  );
}

export function HomePage({
  onPlanClick,
}: {
  onPlanClick?: () => void;
  onOpenAssistant?: () => void;
}) {
  const { setActiveTab, tasks, addTask, toggleTask, profileData, setProfileData } = useContext(PlannerContext);
  const studentProfile = useStudentStore((s) => s.profile);
  const personalization = useMemo(() => generatePersonalization(studentProfile), [studentProfile]);
  const handlePlan = onPlanClick || (() => setActiveTab(1));
  const [greeting, setGreeting] = useState(() => getTimeGreeting());
  const [showProjectCard, setShowProjectCard] = useState(false);
  const [projectCardSlide, setProjectCardSlide] = useState(0);
  const [showVoiceCard, setShowVoiceCard] = useState(false);

  useEffect(() => {
    setGreeting(getTimeGreeting());
  }, []);

  return (
    <>
      <TypewriterGreeting
        greetingText={greeting.text}
        name={personalization.greetingName}
        tagline="Same dreams. Better plans."
        showVoiceCard={showVoiceCard}
        onCloseVoiceCard={() => setShowVoiceCard(false)}
        profileData={profileData}
        tasks={tasks}
        onNavigateTab={(tab) => setActiveTab(tab)}
        onUpdateProfile={(patch) => setProfileData(patch)}
        onAddTask={(title, due) => addTask(title, due || "5:00 PM")}
        onToggleTask={(id) => toggleTask(id)}
        onOpenProjectCard={(slide) => {
          setShowProjectCard(true);
          if (typeof slide === "number") setProjectCardSlide(slide);
        }}
      />

      {/* Right side: Mini glassmorphic project showcase card (toggleable) */}
      {showProjectCard && (
        <div className="ff-home-project-card-wrap">
          <HomeProjectCard
            initialSlide={projectCardSlide}
            onClose={() => setShowProjectCard(false)}
            onViewProfile={() => setActiveTab(6)}
          />
        </div>
      )}

      <div className="ff-dashboard-capsules-bar">
        <div className="ff-capsules-group ff-capsules-group--left">
          <button
            type="button"
            onClick={() => setShowVoiceCard((prev) => !prev)}
            title={showVoiceCard ? "Hide voice card" : "Show voice assistant"}
            aria-label="Toggle voice assistant card"
            className={`group relative flex h-12 w-12 items-center justify-center rounded-full border border-white/80 bg-white/75 backdrop-blur-xl shadow-[0_8px_24px_rgba(15,23,42,0.08),inset_0_1px_2px_rgba(255,255,255,0.95)] transition-all duration-300 hover:scale-110 hover:shadow-[0_12px_28px_rgba(99,102,241,0.25)] cursor-pointer flex-shrink-0 pointer-events-auto z-30 ${
              showVoiceCard
                ? "ring-2 ring-indigo-500/80 shadow-[0_0_20px_rgba(99,102,241,0.35)] scale-105"
                : ""
            }`}
          >
            <GlowingOrbLogo size={32} />
          </button>
          <AchievementsCapsule
            onViewAll={() => setActiveTab(5)}
          />
          <TodayTodoCapsule
            tasks={tasks}
            onViewAll={() => setActiveTab(1)}
          />
        </div>

        <Button
          type="button"
          variant="glass"
          className="ff-plan-cta"
          onClick={handlePlan}
        >
          <span>PLAN MY DAY</span>
          <ArrowRight />
        </Button>

        <div className="ff-capsules-group ff-capsules-group--right">
          <ProfileCapsule
            onViewAll={() => setActiveTab(6)}
          />
          <CompetitionsCapsule
            onViewAll={() => setActiveTab(7)}
          />
          <button
            type="button"
            onClick={() => setShowProjectCard((prev) => !prev)}
            title={showProjectCard ? "Hide mini dashboard" : "Show mini dashboard"}
            aria-label="Toggle mini dashboard"
            className={`group relative flex h-12 w-12 items-center justify-center rounded-full border border-white/80 bg-white/75 backdrop-blur-xl shadow-[0_8px_24px_rgba(15,23,42,0.08),inset_0_1px_2px_rgba(255,255,255,0.95)] transition-all duration-300 hover:scale-110 hover:shadow-[0_12px_28px_rgba(59,130,246,0.22)] cursor-pointer flex-shrink-0 pointer-events-auto z-30 ${
              showProjectCard
                ? "ring-2 ring-blue-500/80 shadow-[0_0_20px_rgba(59,130,246,0.35)] scale-105"
                : ""
            }`}
          >
            <GlowingOrbLogo size={32} />
          </button>
        </div>
      </div>
    </>
  );
}

export function TasksPage() {
  const { tasks, addTask, toggleTask } = useContext(PlannerContext);
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("09:00");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    addTask(title.trim(), time);
    setTitle("");
  };

  const studentProfile = useStudentStore((s) => s.profile);
  const greetingName = useMemo(() => generatePersonalization(studentProfile).greetingName, [studentProfile]);

  return (
    <Workspace
      eyebrow="MAKE ROOM FOR WHAT MATTERS"
      title="Plan your day"
      subtitle={`One thing at a time, ${greetingName}.`}
    >
      <form onSubmit={submit} className="ff-task-form">
        <label className="ff-field">
          <span>What’s on your mind?</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add a task"
            required
            maxLength={160}
          />
        </label>
        <label className="ff-field ff-time">
          <span>Start time</span>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            required
          />
        </label>
        <Button type="submit" variant="default">
          <Plus /> Add task
        </Button>
      </form>
      <div className="ff-list-heading">
        <h2>Today’s focus</h2>
        <span>
          {tasks.filter((t) => t.done).length} / {tasks.length} complete
        </span>
      </div>
      {tasks.length === 0 ? (
        <div className="ff-empty">
          <CheckSquare />
          <p>A fresh start.</p>
          <span>Your day is yours to shape.</span>
        </div>
      ) : (
        <ul className="ff-task-list">
          {tasks.map((task) => (
            <li key={task.id} data-complete={task.done}>
              <Button
                variant="outline"
                size="icon"
                aria-label={`${task.done ? "Uncomplete" : "Complete"} ${task.title}`}
                onClick={() => toggleTask(task.id)}
              >
                {task.done && <Check />}
              </Button>
              <span>{task.title}</span>
              <time>{task.time}</time>
            </li>
          ))}
        </ul>
      )}
    </Workspace>
  );
}

function Workspace({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <section className="ff-workspace">
      <p className="ff-eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p className="ff-subtitle">{subtitle}</p>
      {children}
    </section>
  );
}

export function CalendarPage() {
  return <AcademicCalendarDashboard />;
}

export function ResourcesPage() {
  const [items, setItems] = useState<{ title: string; url: string }[]>([
    { title: "MIT OpenCourseWare — Computer Science & Biology", url: "https://ocw.mit.edu" },
    { title: "PubMed Central Biomedical Literature Database", url: "https://pmc.ncbi.nlm.nih.gov" },
    { title: "Stanford Encyclopedia of Philosophy", url: "https://plato.stanford.edu" },
  ]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");

  return (
    <Workspace
      eyebrow="KEEP YOUR IDEAS CLOSE"
      title="Resources"
      subtitle="A home for the links you come back to."
    >
      <form
        className="ff-resource-form"
        onSubmit={(e) => {
          e.preventDefault();
          try {
            const parsed = new URL(url.startsWith("http") ? url : `https://${url}`);
            if (!["http:", "https:"].includes(parsed.protocol)) return;
            setItems((old) => [...old, { title, url: parsed.href }]);
            setTitle("");
            setUrl("");
          } catch {
            // invalid URL
          }
        }}
      >
        <label className="ff-field">
          <span>Name</span>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Resource name"
          />
        </label>
        <label className="ff-field">
          <span>Link</span>
          <input
            required
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://"
          />
        </label>
        <Button type="submit">
          <Plus /> Save link
        </Button>
      </form>
      {items.length === 0 ? (
        <div className="ff-empty">
          <BookOpen />
          <p>Your personal library.</p>
          <span>Keep something worth revisiting.</span>
        </div>
      ) : (
        items.map((item, i) => (
          <a
            className="ff-resource-link"
            key={i}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <BookOpen className="size-4 text-primary" />
            <span>{item.title}</span>
            <ArrowRight className="size-4 ml-auto opacity-70" />
          </a>
        ))
      )}
    </Workspace>
  );
}

export function GoalsPage() {
  return <GoalsDiscoveryDashboard />;
}

export function AchievementsPage() {
  return (
    <Workspace
      eyebrow="CELEBRATE YOUR MILESTONES"
      title="Achievements & Wins"
      subtitle="Track your hard-earned victories, badges, and academic accomplishments."
    >
      <div className="ff-stats-grid">
        <div className="ff-stat-card">
          <span className="ff-stat-icon ff-stat-icon--gold">
            <Trophy className="size-5" />
          </span>
          <div>
            <strong>2</strong>
            <span>Recent Wins</span>
          </div>
        </div>
        <div className="ff-stat-card">
          <span className="ff-stat-icon ff-stat-icon--blue">
            <Medal className="size-5" />
          </span>
          <div>
            <strong>#14</strong>
            <span>Global Rank</span>
          </div>
        </div>
        <div className="ff-stat-card">
          <span className="ff-stat-icon ff-stat-icon--purple">
            <Flame className="size-5" />
          </span>
          <div>
            <strong>14 Days</strong>
            <span>Active Streak</span>
          </div>
        </div>
        <div className="ff-stat-card">
          <span className="ff-stat-icon ff-stat-icon--green">
            <Sparkles className="size-5" />
          </span>
          <div>
            <strong>3,450 XP</strong>
            <span>Total Points</span>
          </div>
        </div>
      </div>

      <div className="ff-list-heading">
        <h2>Recent Wins</h2>
        <span>2 verified awards</span>
      </div>

      <div className="ff-achievements-list">
        <div className="ff-achievement-card">
          <div className="ff-popover-badge ff-popover-badge--gold" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor">
              <circle cx="12" cy="8" r="6" fill="#f59e0b" fillOpacity="0.25" stroke="#d97706" strokeWidth="1.6" />
              <path d="M8.21 13.89L7 22l5-3 5 3-1.21-8.11" stroke="#dc2626" fill="#ef4444" fillOpacity="0.9" strokeWidth="1.2" />
              <text x="12" y="10.5" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="#b45309" stroke="none">W</text>
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-slate-900 text-sm">Hackathon 2026</h3>
              <span className="text-xs text-slate-500 font-medium">12 Oct 2026 • 4:30 PM</span>
            </div>
            <p className="text-xs font-semibold text-amber-600 mt-0.5">Winner • 1st Place Overall</p>
            <p className="text-xs text-slate-600 mt-1">Built AI-driven student flow optimizer in 48-hour build sprint.</p>
          </div>
        </div>

        <div className="ff-achievement-card">
          <div className="ff-popover-badge ff-popover-badge--blue" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor">
              <circle cx="12" cy="14" r="6.5" fill="#e0e7ff" stroke="#6366f1" strokeWidth="1.6" />
              <path d="M7.5 2h9l-1.8 6.5H9.3L7.5 2z" stroke="#4f46e5" fill="#818cf8" fillOpacity="0.85" strokeWidth="1.2" />
              <text x="12" y="16.5" textAnchor="middle" fontSize="8" fontWeight="800" fill="#3730a3" stroke="none">2</text>
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-slate-900 text-sm">Coding Challenge</h3>
              <span className="text-xs text-slate-500 font-medium">08 Oct 2026 • 2:15 PM</span>
            </div>
            <p className="text-xs font-semibold text-blue-600 mt-0.5">1st Place • Algorithmic Speed</p>
            <p className="text-xs text-slate-600 mt-1">Solved all 6 advanced dynamic programming and graph problems under 45 minutes.</p>
          </div>
        </div>
      </div>

      <div className="ff-list-heading">
        <h2>Unlocked Badges</h2>
      </div>

      <div className="ff-badges-grid">
        <div className="ff-badge-item">
          <span className="text-2xl">🌅</span>
          <strong>Early Riser</strong>
          <span>Complete 5 tasks before 9 AM</span>
        </div>
        <div className="ff-badge-item">
          <span className="text-2xl">⚡</span>
          <strong>Deep Focus</strong>
          <span>35-hour monthly focus streak</span>
        </div>
        <div className="ff-badge-item">
          <span className="text-2xl">🏆</span>
          <strong>Hackathon Hero</strong>
          <span>Win a student competition</span>
        </div>
        <div className="ff-badge-item">
          <span className="text-2xl">🎯</span>
          <strong>Goal Smasher</strong>
          <span>Complete 10 primary targets</span>
        </div>
      </div>
    </Workspace>
  );
}

export function ProfilePage() {
  const { profileData } = useContext(PlannerContext);
  const p = profileData || defaultProfileData;

  return (
    <Workspace
      eyebrow="YOUR FOCUSFLOW IDENTITY"
      title="Student Profile"
      subtitle="Manage your academic workspace, study preferences, and stats with real-time JARVIS voice AI."
    >
      <div className="ff-profile-card">
        <div className="ff-avatar-large">
          <span className="ff-avatar-landscape" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-slate-900">{p.name}</h2>
            <span className="ff-pro-badge">{p.role}</span>
          </div>
          <p className="text-sm font-semibold text-slate-700 mt-0.5">{p.year} • {p.college}</p>
          <p className="text-xs text-blue-600 font-medium mt-1">Student ID: {p.studentId} • CGPA: {p.cgpa}</p>
          <div className="mt-2.5 p-3 rounded-xl border border-blue-100 bg-blue-50/70 text-xs text-slate-700 shadow-xs">
            <span className="font-bold text-blue-900">Bio: </span>
            <span className="font-medium text-slate-800">{p.bio}</span>
          </div>
        </div>
      </div>

      {/* Verified Skills - Voice-Controlled */}
      <div className="ff-list-heading">
        <h2>Verified Skills & Competencies</h2>
        <span className="text-xs text-slate-500 font-medium">Voice-updatable: Say "Add skill [name]"</span>
      </div>
      <div className="flex flex-wrap gap-2 mb-6">
        {p.skills.map((skill, i) => (
          <span
            key={i}
            className="px-3 py-1 rounded-full text-xs font-semibold bg-white/90 border border-slate-200/90 shadow-xs text-slate-800 backdrop-blur-md"
          >
            {skill}
          </span>
        ))}
      </div>

      <div className="ff-stats-grid">
        <div className="ff-stat-card">
          <span className="ff-stat-icon ff-stat-icon--blue">
            <Clock className="size-5" />
          </span>
          <div>
            <strong>{p.deepFocusTime}</strong>
            <span>Deep Focus Time</span>
          </div>
        </div>
        <div className="ff-stat-card">
          <span className="ff-stat-icon ff-stat-icon--green">
            <Check className="size-5" />
          </span>
          <div>
            <strong>{p.completedTasks} Tasks</strong>
            <span>Completed</span>
          </div>
        </div>
        <div className="ff-stat-card">
          <span className="ff-stat-icon ff-stat-icon--purple">
            <Target className="size-5" />
          </span>
          <div>
            <strong>{p.completedProjects}/{p.totalProjects}</strong>
            <span>Projects Completed</span>
          </div>
        </div>
      </div>

      <div className="ff-list-heading">
        <h2>Study Preferences & AI Voice Control</h2>
      </div>

      <div className="ff-preferences-list">
        <div className="ff-preference-row">
          <div>
            <strong>Main Academic Target</strong>
            <span>Active target: {p.mainGoal} ({p.goalProgress}% progress)</span>
          </div>
          <span className="ff-pill-stat text-blue-600 font-semibold">{p.mainGoal}</span>
        </div>
        <div className="ff-preference-row">
          <div>
            <strong>Voice-Operable Profile</strong>
            <span>Say "Change my bio to..." or "Update my college to..." anytime</span>
          </div>
          <span className="ff-pill-stat text-emerald-600 font-semibold">Active</span>
        </div>
        <div className="ff-preference-row">
          <div>
            <strong>JARVIS Mascot Companion</strong>
            <span>Interactive AI assistant on every tab</span>
          </div>
          <span className="ff-pill-stat text-indigo-600 font-semibold">Active</span>
        </div>
      </div>
    </Workspace>
  );
}

export function CompetitionsPage() {
  return (
    <Workspace
      eyebrow="TEST YOUR SKILLS"
      title="Competitions & Challenges"
      subtitle="Compete with students, solve complex challenges, and earn recognition."
    >
      <div className="ff-list-heading">
        <h2>Active & Upcoming Challenges</h2>
        <span>3 opportunities</span>
      </div>

      <div className="ff-competitions-list">
        <div className="ff-competition-card">
          <div className="ff-competition-icon ff-competition-icon--gold">
            <Trophy className="size-5 text-amber-600" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-slate-900 text-sm">Campus Hackathon 2026</h3>
              <span className="ff-badge-completed">Completed • Winner</span>
            </div>
            <p className="text-xs text-slate-600 mt-1">48-hour prototype challenge building AI utilities for students.</p>
            <div className="flex items-center gap-4 text-xs text-slate-500 mt-2 font-medium">
              <span>Prize: $5,000 + Trophy</span>
              <span>120 Teams</span>
            </div>
          </div>
        </div>

        <div className="ff-competition-card">
          <div className="ff-competition-icon ff-competition-icon--green">
            <Flame className="size-5 text-emerald-600" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-slate-900 text-sm">Global Algorithmic Duel</h3>
              <span className="ff-badge-live">LIVE NOW • 2d 14h left</span>
            </div>
            <p className="text-xs text-slate-600 mt-1">Real-time competitive programming round covering trees, graphs & DP.</p>
            <div className="flex items-center gap-4 text-xs text-slate-500 mt-2 font-medium">
              <span>Top prize: Fellowship Award</span>
              <span>1,420 Competitors</span>
            </div>
          </div>
        </div>

        <div className="ff-competition-card">
          <div className="ff-competition-icon ff-competition-icon--purple">
            <Award className="size-5 text-purple-600" />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-slate-900 text-sm">UI/UX Student Design Sprint</h3>
              <span className="ff-badge-upcoming">Starts Oct 24</span>
            </div>
            <p className="text-xs text-slate-600 mt-1">Design the next generation of academic productivity interfaces.</p>
            <div className="flex items-center gap-4 text-xs text-slate-500 mt-2 font-medium">
              <span>Prize: Studio Mentorship</span>
              <span>Open Registration</span>
            </div>
          </div>
        </div>
      </div>
    </Workspace>
  );
}
