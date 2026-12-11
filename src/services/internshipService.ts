import { api } from "./api";
import type { StudentProfile } from "@/types/student";

export interface BackendInternship {
  id: number;
  company_name: string;
  role: string;
  domain: string;
  internship_type: string;
  work_mode: string;
  start_date: string;
  end_date: string;
  application_deadline: string;
  application_url: string;
  application_status: string;
  stipend: string;
  duration: string;
  cover_image: string;
  is_saved_opportunity: boolean;
  created_at: string;
}

export interface CreateInternshipPayload {
  company_name: string;
  role: string;
  domain?: string;
  internship_type?: "Full-time" | "Part-time";
  work_mode?: "Remote" | "Hybrid" | "On-site";
  start_date?: string;
  end_date?: string;
  application_deadline?: string;
  application_url?: string;
  application_status: string;
  stipend?: string;
  duration?: string;
  cover_image?: string;
  is_saved_opportunity?: boolean;
}

export interface InternshipOpportunity {
  id: string;
  company_name: string;
  logo_key: string;
  role: string;
  domain: string;
  location: string;
  internship_type: string;
  work_mode: string;
  stipend: string;
  duration: string;
  application_deadline: string;
  application_url: string;
  eligibility: string;
  required_skills: string[];
  match_score: number;
  match_reason: string;
  is_demo: boolean;
}

export interface InternshipDiscoverResponse {
  is_demo_source: boolean;
  disclaimer: string;
  recommended: InternshipOpportunity[];
  results: InternshipOpportunity[];
}

const FALLBACK_OPPORTUNITIES: Omit<InternshipOpportunity, "match_score" | "match_reason">[] = [
  {
    id: "demo-google-swe",
    company_name: "Google",
    logo_key: "google",
    role: "Software Engineering Intern",
    domain: "Software Development",
    location: "Bengaluru / Remote",
    internship_type: "Full-time",
    work_mode: "Remote",
    stipend: "Paid",
    duration: "3 months",
    application_deadline: "Sample Listing",
    application_url: "https://careers.google.com/students/",
    eligibility: "Undergraduate or Master's students in Computer Science or related technical field.",
    required_skills: ["TypeScript", "Python", "Data Structures", "React"],
    is_demo: true,
  },
  {
    id: "demo-microsoft-pm",
    company_name: "Microsoft",
    logo_key: "microsoft",
    role: "Product Intern",
    domain: "Product Management",
    location: "Hyderabad",
    internship_type: "Full-time",
    work_mode: "Hybrid",
    stipend: "Paid",
    duration: "6 months",
    application_deadline: "Sample Listing",
    application_url: "https://careers.microsoft.com/students/",
    eligibility: "Students passionate about product strategy, user research, and cross-functional execution.",
    required_skills: ["Product Strategy", "Figma", "User Research", "Analytics"],
    is_demo: true,
  },
  {
    id: "demo-stripe-ds",
    company_name: "Stripe",
    logo_key: "stripe",
    role: "Data Science Intern",
    domain: "Data & Analytics",
    location: "Bengaluru",
    internship_type: "Full-time",
    work_mode: "On-site",
    stipend: "Paid",
    duration: "3 months",
    application_deadline: "Sample Listing",
    application_url: "https://stripe.com/jobs/university",
    eligibility: "Students with strong SQL, Python, and statistical modeling foundations.",
    required_skills: ["Python", "SQL", "Pandas", "Machine Learning"],
    is_demo: true,
  },
  {
    id: "demo-figma-ux",
    company_name: "Figma",
    logo_key: "figma",
    role: "UI/UX Design Intern",
    domain: "UI/UX Design",
    location: "Remote",
    internship_type: "Full-time",
    work_mode: "Remote",
    stipend: "Paid",
    duration: "3 months",
    application_deadline: "Sample Listing",
    application_url: "https://www.figma.com/careers/",
    eligibility: "Design students with a portfolio showcasing systems thinking and interactive prototypes.",
    required_skills: ["Figma", "Design Systems", "Prototyping", "UI Design"],
    is_demo: true,
  },
  {
    id: "demo-ai-lab",
    company_name: "Anthropic / AI Lab",
    logo_key: "ai",
    role: "Applied AI Engineering Intern",
    domain: "Artificial Intelligence",
    location: "Remote",
    internship_type: "Full-time",
    work_mode: "Remote",
    stipend: "Paid",
    duration: "6 months",
    application_deadline: "Sample Listing",
    application_url: "https://www.anthropic.com/careers",
    eligibility: "Students experienced with Python, PyTorch, and LLM evaluation workflows.",
    required_skills: ["Python", "PyTorch", "RAG", "FastAPI"],
    is_demo: true,
  },
];

function localDiscover(
  profile: StudentProfile,
  filters: { q?: string; domain?: string; location?: string; work_mode?: string; stipend?: string; duration?: string },
): InternshipDiscoverResponse {
  const goalText = [profile.mainGoal, ...profile.careers].join(" ").toLowerCase();
  const studentSkills = new Set([...profile.haveSkills, ...profile.learnSkills].map((s) => s.toLowerCase()));

  const scored: InternshipOpportunity[] = FALLBACK_OPPORTUNITIES.map((opp) => {
    let score = 62;
    let reason = "Recommended from your onboarding profile";
    if (opp.domain.toLowerCase().split(" ").some((w) => w.length > 2 && goalText.includes(w))) {
      score += 24;
      reason = `Aligns with your ${profile.mainGoal || opp.domain} goal`;
    }
    const matched = opp.required_skills.filter((s) => studentSkills.has(s.toLowerCase()));
    if (matched.length > 0) {
      score += Math.min(14, matched.length * 5);
      reason = `Matches skills: ${matched.slice(0, 2).join(", ")}`;
    }
    return { ...opp, match_score: Math.min(98, score), match_reason: reason };
  }).sort((a, b) => b.match_score - a.match_score);

  const q = (filters.q ?? "").trim().toLowerCase();
  const results = scored.filter((item) => {
    if (q) {
      const hay = [item.role, item.company_name, item.domain, ...item.required_skills].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (filters.domain && filters.domain !== "All" && item.domain !== filters.domain) return false;
    if (filters.location && filters.location !== "All" && !item.location.toLowerCase().includes(filters.location.toLowerCase())) return false;
    if (filters.work_mode && filters.work_mode !== "All" && item.work_mode !== filters.work_mode) return false;
    if (filters.stipend && filters.stipend !== "All" && item.stipend !== filters.stipend) return false;
    if (filters.duration && filters.duration !== "All" && item.duration !== filters.duration) return false;
    return true;
  });

  return {
    is_demo_source: true,
    disclaimer: "Demonstration opportunities matched to your onboarding profile. Verify official deadlines before applying.",
    recommended: scored.slice(0, 3),
    results,
  };
}

export const internshipService = {
  async list(): Promise<BackendInternship[] | null> {
    try {
      const res = await api.get<BackendInternship[]>("/internships");
      return res.data;
    } catch {
      return null;
    }
  },

  async create(payload: CreateInternshipPayload): Promise<BackendInternship | null> {
    const res = await api.post<BackendInternship>("/internships", payload);
    return res.data;
  },

  async updateStatus(id: number, application_status: string): Promise<BackendInternship> {
    const res = await api.patch<BackendInternship>(`/internships/${id}/status`, { application_status });
    return res.data;
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/internships/${id}`);
  },

  async discover(
    profile: StudentProfile,
    filters: { q?: string; domain?: string; location?: string; work_mode?: string; stipend?: string; duration?: string },
  ): Promise<InternshipDiscoverResponse> {
    try {
      const params: Record<string, string> = {};
      if (filters.q) params.q = filters.q;
      if (filters.domain && filters.domain !== "All") params.domain = filters.domain;
      if (filters.location && filters.location !== "All") params.location = filters.location;
      if (filters.work_mode && filters.work_mode !== "All") params.work_mode = filters.work_mode;
      if (filters.stipend && filters.stipend !== "All") params.stipend = filters.stipend;
      if (filters.duration && filters.duration !== "All") params.duration = filters.duration;
      const res = await api.get<InternshipDiscoverResponse>("/internships/discover", { params });
      return res.data;
    } catch {
      return localDiscover(profile, filters);
    }
  },
};
