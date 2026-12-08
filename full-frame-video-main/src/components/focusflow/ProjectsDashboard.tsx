import { useState, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { FocusFlowLogo } from "@/components/hero/FocusFlowNavbar";
import {
  Sparkles,
  Timer,
  ListTodo,
  CalendarDays,
  ArrowLeft,
  X,
  Home,
  CheckSquare,
  MessageSquare,
  Target,
  FolderGit2,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProjectShowcase } from "@/components/ProjectShowcase";
import { getTimeGreeting } from "./FocusFlow";

function SparkleLogo({ className = "" }: { className?: string }) {
  return (
    <svg className={className || "size-6 text-primary"} viewBox="0 0 48 56" fill="none" aria-hidden="true">
      <path
        d="M24 3C22 22 19 25 3 28C19 30 22 34 24 53C27 34 30 30 45 28C30 25 27 22 24 3Z"
        stroke="currentColor"
        strokeWidth="2.4"
      />
    </svg>
  );
}

export function ProjectsDashboard({ onNavigateHome }: { onNavigateHome?: () => void }) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(false);
  const [greeting, setGreeting] = useState(() => getTimeGreeting());

  useEffect(() => {
    setGreeting(getTimeGreeting());
  }, []);

  const handleHomeClick = (e?: React.MouseEvent) => {
    if (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
    }
    if (onNavigateHome) {
      onNavigateHome();
    } else {
      navigate({ to: "/dashboard" });
    }
  };

  return (
    <div className="ff-app ff-tab-pane w-full min-h-screen bg-[#f5f8fc]">
      {/* Soft Ambient Radial Washes matching the image */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background: "radial-gradient(1200px 700px at 75% 35%, rgba(255, 255, 255, 0.95), rgba(238, 243, 250, 0.85) 60%, rgba(228, 236, 246, 0.6) 100%)",
        }}
        aria-hidden="true"
      />

      {/* FocusFlow Top Header with Brand */}
      <header className="ff-header relative z-10">
        <div className="flex items-center gap-4">
          <Link
            to="/dashboard"
            onClick={handleHomeClick}
            className="ff-brand"
            aria-label="FocusFlow dashboard"
          >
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
                <strong>Karthik</strong>
                <span>My FocusFlow space</span>
                <div className="ff-profile-divider" />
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

      {/* Center-Up Dock Navbar matching Dashboard, Tasks, Chat, Projects, 3D World */}
      <nav className="ff-dock relative z-20" aria-label="Main navigation" data-active="3">
        <span className="ff-dock-indicator" />
        <Button
          variant="navigation"
          className="ff-nav-button"
          onClick={handleHomeClick}
        >
          <Home strokeWidth={1.8} />
          <span>Home</span>
        </Button>
        <Button
          variant="navigation"
          className="ff-nav-button"
          onClick={() => navigate({ to: "/tasks" })}
        >
          <CheckSquare strokeWidth={1.8} />
          <span>Tasks</span>
        </Button>
        <Button
          variant="navigation"
          className="ff-nav-button"
          onClick={() => navigate({ to: "/chat" })}
        >
          <MessageSquare strokeWidth={1.8} />
          <span>Chat</span>
        </Button>
        <Button
          variant="navigation"
          className="ff-nav-button is-active"
          aria-current="page"
          onClick={() => navigate({ to: "/projects" })}
        >
          <FolderGit2 strokeWidth={1.8} />
          <span>Projects</span>
        </Button>
        <Button
          variant="navigation"
          className="ff-nav-button"
          onClick={() => navigate({ to: "/world" })}
        >
          <Globe strokeWidth={1.8} />
          <span>3D World</span>
        </Button>
      </nav>

      {/* Main 2-Column Split Layout matching the exact image */}
      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-80px)] max-w-7xl flex-col justify-center px-6 sm:px-10 pt-16 pb-12">
        <main className="grid flex-1 items-center gap-8 lg:grid-cols-[1.1fr_1.35fr]">
          {/* Left Column: Greeting, AI Tip Card, Quick Actions */}
          <section className="space-y-6 animate-in fade-in duration-500">
            <div>
              <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {greeting.upper}
              </p>
              <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold leading-none text-[#0d1829] font-display tracking-tight">
                Hello, Karthik.
              </h1>
              <p className="mt-3 max-w-sm text-sm sm:text-base text-muted-foreground leading-relaxed">
                {greeting.phrase}
              </p>
            </div>

            {/* AI Companion Tip Card */}
            <div className="glass-card flex max-w-[390px] items-center gap-3.5 rounded-2xl p-3.5 shadow-sm">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#0e172a] text-white shadow-md">
                <Sparkles className="h-5 w-5" />
              </div>
              <p className="text-xs sm:text-[13px] font-medium text-[#0e172a] leading-snug">
                “You finished 4 focus sessions yesterday. Let’s aim for 5 today.”
              </p>
            </div>

            {/* Quick action buttons matching image */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => navigate({ to: "/tasks" })}
                className="glass-card inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-[#0e172a] transition hover:-translate-y-0.5 cursor-pointer shadow-sm hover:shadow"
              >
                <Timer className="h-3.5 w-3.5 text-muted-foreground" />
                <span>Start focus</span>
              </button>
              <button
                type="button"
                onClick={() => navigate({ to: "/tasks" })}
                className="glass-card inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-[#0e172a] transition hover:-translate-y-0.5 cursor-pointer shadow-sm hover:shadow"
              >
                <ListTodo className="h-3.5 w-3.5 text-muted-foreground" />
                <span>Tasks</span>
              </button>
              <button
                type="button"
                onClick={() => navigate({ to: "/calendar" })}
                className="glass-card inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-[#0e172a] transition hover:-translate-y-0.5 cursor-pointer shadow-sm hover:shadow"
              >
                <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
                <span>Plan day</span>
              </button>
            </div>
          </section>

          {/* Right Column: 3D Perspective Stacked Showcase */}
          <section className="animate-in fade-in duration-700 w-full flex items-center justify-center">
            <ProjectShowcase />
          </section>
        </main>
      </div>
    </div>
  );
}

export default ProjectsDashboard;
