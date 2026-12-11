import { useEffect, useMemo, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Calendar,
  Coins,
  ExternalLink,
  Layers,
  MapPin,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";

import { FocusFlowLogo } from "@/components/hero/FocusFlowNavbar";
import {
  internshipService,
  type InternshipDiscoverResponse,
  type InternshipOpportunity,
} from "@/services/internshipService";
import { useStudentStore } from "@/stores/studentStore";

interface FindInternshipsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenManualAdd: () => void;
  onSaved?: (message: string) => void;
}

function CompanyMark({ logoKey, name }: { logoKey: string; name: string }) {
  const palette: Record<string, string> = {
    google: "bg-white text-blue-600 border-blue-100",
    microsoft: "bg-white text-sky-600 border-sky-100",
    stripe: "bg-[#635bff] text-white border-indigo-300/40",
    figma: "bg-[#1e1e1e] text-white border-slate-700/30",
    ai: "bg-gradient-to-br from-blue-600 to-indigo-700 text-white border-blue-300/40",
  };
  return (
    <div
      className={`grid size-11 shrink-0 place-items-center rounded-2xl border font-extrabold text-base shadow-xs ${
        palette[logoKey] ?? "bg-white text-[#0d1829] border-white/80"
      }`}
    >
      {name.slice(0, 1).toUpperCase()}
    </div>
  );
}

export function FindInternshipsDialog({
  open,
  onOpenChange,
  onOpenManualAdd,
  onSaved,
}: FindInternshipsDialogProps) {
  const profile = useStudentStore((s) => s.profile);
  const updateProfile = useStudentStore((s) => s.updateProfile);

  const [query, setQuery] = useState("");
  const [domain, setDomain] = useState("All");
  const [location, setLocation] = useState("All");
  const [workMode, setWorkMode] = useState("All");
  const [stipend, setStipend] = useState("All");
  const [duration, setDuration] = useState("All");

  const [data, setData] = useState<InternshipDiscoverResponse | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [selectedOpp, setSelectedOpp] = useState<InternshipOpportunity | null>(null);
  const [aiAnalysisId, setAiAnalysisId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void internshipService
      .discover(profile, {
        q: query,
        domain,
        location,
        work_mode: workMode,
        stipend,
        duration,
      })
      .then((res) => {
        if (!cancelled) setData(res);
      });
    return () => {
      cancelled = true;
    };
  }, [open, profile, query, domain, location, workMode, stipend, duration]);

  const studentSkillsLower = useMemo(
    () => new Set(profile.haveSkills.map((s) => s.toLowerCase())),
    [profile.haveSkills],
  );

  const handleSave = async (opp: InternshipOpportunity) => {
    if (savedIds.includes(opp.id)) return;
    setSavedIds((prev) => [...prev, opp.id]);

    try {
      await internshipService.create({
        company_name: opp.company_name,
        role: opp.role,
        domain: opp.domain,
        internship_type: opp.internship_type as "Full-time" | "Part-time",
        work_mode: opp.work_mode as "Remote" | "Hybrid" | "On-site",
        application_deadline: opp.application_deadline,
        application_url: opp.application_url,
        application_status: "Saved",
        stipend: opp.stipend,
        duration: opp.duration,
        is_saved_opportunity: true,
      });
    } catch {
      // Offline prototype fallback
    }

    updateProfile({
      interned: true,
      internships: [
        ...profile.internships,
        {
          company: opp.company_name,
          role: opp.role,
          duration: opp.duration,
          highlights: `${opp.domain} · ${opp.work_mode} · Status: Saved`,
        },
      ],
    });
    onSaved?.(`Saved ${opp.role} at ${opp.company_name}.`);
  };

  const displayedList = data?.results ?? [];

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="auth-dialog-overlay" />
        <DialogPrimitive.Content
          className="auth-dialog ff-internship-dialog-find"
          aria-describedby="find-internships-desc"
        >
          <DialogPrimitive.Close asChild>
            <button
              type="button"
              className="auth-close-button"
              aria-label="Close Find Internships dialog"
            >
              <X size={19} aria-hidden="true" />
            </button>
          </DialogPrimitive.Close>

          <div className="auth-dialog-logo">
            <FocusFlowLogo iconClassName="h-[30px] w-auto shrink-0" textClassName="text-[1.45rem]" />
          </div>

          <div className="mt-4 text-center">
            <DialogPrimitive.Title className="text-3xl font-extrabold tracking-tight text-[#0d1829]">
              Find Internships
            </DialogPrimitive.Title>
            <DialogPrimitive.Description id="find-internships-desc" className="mt-1 text-sm text-[#4a5d80]">
              Discover opportunities that match your skills and career goals.
            </DialogPrimitive.Description>
          </div>

          {/* Pill Search Bar */}
          <label className="auth-field mt-5">
            <Search className="auth-field-icon" size={18} aria-hidden="true" />
            <input
              className="auth-input"
              type="search"
              placeholder="Search roles, companies or skills"
              aria-label="Search roles, companies or skills"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>

          {/* Filter Pills */}
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            <label className="auth-field !h-10 !gap-2 !px-3.5">
              <Layers className="auth-field-icon" size={14} aria-hidden="true" />
              <select className="ff-glass-select !text-xs" aria-label="Domain filter" value={domain} onChange={(e) => setDomain(e.target.value)}>
                <option value="All">Domain</option>
                <option value="Software Development">Software Dev</option>
                <option value="Product Management">Product</option>
                <option value="Data & Analytics">Data & Analytics</option>
                <option value="UI/UX Design">UI/UX Design</option>
                <option value="Artificial Intelligence">Artificial Intelligence</option>
              </select>
            </label>

            <label className="auth-field !h-10 !gap-2 !px-3.5">
              <MapPin className="auth-field-icon" size={14} aria-hidden="true" />
              <select className="ff-glass-select !text-xs" aria-label="Location filter" value={location} onChange={(e) => setLocation(e.target.value)}>
                <option value="All">Location</option>
                <option value="Remote">Remote</option>
                <option value="Bengaluru">Bengaluru</option>
                <option value="Hyderabad">Hyderabad</option>
              </select>
            </label>

            <label className="auth-field !h-10 !gap-2 !px-3.5">
              <MapPin className="auth-field-icon" size={14} aria-hidden="true" />
              <select className="ff-glass-select !text-xs" aria-label="Work Mode filter" value={workMode} onChange={(e) => setWorkMode(e.target.value)}>
                <option value="All">Work Mode</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </label>

            <label className="auth-field !h-10 !gap-2 !px-3.5">
              <Coins className="auth-field-icon" size={14} aria-hidden="true" />
              <select className="ff-glass-select !text-xs" aria-label="Stipend filter" value={stipend} onChange={(e) => setStipend(e.target.value)}>
                <option value="All">Stipend</option>
                <option value="Paid">Paid</option>
              </select>
            </label>

            <label className="auth-field !h-10 !gap-2 !px-3.5">
              <Calendar className="auth-field-icon" size={14} aria-hidden="true" />
              <select className="ff-glass-select !text-xs" aria-label="Duration filter" value={duration} onChange={(e) => setDuration(e.target.value)}>
                <option value="All">Duration</option>
                <option value="3 months">3 months</option>
                <option value="6 months">6 months</option>
              </select>
            </label>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[#0d1829]">Recommended for you</h3>
            <span className="rounded-full border border-white/80 bg-white/55 px-3 py-1 text-[11px] font-semibold text-[#4a5d80]">
              Demo Opportunity Feed · Verify official links
            </span>
          </div>

          {/* Results List */}
          <div className="mt-3 space-y-3">
            {displayedList.length === 0 ? (
              <div className="ff-internship-result-card p-6 text-center text-sm text-[#4a5d80]">
                No matching opportunities found. Try adjusting your search or filters, or add an internship manually below.
              </div>
            ) : (
              displayedList.map((opp) => {
                const isSaved = savedIds.includes(opp.id);
                const isExpanded = selectedOpp?.id === opp.id;
                const missingSkills = opp.required_skills.filter((s) => !studentSkillsLower.has(s.toLowerCase()));
                return (
                  <div key={opp.id} className="ff-internship-result-card p-4 transition">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3.5">
                        <CompanyMark logoKey={opp.logo_key} name={opp.company_name} />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-base font-bold text-[#0d1829]">{opp.role}</h4>
                            <span className="rounded-full bg-blue-500/12 px-2 py-0.5 text-[11px] font-semibold text-[#1d52d9]">
                              {opp.match_score}% match
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-[#263f73]">{opp.company_name}</p>
                          <p className="text-xs text-[#5c7198]">{opp.domain} · {opp.match_reason}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-blue-200/80 bg-blue-50/75 px-3 py-1 text-xs font-semibold text-blue-700">
                          {opp.work_mode}
                        </span>
                        <span className="rounded-full border border-emerald-200/80 bg-emerald-50/75 px-3 py-1 text-xs font-semibold text-emerald-700">
                          {opp.stipend}
                        </span>
                        <span className="rounded-full border border-slate-200/80 bg-white/75 px-3 py-1 text-xs font-semibold text-slate-700">
                          {opp.duration}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 sm:flex-col sm:items-stretch">
                        <button
                          type="button"
                          onClick={() => setSelectedOpp(isExpanded ? null : opp)}
                          className="auth-submit-button !mt-0 !h-9 !px-4 !text-xs"
                        >
                          <span>{isExpanded ? "Hide" : "View"}</span>
                          <ArrowRight size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleSave(opp)}
                          className="ff-glass-pill-btn !h-9 !px-4 !text-xs"
                        >
                          {isSaved ? <BookmarkCheck size={14} className="text-blue-600" /> : <Bookmark size={14} />}
                          <span>{isSaved ? "Saved" : "Save"}</span>
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-3.5 border-t border-white/75 pt-3.5 text-xs text-[#263f73] space-y-2.5">
                        <p>
                          <strong>Eligibility:</strong> {opp.eligibility}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <strong>Required Skills:</strong>
                          {opp.required_skills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full border border-white/85 bg-white/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#0d1829]"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <a
                            href={opp.application_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#0d1829] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                          >
                            <span>Official Application Link</span>
                            <ExternalLink size={12} />
                          </a>
                          <button
                            type="button"
                            onClick={() => setAiAnalysisId(aiAnalysisId === opp.id ? null : opp.id)}
                            className="ff-glass-pill-btn !h-8 !px-3.5 !text-xs"
                          >
                            <Sparkles size={13} className="text-blue-600" />
                            <span>Analyze with AI</span>
                          </button>
                        </div>
                        {aiAnalysisId === opp.id && (
                          <div className="rounded-2xl border border-blue-200/80 bg-white/70 p-3 text-xs text-[#0d1829]">
                            <p className="font-bold text-[#1d52d9]">AI Suitability Breakdown</p>
                            <p className="mt-1">
                              Match score: <strong>{opp.match_score}%</strong> ({opp.match_reason}).{" "}
                              {missingSkills.length > 0
                                ? `Suggested skills to sharpen: ${missingSkills.join(", ")}.`
                                : "You already cover the listed core skills in your profile!"}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Bottom Manual Add Trigger */}
          <div className="mt-6 flex flex-col items-center gap-1.5 text-center">
            <button
              type="button"
              className="ff-glass-pill-btn"
              onClick={() => {
                onOpenChange(false);
                onOpenManualAdd();
              }}
            >
              <Plus size={16} />
              <span>Add Internship Manually</span>
            </button>
            <p className="text-xs text-[#4a5d80]">Already have an internship? Track it here.</p>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
