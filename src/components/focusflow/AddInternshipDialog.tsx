import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import axios from "axios";
import {
  Briefcase,
  Building2,
  Calendar,
  Clock,
  ImagePlus,
  Layers,
  Link2,
  LoaderCircle,
  MapPin,
  Plus,
  Trash2,
  X,
} from "lucide-react";

import { FocusFlowLogo } from "@/components/hero/FocusFlowNavbar";
import { internshipService } from "@/services/internshipService";
import { useStudentStore } from "@/stores/studentStore";

const DOMAIN_OPTIONS = [
  "Software Development",
  "Artificial Intelligence",
  "Data & Analytics",
  "UI/UX Design",
  "Product Management",
  "Cybersecurity",
  "Cloud & DevOps",
  "Research",
];

const STATUS_OPTIONS = [
  "Saved",
  "Preparing",
  "Applied",
  "Interview Scheduled",
  "Selected",
  "Rejected",
  "Ongoing",
  "Completed",
] as const;

interface AddInternshipDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (message: string) => void;
}

export function AddInternshipDialog({ open, onOpenChange, onSuccess }: AddInternshipDialogProps) {
  const profile = useStudentStore((s) => s.profile);
  const updateProfile = useStudentStore((s) => s.updateProfile);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [domain, setDomain] = useState(profile.mainGoal || "Software Development");
  const [internshipType, setInternshipType] = useState<"Full-time" | "Part-time">("Full-time");
  const [workMode, setWorkMode] = useState<"Remote" | "Hybrid" | "On-site">("Remote");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [deadline, setDeadline] = useState("");
  const [applicationUrl, setApplicationUrl] = useState("");
  const [status, setStatus] = useState<string>("Saved");
  const [coverImage, setCoverImage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const isDirty = Boolean(
    companyName.trim() || role.trim() || startDate || endDate || deadline || applicationUrl.trim() || coverImage,
  );

  const resetForm = () => {
    setCompanyName("");
    setRole("");
    setDomain(profile.mainGoal || "Software Development");
    setInternshipType("Full-time");
    setWorkMode("Remote");
    setStartDate("");
    setEndDate("");
    setDeadline("");
    setApplicationUrl("");
    setStatus("Saved");
    setCoverImage("");
    setError("");
  };

  const requestClose = (allowDirtyCheck = true) => {
    if (allowDirtyCheck && isDirty && !window.confirm("Discard unsaved internship details?")) {
      return;
    }
    resetForm();
    onOpenChange(false);
  };

  const handleImagePick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Cover image must be 5 MB or smaller.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCoverImage(reader.result);
        setError("");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !role.trim()) {
      setError("Please enter both Company Name and Internship Role.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      try {
        await internshipService.create({
          company_name: companyName.trim(),
          role: role.trim(),
          domain,
          internship_type: internshipType,
          work_mode: workMode,
          start_date: startDate,
          end_date: endDate,
          application_deadline: deadline,
          application_url: applicationUrl.trim(),
          application_status: status,
          cover_image: coverImage,
        });
      } catch (err) {
        if (axios.isAxiosError(err) && err.response) {
          const detail = (err.response.data as { detail?: string } | undefined)?.detail;
          setError(detail || "Failed to save internship. Please check your inputs.");
          return;
        }
        // Offline / unauthenticated fallback: still keep student profile in sync
      }

      const durationText =
        startDate && endDate ? `${startDate} to ${endDate}` : startDate || `${internshipType} · ${workMode}`;

      updateProfile({
        interned: true,
        internships: [
          ...profile.internships,
          {
            company: companyName.trim(),
            role: role.trim(),
            duration: durationText,
            highlights: `${domain} · ${workMode} · Status: ${status}`,
          },
        ],
      });

      const savedLabel = `${role.trim()} at ${companyName.trim()}`;
      resetForm();
      onOpenChange(false);
      onSuccess?.(`Added ${savedLabel} to your Career Hub.`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) requestClose(true);
        else onOpenChange(true);
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="auth-dialog-overlay" />
        <DialogPrimitive.Content
          className="auth-dialog ff-internship-dialog-add"
          aria-describedby="add-internship-desc"
          onPointerDownOutside={(e) => {
            if (isDirty) {
              e.preventDefault();
              requestClose(true);
            }
          }}
        >
          <button
            type="button"
            className="auth-close-button"
            aria-label="Close Add Internship dialog"
            onClick={() => requestClose(true)}
          >
            <X size={19} aria-hidden="true" />
          </button>

          <div className="auth-dialog-logo">
            <FocusFlowLogo iconClassName="h-[30px] w-auto shrink-0" textClassName="text-[1.45rem]" />
          </div>

          <div className="mt-5 mb-5 flex items-center gap-3.5">
            <div className="grid size-12 shrink-0 place-items-center rounded-2xl border border-white/80 bg-white/60 text-[#1d52d9] shadow-xs">
              <Briefcase size={22} />
            </div>
            <div>
              <DialogPrimitive.Title className="text-2xl font-extrabold tracking-tight text-[#0d1829]">
                Add Internship
              </DialogPrimitive.Title>
              <DialogPrimitive.Description id="add-internship-desc" className="text-sm text-[#4a5d80]">
                Save an internship opportunity and track your application.
              </DialogPrimitive.Description>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <label className="auth-field">
              <Building2 className="auth-field-icon" size={18} aria-hidden="true" />
              <input
                className="auth-input"
                type="text"
                placeholder="Company Name *"
                aria-label="Company Name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
              />
            </label>

            <label className="auth-field">
              <Briefcase className="auth-field-icon" size={18} aria-hidden="true" />
              <input
                className="auth-input"
                type="text"
                placeholder="Internship Role *"
                aria-label="Internship Role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              />
            </label>

            <label className="auth-field">
              <Layers className="auth-field-icon" size={18} aria-hidden="true" />
              <select
                className="ff-glass-select"
                aria-label="Domain / Field"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
              >
                {DOMAIN_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="auth-field">
                <Clock className="auth-field-icon" size={18} aria-hidden="true" />
                <select
                  className="ff-glass-select"
                  aria-label="Internship Type"
                  value={internshipType}
                  onChange={(e) => setInternshipType(e.target.value as "Full-time" | "Part-time")}
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                </select>
              </label>

              <label className="auth-field">
                <MapPin className="auth-field-icon" size={18} aria-hidden="true" />
                <select
                  className="ff-glass-select"
                  aria-label="Work Mode"
                  value={workMode}
                  onChange={(e) => setWorkMode(e.target.value as "Remote" | "Hybrid" | "On-site")}
                >
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">On-site</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="auth-field" title="Start Date (Optional)">
                <Calendar className="auth-field-icon" size={18} aria-hidden="true" />
                <input
                  className="auth-input text-sm"
                  type="date"
                  aria-label="Start Date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </label>

              <label className="auth-field" title="End Date (Optional)">
                <Calendar className="auth-field-icon" size={18} aria-hidden="true" />
                <input
                  className="auth-input text-sm"
                  type="date"
                  aria-label="End Date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="auth-field" title="Application Deadline (Optional)">
                <Calendar className="auth-field-icon" size={18} aria-hidden="true" />
                <input
                  className="auth-input text-sm"
                  type="date"
                  aria-label="Application Deadline"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                />
              </label>

              <label className="auth-field">
                <Link2 className="auth-field-icon" size={18} aria-hidden="true" />
                <input
                  className="auth-input"
                  type="url"
                  placeholder="Application URL (Optional)"
                  aria-label="Application URL"
                  value={applicationUrl}
                  onChange={(e) => setApplicationUrl(e.target.value)}
                />
              </label>
            </div>

            <label className="auth-field">
              <Briefcase className="auth-field-icon" size={18} aria-hidden="true" />
              <select
                className="ff-glass-select"
                aria-label="Application Status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    Status: {opt}
                  </option>
                ))}
              </select>
            </label>

            <div>
              <p className="mb-1.5 text-xs font-semibold text-[#0d1829]">Internship Cover Image (Optional)</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleImagePick}
              />
              {coverImage ? (
                <div className="relative overflow-hidden rounded-2xl border border-white/80 bg-white/45 p-2">
                  <img
                    src={coverImage}
                    alt="Internship cover preview"
                    className="h-28 w-full rounded-xl object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setCoverImage("")}
                    className="absolute top-3.5 right-3.5 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-red-600 shadow-xs hover:bg-white cursor-pointer"
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-[#6b86b8]/45 bg-white/30 py-4 text-center transition hover:bg-white/45 cursor-pointer"
                >
                  <ImagePlus size={20} className="text-[#263f73]" />
                  <span className="text-xs font-semibold text-[#0d1829]">Click to upload an image</span>
                  <span className="text-[11px] text-[#5c7198]">PNG, JPG or WebP (Max 5 MB)</span>
                </button>
              )}
            </div>

            {error && (
              <p className="auth-message auth-message-error" role="alert">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                className="ff-glass-pill-btn"
                onClick={() => requestClose(true)}
                disabled={busy}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="auth-submit-button !mt-0 !h-[46px] !px-7 !text-sm"
                disabled={busy}
              >
                {busy ? (
                  <LoaderCircle className="auth-loader" size={18} aria-hidden="true" />
                ) : (
                  <>
                    <Plus size={17} aria-hidden="true" />
                    <span>Add Internship</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
