export type BuildingId = "tower" | "learning" | "internships" | "posts" | "community";

export type FloorKind =
  | "reception"
  | "library"
  | "gallery"
  | "expo"
  | "analytics"
  | "office"
  | "interview"
  | "studio"
  | "editing"
  | "lounge"
  | "conference";

export interface FloorDef {
  short: string;
  name: string;
  blurb: string;
  kind: FloorKind;
}

export interface BuildingDef {
  id: Exclude<BuildingId, "tower">;
  name: string;
  tagline: string;
  accent: string;
  floorsDone: number;
  position: [number, number, number];
  half: [number, number];
  corner: number;
  roof: { lift: number; curl: number; wave: number };
  floors: FloorDef[];
}

export const FLOOR_H = 5.2;
export const PLAZA_FOCUS: [number, number, number] = [0, 0, 40];

export const TOWER = {
  id: "tower" as const,
  name: "FocusFlow Tower",
  height: 52,
  radius: 11.8,
  floorH: 5.4,
  position: [0, 0, -24] as [number, number, number],
  floors: [
    { short: "F1", name: "Atrium & Reception", blurb: "Welcome concourse and campus directory.", kind: "reception" },
    { short: "F2", name: "Live Analytics", blurb: "Real-time study streaks, goals and milestones.", kind: "analytics" },
    { short: "F3", name: "Focus Lounge", blurb: "Quiet deep-work pods and study rooms.", kind: "lounge" },
    { short: "F4", name: "Strategy Hall", blurb: "Planning tables and mentor sessions.", kind: "conference" },
    { short: "F5", name: "Summit Deck", blurb: "Panoramic campus overlook and showcase.", kind: "gallery" },
  ] satisfies FloorDef[],
};

export const BUILDINGS: BuildingDef[] = [
  {
    id: "learning",
    name: "Learning",
    tagline: "Courses, library & achievements",
    accent: "#3b82f6",
    floorsDone: 5,
    position: [-46, 0, 34],
    half: [14, 11],
    corner: 3.4,
    roof: { lift: 3.2, curl: 1.1, wave: 0.7 },
    floors: [
      { short: "F1", name: "Reception & Student Hub", blurb: "Check-in, study kiosks and lounge.", kind: "reception" },
      { short: "F2", name: "Learning Workspaces", blurb: "Quiet desks, bookshelves and focus tables.", kind: "library" },
      { short: "F3", name: "Achievements & Awards", blurb: "Trophy cabinets and milestone walls.", kind: "gallery" },
      { short: "F4", name: "Projects & Skills", blurb: "Interactive skill maps and project stands.", kind: "expo" },
      { short: "F5", name: "Projects & Leadership", blurb: "Analytics wall and team collaboration.", kind: "analytics" },
    ],
  },
  {
    id: "internships",
    name: "Internships",
    tagline: "Roles, interviews & career prep",
    accent: "#0ea5e9",
    floorsDone: 5,
    position: [-48, 0, -24],
    half: [13, 10.5],
    corner: 3.2,
    roof: { lift: 2.8, curl: -1.0, wave: 0.6 },
    floors: [
      { short: "F1", name: "Career Reception", blurb: "Explore partner companies and openings.", kind: "reception" },
      { short: "F2", name: "Application Studio", blurb: "Track applications and resumes.", kind: "office" },
      { short: "F3", name: "Mock Interviews", blurb: "Quiet interview pods and prep rooms.", kind: "interview" },
      { short: "F4", name: "Skill Benchmarks", blurb: "Measure readiness across technical tracks.", kind: "analytics" },
      { short: "F5", name: "Employer Showcase", blurb: "Partner boards and recruiting events.", kind: "conference" },
    ],
  },
  {
    id: "posts",
    name: "Posts & Content",
    tagline: "Creator studio & portfolio",
    accent: "#6366f1",
    floorsDone: 5,
    position: [48, 0, -24],
    half: [13, 10.5],
    corner: 3.2,
    roof: { lift: 3.0, curl: 1.0, wave: 0.65 },
    floors: [
      { short: "F1", name: "Creator Lobby", blurb: "Publish notes, threads and demos.", kind: "reception" },
      { short: "F2", name: "Production Studio", blurb: "Cameras, softboxes and recording sets.", kind: "studio" },
      { short: "F3", name: "Editing Suites", blurb: "Dual-monitor stations for media craft.", kind: "editing" },
      { short: "F4", name: "Content Gallery", blurb: "Curated student showcases and awards.", kind: "expo" },
      { short: "F5", name: "Audience Analytics", blurb: "Reach, engagement and growth insights.", kind: "analytics" },
    ],
  },
  {
    id: "community",
    name: "Community",
    tagline: "Peers, study rooms & events",
    accent: "#2563eb",
    floorsDone: 5,
    position: [46, 0, 34],
    half: [14, 11],
    corner: 3.4,
    roof: { lift: 3.1, curl: -1.1, wave: 0.7 },
    floors: [
      { short: "F1", name: "Community Commons", blurb: "Meet peers and join live study groups.", kind: "reception" },
      { short: "F2", name: "Study Lounges", blurb: "Relaxed seating and group tables.", kind: "lounge" },
      { short: "F3", name: "Town Hall", blurb: "Hackathon pitches and speaker sessions.", kind: "conference" },
      { short: "F4", name: "Club Showcases", blurb: "Discover student teams and societies.", kind: "expo" },
      { short: "F5", name: "Mentor Commons", blurb: "Connect with alumni and peer mentors.", kind: "library" },
    ],
  },
];

export const ALL_IDS: BuildingId[] = ["tower", "learning", "internships", "posts", "community"];

export function getName(id: BuildingId): string {
  if (id === "tower") return TOWER.name;
  return BUILDINGS.find((b) => b.id === id)?.name ?? id;
}

export function getFloors(id: BuildingId): FloorDef[] {
  if (id === "tower") return TOWER.floors;
  return BUILDINGS.find((b) => b.id === id)?.floors ?? [];
}

export const HOTSPOTS: Record<string, { label: string; title: string; empty: string }> = {
  desk: { label: "Reception", title: "Campus Reception Desk", empty: "Ask for directions or jump straight into any FocusFlow workspace." },
  kiosk: { label: "Directory", title: "Interactive Wayfinding Kiosk", empty: "Browse active courses, deadlines, and campus events." },
  computer: { label: "Workstation", title: "Study Terminal", empty: "Open your FocusFlow notes, flashcards, and daily schedule." },
  bookshelf: { label: "Library", title: "Curated Resource Shelf", empty: "Saved PDFs, lecture summaries, and reading lists." },
  studydesk: { label: "Group Table", title: "Collaborative Study Table", empty: "Start a quiet Pomodoro session with peers." },
  trophy: { label: "Awards", title: "Achievement Showcase", empty: "Milestones, streaks, and hackathon honors earned this semester." },
  certificate: { label: "Credentials", title: "Verified Certificates", empty: "Completed tracks and skill endorsements." },
  stand: { label: "Project Stand", title: "Student Project Pod", empty: "Inspect featured builds, demos, and code repositories." },
  skills: { label: "Skill Map", title: "Competency Graph", empty: "Visual breakdown of skills built across courses and projects." },
  leaderboard: { label: "Metrics", title: "Weekly Progress Board", empty: "Track study hours, focus consistency, and goal completion." },
  charts: { label: "Analytics", title: "Performance Insights", empty: "Subject-by-subject momentum over time." },
  office: { label: "Career Pod", title: "Internship & Prep Suite", empty: "Review upcoming interviews and saved role applications." },
  camera: { label: "Studio Set", title: "Creator Recording Stage", empty: "Record project walkthroughs and study reels." },
  editdesk: { label: "Editing Suite", title: "Post-Production Desk", empty: "Polish media, thumbnails, and portfolio posts." },
  sofa: { label: "Lounge", title: "Peer Study Lounge", empty: "Unwind or brainstorm with study partners." },
  table: { label: "Hall", title: "Collaboration Table", empty: "Team planning and sprint review space." },
};
