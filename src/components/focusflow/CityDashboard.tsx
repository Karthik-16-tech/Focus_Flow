import { useState, Suspense } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { FocusFlowLogo } from "@/components/hero/FocusFlowNavbar";
import {
  ArrowLeft,
  X,
  Home,
  CheckSquare,
  CalendarDays,
  MessageSquare,
  Target,
  FolderGit2,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Bldg } from "@/components/CityScene";
import CityScene from "@/components/CityScene";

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

const buildings: Bldg[] = [
  { title: "Projects", sub: "Build. Create. Grow", floors: 3, color: "#3b82f6", icon: "</>", pos: [-3.7, -2.5], size: [2.0, 1.7] },
  { title: "Internships", sub: "Learn. Experience. Advance", floors: 2, color: "#8b5cf6", icon: "💼", pos: [0.6, -4.1], size: [2.2, 1.6] },
  { title: "Posts & Content", sub: "Share. Collect Likes", floors: 1, color: "#f59e0b", icon: "▶", pos: [4.6, -1.9], size: [1.8, 1.7] },
  { title: "Learning", sub: "Skills. Certificates. Growth", floors: 4, color: "#22c55e", icon: "🎓", pos: [-4.2, 2.3], size: [2.2, 1.8] },
  { title: "Community", sub: "Network. Collaborate", floors: 1, color: "#ef4444", icon: "👥", pos: [4.0, 2.7], size: [2.0, 1.7] },
];

export function CityDashboard({ onNavigateHome }: { onNavigateHome?: () => void }) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [wire, setWire] = useState(false);
  const [buildKey, setBuildKey] = useState(0);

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
    <div className="ff-app ff-tab-pane w-full min-h-screen relative overflow-hidden bg-[#f4f5f8] select-none">
      {/* 3D City Viewport */}
      <div className="absolute inset-0 z-0">
        <Suspense fallback={null}>
          <CityScene buildings={buildings} selected={selected} onSelect={setSelected} wire={wire} buildKey={buildKey} />
        </Suspense>
      </div>

      {/* FocusFlow Top Header with Brand */}
      <header className="ff-header relative z-20">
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
      <nav className="ff-dock relative z-30" aria-label="Main navigation" data-active="4">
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
          className="ff-nav-button"
          onClick={() => navigate({ to: "/projects" })}
        >
          <FolderGit2 strokeWidth={1.8} />
          <span>Projects</span>
        </Button>
        <Button
          variant="navigation"
          className="ff-nav-button is-active"
          aria-current="page"
          onClick={() => navigate({ to: "/world" })}
        >
          <Globe strokeWidth={1.8} />
          <span>3D World</span>
        </Button>
      </nav>

      {/* Top View Mode & Replay Controls */}
      <div className="pointer-events-auto absolute right-8 top-20 z-20 flex gap-2">
        <button
          type="button"
          onClick={() => setWire((w) => !w)}
          className={`glass-card rounded-full px-4 py-2 text-xs sm:text-sm font-semibold tracking-wide text-[#0d1829] shadow-sm hover:shadow transition-transform hover:-translate-y-0.5 cursor-pointer ${
            wire ? "ring-2 ring-blue-500 bg-white" : ""
          }`}
        >
          {wire ? "Realistic view" : "Wireframe view"}
        </button>
        <button
          type="button"
          onClick={() => setBuildKey((k) => k + 1)}
          className="glass-card rounded-full px-4 py-2 text-xs sm:text-sm font-semibold tracking-wide text-[#0d1829] shadow-sm hover:shadow transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          Replay build
        </button>
      </div>
    </div>
  );
}

export default CityDashboard;
