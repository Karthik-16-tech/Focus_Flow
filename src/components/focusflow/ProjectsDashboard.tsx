import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { FocusFlowLogo } from "@/components/hero/FocusFlowNavbar";
import {
  Sparkles,
  Plus,
  Search,
  ArrowLeft,
  X,
  Home,
  CheckSquare,
  MessageSquare,
  FolderGit2,
  Globe,
  Briefcase,
  Award,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProjectShowcase } from "@/components/ProjectShowcase";
import { getTimeGreeting } from "./FocusFlow";
import { useStudentStore } from "@/stores/studentStore";
import { generatePersonalization } from "@/utils/personalizationEngine";
import { AddInternshipDialog } from "./AddInternshipDialog";
import { FindInternshipsDialog } from "./FindInternshipsDialog";
import * as DialogPrimitive from "@radix-ui/react-dialog";

type CareerTab = "projects" | "internships" | "certifications";

export function ProjectsDashboard({ onNavigateHome }: { onNavigateHome?: () => void }) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(false);
  const [greeting, setGreeting] = useState(() => getTimeGreeting());
  const [careerTab, setCareerTab] = useState<CareerTab>("internships");

  const studentProfile = useStudentStore((s) => s.profile);
  const updateProfile = useStudentStore((s) => s.updateProfile);
  const personalization = useMemo(() => generatePersonalization(studentProfile), [studentProfile]);

  const [addInternshipOpen, setAddInternshipOpen] = useState(false);
  const [findInternshipsOpen, setFindInternshipsOpen] = useState(false);
  const [addProjectOpen, setAddProjectOpen] = useState(false);
  const [addCertOpen, setAddCertOpen] = useState(false);

  const [projectName, setProjectName] = useState("");
  const [projectDesc, setProjectDesc] = useState("");
  const [projectTech, setProjectTech] = useState("");
  const [certName, setCertName] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setGreeting(getTimeGreeting());
  }, []);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(id);
  }, [notice]);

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

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim()) return;
    updateProfile({
      projects: [
        ...studentProfile.projects,
        {
          name: projectName.trim(),
          desc: projectDesc.trim() || "Added from Career Hub",
          tech: projectTech
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          link: "",
          selected: true,
        },
      ],
    });
    setNotice(`Added project "${projectName.trim()}" to Career Hub.`);
    setProjectName("");
    setProjectDesc("");
    setProjectTech("");
    setAddProjectOpen(false);
  };

  const handleAddCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certName.trim()) return;
    updateProfile({
      achievements: [...studentProfile.achievements, certName.trim()],
    });
    setNotice(`Added certification "${certName.trim()}" to Career Hub.`);
    setCertName("");
    setAddCertOpen(false);
  };

  return (
    <div className="ff-app ff-tab-pane w-full min-h-screen bg-[#f5f8fc]">
      {/* Soft Ambient Radial Washes matching the image */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(1200px 700px at 75% 35%, rgba(255, 255, 255, 0.95), rgba(238, 243, 250, 0.85) 60%, rgba(228, 236, 246, 0.6) 100%)",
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
          <Link to="/" className="ff-back-link" title="Return to Landing Page">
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
                <strong>{personalization.greetingName}</strong>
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

      {/* Center-Up Dock Navbar matching Dashboard, Tasks, Chat, Career Hub, 3D World */}
      <nav className="ff-dock relative z-20" aria-label="Main navigation" data-active="3">
        <span className="ff-dock-indicator" />
        <Button variant="navigation" className="ff-nav-button" onClick={handleHomeClick}>
          <Home strokeWidth={1.8} />
          <span>Home</span>
        </Button>
        <Button variant="navigation" className="ff-nav-button" onClick={() => navigate({ to: "/tasks" })}>
          <CheckSquare strokeWidth={1.8} />
          <span>Tasks</span>
        </Button>
        <Button variant="navigation" className="ff-nav-button" onClick={() => navigate({ to: "/chat" })}>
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
          <span>Career Hub</span>
        </Button>
        <Button variant="navigation" className="ff-nav-button" onClick={() => navigate({ to: "/world" })}>
          <Globe strokeWidth={1.8} />
          <span>3D World</span>
        </Button>
      </nav>

      {/* Main 2-Column Split Layout */}
      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-80px)] max-w-7xl flex-col justify-center px-6 sm:px-10 pt-16 pb-12">
        <main className="grid flex-1 items-center gap-8 lg:grid-cols-[1.1fr_1.35fr]">
          {/* Left Column: Tasks-Style Pill Tabs (Projects, Internships, Certifications), Greeting, AI Tip Card, Actions */}
          <section className="space-y-6 animate-in fade-in duration-500">
            {/* Same Pill Tab Bar Design as Tasks Page */}
            <div className="tasks-container-tabs-pill w-fit" role="tablist" aria-label="Career Hub sections">
              <button
                type="button"
                role="tab"
                aria-selected={careerTab === "projects"}
                className={`tasks-container-tab-btn ${careerTab === "projects" ? "active" : ""}`}
                onClick={() => setCareerTab("projects")}
              >
                <FolderGit2 size={13.5} />
                <span>Projects</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={careerTab === "internships"}
                className={`tasks-container-tab-btn ${careerTab === "internships" ? "active" : ""}`}
                onClick={() => setCareerTab("internships")}
              >
                <Briefcase size={13.5} />
                <span>Internships</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={careerTab === "certifications"}
                className={`tasks-container-tab-btn ${careerTab === "certifications" ? "active" : ""}`}
                onClick={() => setCareerTab("certifications")}
              >
                <Award size={13.5} />
                <span>Certifications</span>
              </button>
            </div>

            <div>
              <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {greeting.upper}
              </p>
              <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold leading-none text-[#0d1829] font-display tracking-tight">
                Hello, {personalization.greetingName}.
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

            {/* Tab-specific Career Hub actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {careerTab === "projects" && (
                <button
                  type="button"
                  onClick={() => setAddProjectOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#3b82f6] to-[#2563eb] px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-500/25 transition hover:-translate-y-0.5 hover:shadow-lg cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Project</span>
                </button>
              )}

              {careerTab === "internships" && (
                <>
                  <button
                    type="button"
                    onClick={() => setAddInternshipOpen(true)}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#3b82f6] to-[#2563eb] px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-500/25 transition hover:-translate-y-0.5 hover:shadow-lg cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Internship</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFindInternshipsOpen(true)}
                    className="glass-card inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-[#0e172a] transition hover:-translate-y-0.5 cursor-pointer shadow-sm hover:shadow"
                  >
                    <Search className="h-3.5 w-3.5 text-slate-600" />
                    <span>Find Internships</span>
                  </button>
                </>
              )}

              {careerTab === "certifications" && (
                <button
                  type="button"
                  onClick={() => setAddCertOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#3b82f6] to-[#2563eb] px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-500/25 transition hover:-translate-y-0.5 hover:shadow-lg cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Certification</span>
                </button>
              )}
            </div>

            {notice && (
              <div
                role="status"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-white/85 px-4 py-2 text-xs font-semibold text-emerald-700 shadow-xs backdrop-blur-md"
              >
                <CheckCircle2 className="size-3.5" />
                <span>{notice}</span>
              </div>
            )}
          </section>

          {/* Right Column: 3D Perspective Stacked Showcase */}
          <section className="animate-in fade-in duration-700 w-full flex items-center justify-center">
            <ProjectShowcase />
          </section>
        </main>
      </div>

      {/* Glassmorphism Add Internship & Find Internships Dialogs */}
      <AddInternshipDialog
        open={addInternshipOpen}
        onOpenChange={setAddInternshipOpen}
        onSuccess={(msg) => setNotice(msg)}
      />

      <FindInternshipsDialog
        open={findInternshipsOpen}
        onOpenChange={setFindInternshipsOpen}
        onOpenManualAdd={() => setAddInternshipOpen(true)}
        onSaved={(msg) => setNotice(msg)}
      />

      {/* Glassmorphism Add Project Dialog */}
      <DialogPrimitive.Root open={addProjectOpen} onOpenChange={setAddProjectOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="auth-dialog-overlay" />
          <DialogPrimitive.Content className="auth-dialog ff-internship-dialog-add">
            <DialogPrimitive.Close asChild>
              <button type="button" className="auth-close-button" aria-label="Close Add Project dialog">
                <X size={19} aria-hidden="true" />
              </button>
            </DialogPrimitive.Close>
            <div className="auth-dialog-logo">
              <FocusFlowLogo iconClassName="h-[30px] w-auto shrink-0" textClassName="text-[1.45rem]" />
            </div>
            <div className="mt-5 mb-4">
              <DialogPrimitive.Title className="text-2xl font-extrabold text-[#0d1829]">
                Add Project
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="text-sm text-[#4a5d80]">
                Add a portfolio project to showcase in your Career Hub.
              </DialogPrimitive.Description>
            </div>
            <form onSubmit={handleAddProject} className="space-y-3.5">
              <label className="auth-field">
                <FolderGit2 className="auth-field-icon" size={18} />
                <input
                  className="auth-input"
                  required
                  placeholder="Project Name *"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                />
              </label>
              <label className="auth-field">
                <Sparkles className="auth-field-icon" size={18} />
                <input
                  className="auth-input"
                  placeholder="Short Description"
                  value={projectDesc}
                  onChange={(e) => setProjectDesc(e.target.value)}
                />
              </label>
              <label className="auth-field">
                <Briefcase className="auth-field-icon" size={18} />
                <input
                  className="auth-input"
                  placeholder="Tech Stack (comma separated)"
                  value={projectTech}
                  onChange={(e) => setProjectTech(e.target.value)}
                />
              </label>
              <div className="flex justify-center gap-3 pt-2">
                <button type="button" className="ff-glass-pill-btn" onClick={() => setAddProjectOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="auth-submit-button !mt-0 !h-[46px] !px-7 !text-sm">
                  <Plus size={17} />
                  <span>Add Project</span>
                </button>
              </div>
            </form>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      {/* Glassmorphism Add Certification Dialog */}
      <DialogPrimitive.Root open={addCertOpen} onOpenChange={setAddCertOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="auth-dialog-overlay" />
          <DialogPrimitive.Content className="auth-dialog ff-internship-dialog-add">
            <DialogPrimitive.Close asChild>
              <button type="button" className="auth-close-button" aria-label="Close Add Certification dialog">
                <X size={19} aria-hidden="true" />
              </button>
            </DialogPrimitive.Close>
            <div className="auth-dialog-logo">
              <FocusFlowLogo iconClassName="h-[30px] w-auto shrink-0" textClassName="text-[1.45rem]" />
            </div>
            <div className="mt-5 mb-4">
              <DialogPrimitive.Title className="text-2xl font-extrabold text-[#0d1829]">
                Add Certification
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="text-sm text-[#4a5d80]">
                Record a verified certificate or credential in your profile.
              </DialogPrimitive.Description>
            </div>
            <form onSubmit={handleAddCert} className="space-y-3.5">
              <label className="auth-field">
                <Award className="auth-field-icon" size={18} />
                <input
                  className="auth-input"
                  required
                  placeholder="Certification Title & Issuer *"
                  value={certName}
                  onChange={(e) => setCertName(e.target.value)}
                />
              </label>
              <div className="flex justify-center gap-3 pt-2">
                <button type="button" className="ff-glass-pill-btn" onClick={() => setAddCertOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="auth-submit-button !mt-0 !h-[46px] !px-7 !text-sm">
                  <Plus size={17} />
                  <span>Add Certification</span>
                </button>
              </div>
            </form>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  );
}

export default ProjectsDashboard;
