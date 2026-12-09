/**
 * FocusFlow JARVIS-Style Voice AI Assistant Engine
 * 
 * Provides:
 * - Natural Language Intent Parsing & Function Calling
 * - Voice-controlled Navigation (Tabs 0-9)
 * - Voice-controlled Profile Editing & Inspection
 * - Voice-controlled Task Management & Goal Queries
 * - Real-time Conversational Speech (TTS & STT)
 * - Cloud AI with Baseten and Gemini support + resilient local conversational fallback
 */

export interface ProfileData {
  name: string;
  role: string;
  bio: string;
  college: string;
  year: string;
  studentId: string;
  cgpa: string;
  mainGoal: string;
  goalProgress: number;
  skills: string[];
  deepFocusTime: string;
  completedTasks: number;
  completedProjects: number;
  totalProjects: number;
  winsCount: number;
}

export const defaultProfileData: ProfileData = {
  name: "Karthik P",
  role: "PRO STUDENT",
  bio: "UI/UX Designer and AI Developer crafting next-generation human interfaces.",
  college: "Massachusetts Institute of Technology (MIT)",
  year: "Computer Science & AI • Year 3",
  studentId: "FF-2026-9812",
  cgpa: "9.4",
  mainGoal: "UI/UX Design",
  goalProgress: 65,
  skills: ["React", "TypeScript", "Tailwind CSS", "UI/UX Design", "Three.js", "AI Models", "Python"],
  deepFocusTime: "142 hrs",
  completedTasks: 86,
  completedProjects: 3,
  totalProjects: 10,
  winsCount: 2,
};

export interface VoiceActionResult {
  speechResponse: string;
  actionExecuted?: string;
  navigateTab?: number;
  openProjectCard?: boolean;
  projectCardSlide?: number;
  updatedProfile?: Partial<ProfileData>;
  createdTask?: { title: string; due?: string };
  completedTaskId?: number | string;
  completedTaskTitle?: string;
}

export interface VoiceContextState {
  currentTab: number;
  profile: ProfileData;
  tasks: Array<{ id: number | string; title: string; done?: boolean; completed?: boolean; due_label?: string; time?: string }>;
  events?: Array<{ title: string; starts_at: string }>;
}

const BACKEND_HTTP_URL =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_VOICE_BACKEND_HTTP_URL) ||
  "http://localhost:8000";
const GEMINI_API_KEY = (typeof import.meta !== "undefined" && import.meta.env?.VITE_GEMINI_API_KEY) || "";

/**
 * Intelligent Intent Parser & Action Executor for FocusFlow
 */
export async function processVoiceCommand(
  rawInput: string,
  context: VoiceContextState
): Promise<VoiceActionResult> {
  const input = rawInput.trim();
  const lower = input.toLowerCase();

  const { profile, tasks, currentTab } = context;

  // =========================================================================
  // 0. OPEN PROFILE / GOALS CARD (Home Page Floating Glass Card)
  // =========================================================================
  if (
    lower.includes("profile card") ||
    lower.includes("goals card") ||
    lower.includes("goal card") ||
    lower.includes("profile and goals card") ||
    lower.includes("profile and goals") ||
    lower.includes("project card") ||
    lower.includes("showcase card") ||
    lower.includes("open the card") ||
    lower.includes("open card") ||
    lower.includes("open my profile") ||
    lower.includes("open profile") ||
    lower.includes("show profile") ||
    lower === "profile" ||
    lower.includes("open my goals") ||
    lower.includes("open goals") ||
    lower.includes("show my goals") ||
    lower.includes("show goals") ||
    lower.includes("what are my goals") ||
    lower === "goals" ||
    (lower.includes("card") && (lower.includes("profile") || lower.includes("goal") || lower.includes("open")))
  ) {
    const isGoals = (lower.includes("goal") || lower === "goals") && !lower.includes("profile");
    const label = isGoals ? "goals card" : "profile and goals card";
    const slide = isGoals ? 1 : 0;
    return {
      speechResponse: `Opening your ${label} now, Karthik!`,
      actionExecuted: "OPEN_PROJECT_CARD",
      openProjectCard: true,
      projectCardSlide: slide,
    };
  }

  // =========================================================================
  // 1. VOICE NAVIGATION (Like Alexa / JARVIS)
  // =========================================================================
  if (
    lower.includes("open my profile") ||
    lower.includes("go to profile") ||
    lower.includes("show profile") ||
    lower.includes("open profile") ||
    lower === "profile"
  ) {
    return {
      speechResponse: "Opening your profile now, Karthik.",
      actionExecuted: "NAVIGATE_PROFILE",
      navigateTab: 6,
      openProjectCard: true,
      projectCardSlide: 0,
    };
  }

  if (
    lower.includes("show my achievements") ||
    lower.includes("open achievements") ||
    lower.includes("go to achievements") ||
    lower.includes("show my wins") ||
    lower.includes("my trophies") ||
    lower.includes("badges")
  ) {
    return {
      speechResponse: "Opening your achievements, Karthik! You have 2 verified wins and 3,450 XP on your record.",
      actionExecuted: "NAVIGATE_ACHIEVEMENTS",
      navigateTab: 5,
    };
  }

  if (
    lower.includes("go to my projects") ||
    lower.includes("open projects") ||
    lower.includes("show projects") ||
    lower.includes("open my projects") ||
    lower === "projects"
  ) {
    return {
      speechResponse: "Opening your projects dashboard, Karthik.",
      actionExecuted: "NAVIGATE_PROJECTS",
      navigateTab: 8,
    };
  }

  if (
    lower.includes("open today's tasks") ||
    lower.includes("open tasks") ||
    lower.includes("go to tasks") ||
    lower.includes("plan my day") ||
    lower.includes("show my tasks") ||
    lower === "tasks" ||
    lower === "todo"
  ) {
    const pendingCount = tasks.filter((t) => !(t.done || t.completed)).length;
    return {
      speechResponse: `Opening your tasks dashboard. You currently have ${pendingCount} pending tasks for today.`,
      actionExecuted: "NAVIGATE_TASKS",
      navigateTab: 1,
    };
  }

  if (
    lower.includes("take me to the calendar") ||
    lower.includes("open calendar") ||
    lower.includes("show calendar") ||
    lower.includes("my schedule") ||
    lower.includes("classes") ||
    lower === "calendar"
  ) {
    return {
      speechResponse: "Opening your academic calendar, Karthik.",
      actionExecuted: "NAVIGATE_CALENDAR",
      navigateTab: 2,
    };
  }

  if (
    lower.includes("show my competitions") ||
    lower.includes("open competitions") ||
    lower.includes("go to competitions") ||
    lower.includes("hackathons") ||
    lower === "competitions"
  ) {
    return {
      speechResponse: "Opening competitions and challenges. Campus Hackathon and the Global Algorithmic Duel are on your radar.",
      actionExecuted: "NAVIGATE_COMPETITIONS",
      navigateTab: 7,
    };
  }

  if (
    lower.includes("open my goals") ||
    lower.includes("go to goals") ||
    lower.includes("show goals") ||
    lower.includes("goal details") ||
    lower === "goals"
  ) {
    return {
      speechResponse: `Opening your goals discovery. Your main goal is ${profile.mainGoal}, currently at ${profile.goalProgress}% progress.`,
      actionExecuted: "NAVIGATE_GOALS",
      navigateTab: 4,
      openProjectCard: true,
      projectCardSlide: 0,
    };
  }

  if (
    lower.includes("go to the 3d world") ||
    lower.includes("open 3d world") ||
    lower.includes("show campus") ||
    lower.includes("city view") ||
    lower.includes("campus view") ||
    lower === "3d world"
  ) {
    return {
      speechResponse: "Launching the 3D City Campus view, Karthik.",
      actionExecuted: "NAVIGATE_CITY",
      navigateTab: 9,
    };
  }

  if (
    lower.includes("open spatial studio") ||
    lower.includes("go to studio") ||
    lower.includes("creation studio") ||
    lower.includes("open chat")
  ) {
    return {
      speechResponse: "Opening the Spatial Creation Studio.",
      actionExecuted: "NAVIGATE_STUDIO",
      navigateTab: 3,
    };
  }

  if (
    lower.includes("return to home") ||
    lower.includes("go home") ||
    lower.includes("open home") ||
    lower.includes("take me home") ||
    lower === "home"
  ) {
    return {
      speechResponse: "Returning to your homepage dashboard, Karthik.",
      actionExecuted: "NAVIGATE_HOME",
      navigateTab: 0,
    };
  }

  // =========================================================================
  // 2. VOICE-CONTROLLED PROFILE SECTION (Read & Write)
  // =========================================================================

  // Change Bio
  if (lower.includes("change my bio to") || lower.includes("update my bio to") || lower.includes("set my bio to")) {
    const newBio = input
      .replace(/^(please\s*)?(change|update|set)\s*my\s*bio\s*to\s*/i, "")
      .replace(/[.\s]+$/, "")
      .trim();

    if (newBio) {
      return {
        speechResponse: `Done, Karthik! I've updated your bio to "${newBio}". Your profile is updated.`,
        actionExecuted: "UPDATE_BIO",
        updatedProfile: { bio: newBio },
        navigateTab: currentTab === 6 ? undefined : 6,
      };
    }
  }

  // Update College
  if (
    lower.includes("update my college") ||
    lower.includes("change my college") ||
    lower.includes("update college information")
  ) {
    const match = input.match(/(?:to|as)\s+([^.]+)/i);
    const newCollege = match ? match[1].trim() : "MIT (Massachusetts Institute of Technology)";
    return {
      speechResponse: `Updated your college information to ${newCollege}, Karthik!`,
      actionExecuted: "UPDATE_COLLEGE",
      updatedProfile: { college: newCollege },
      navigateTab: currentTab === 6 ? undefined : 6,
    };
  }

  // Add / Update Skills
  if (lower.includes("add skill") || lower.includes("update my skills") || lower.includes("add skills")) {
    const rawSkill = input
      .replace(/^(please\s*)?(add|update)\s*(my\s*)?skills?\s*(to|include|including|with)?\s*/i, "")
      .replace(/[.\s]+$/, "")
      .trim();

    if (rawSkill) {
      const existing = [...profile.skills];
      if (!existing.some((s) => s.toLowerCase() === rawSkill.toLowerCase())) {
        existing.push(rawSkill);
      }
      return {
        speechResponse: `I've added ${rawSkill} to your skills list! You now have ${existing.length} tracked skills.`,
        actionExecuted: "UPDATE_SKILLS",
        updatedProfile: { skills: existing },
        navigateTab: currentTab === 6 ? undefined : 6,
      };
    }
  }

  // Query Profile Info
  if (
    lower.includes("what's my current profile information") ||
    lower.includes("what is my current profile") ||
    lower.includes("what is my profile") ||
    lower.includes("read my profile") ||
    lower.includes("tell me about myself") ||
    lower.includes("who am i")
  ) {
    return {
      speechResponse: `You are ${profile.name}, a ${profile.role} enrolled in ${profile.year} at ${profile.college}. Your CGPA is ${profile.cgpa}, and your bio is: "${profile.bio}".`,
      actionExecuted: "READ_PROFILE",
    };
  }

  // Query Skills
  if (lower.includes("what are my skills") || lower.includes("show my skills") || lower.includes("list my skills")) {
    return {
      speechResponse: `Your verified skills include: ${profile.skills.join(", ")}.`,
      actionExecuted: "READ_SKILLS",
    };
  }

  // Query Main Goal
  if (
    lower.includes("what is my current main goal") ||
    lower.includes("what is my main goal") ||
    lower.includes("what are my goals") ||
    lower.includes("my main goal")
  ) {
    return {
      speechResponse: `Your main goal is ${profile.mainGoal}. You're currently at ${profile.goalProgress}% progress. Would you like me to open the goals page?`,
      actionExecuted: "READ_MAIN_GOAL",
    };
  }

  // Query Completed Projects
  if (
    lower.includes("how many projects have i completed") ||
    lower.includes("how many projects") ||
    lower.includes("project count")
  ) {
    return {
      speechResponse: `You have completed ${profile.completedProjects} out of ${profile.totalProjects} semester projects, Karthik!`,
      actionExecuted: "READ_PROJECT_COUNT",
    };
  }

  // Edit profile prompt
  if (lower.includes("edit my profile") || lower.includes("open edit profile")) {
    return {
      speechResponse: "Opening your profile editor, Karthik. You can tell me to change your bio, update your skills, or edit college info anytime.",
      actionExecuted: "EDIT_PROFILE",
      navigateTab: 6,
    };
  }

  // =========================================================================
  // 3. TASK MANAGEMENT (Create, Complete, Query)
  // =========================================================================
  if (
    lower.startsWith("create a task called") ||
    lower.startsWith("create a task") ||
    lower.startsWith("create task") ||
    lower.startsWith("add a task") ||
    lower.startsWith("add task") ||
    lower.includes("remind me to")
  ) {
    const taskTitle = input
      .replace(/^(please\s*)?(create\s*(a\s*)?task\s*(called)?|add\s*(a\s*)?task\s*(called)?|remind\s*me\s*to)\s*/i, "")
      .replace(/for tomorrow/i, "")
      .replace(/today/i, "")
      .replace(/[.\s]+$/, "")
      .trim();

    const isTomorrow = lower.includes("tomorrow");
    const dueLabel = isTomorrow ? "Tomorrow · Due 5:00 PM" : "Today · High Priority";

    if (taskTitle) {
      return {
        speechResponse: `Sure Karthik! I've created the task "${taskTitle}" for ${isTomorrow ? "tomorrow" : "today"}. It is saved to your dashboard.`,
        actionExecuted: "CREATE_TASK",
        createdTask: { title: taskTitle, due: dueLabel },
      };
    }
  }

  if (
    lower.startsWith("complete task") ||
    lower.startsWith("finish task") ||
    lower.startsWith("mark task") ||
    lower.includes("mark as done") ||
    lower.includes("mark as completed")
  ) {
    const cleanQuery = lower
      .replace(/^(please\s*)?(complete|finish|mark)\s*(the\s*)?task\s*/i, "")
      .replace(/as (done|completed)/i, "")
      .trim();

    const matchedTask = tasks.find(
      (t) => !(t.done || t.completed) && t.title.toLowerCase().includes(cleanQuery)
    );

    if (matchedTask) {
      return {
        speechResponse: `Great work Karthik! I've marked "${matchedTask.title}" as completed.`,
        actionExecuted: "COMPLETE_TASK",
        completedTaskId: matchedTask.id,
        completedTaskTitle: matchedTask.title,
      };
    } else {
      return {
        speechResponse: `I couldn't locate a pending task matching "${cleanQuery}". Let me know if you want to see all tasks.`,
        actionExecuted: "TASK_NOT_FOUND",
      };
    }
  }

  // Query Productivity
  if (
    lower.includes("how productive was i yesterday") ||
    lower.includes("how productive was i") ||
    lower.includes("my productivity")
  ) {
    return {
      speechResponse: "You completed 5 out of 7 planned tasks yesterday, approximately 71%! Today you're in great flow. Want me to open today's tasks?",
      actionExecuted: "QUERY_PRODUCTIVITY",
    };
  }

  // =========================================================================
  // 4. NATURAL CONVERSATION / GENERAL AI VIA CLOUD API (Baseten & Gemini)
  // =========================================================================
  const cloudResponse = await queryCloudAI(input, context);
  return {
    speechResponse: cloudResponse,
    actionExecuted: "CONVERSATIONAL_AI",
  };
}

/**
 * Queries Cloud AI using Baseten API key with OpenAI compatibility,
 * falling back to Gemini API or intelligent JARVIS response synthesis.
 */
async function queryCloudAI(userInput: string, context: VoiceContextState): Promise<string> {
  const { profile, tasks } = context;
  const pendingTasks = tasks.filter((t) => !(t.done || t.completed));

  const systemPrompt = `You are JARVIS, the personal AI operating system for student Karthik in the FocusFlow app.
Student Context:
- Name: Karthik
- College: ${profile.college}
- Program: ${profile.year}
- Main Goal: ${profile.mainGoal} (${profile.goalProgress}% complete)
- Pending Tasks Today: ${pendingTasks.map((t) => t.title).join("; ") || "None"}

INSTRUCTIONS:
1. Always address Karthik directly in a confident, crisp, friendly, conversational tone like Iron Man's JARVIS.
2. Keep replies strictly under 30 words (1-2 sentences) so they speak fast and natural aloud.
3. If Karthik asks to do an action, confirm it directly.
4. Never be robotic or repetitive.`;

  // 1. Attempt Baseten Muse Spark Open via dedicated FastAPI voice backend
  if (typeof window !== "undefined") {
    try {
      const response = await fetch(`${BACKEND_HTTP_URL}/api/voice/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userInput,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.response && typeof data.response === "string" && data.response.trim()) {
          return data.response.trim();
        }
      }
    } catch {
      // Graceful fallback to next provider
    }
  }

  // 2. Attempt Google Gemini if VITE_GEMINI_API_KEY is configured
  if (GEMINI_API_KEY) {
    try {
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${GEMINI_API_KEY}`;
      const res = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: `${systemPrompt}\n\nKarthik says: "${userInput}"` }],
            },
          ],
          generationConfig: { maxOutputTokens: 80, temperature: 0.7 },
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text && typeof text === "string" && text.trim()) {
          return text.trim();
        }
      }
    } catch {
      // Fall through to local synthesis
    }
  }

  // 3. Resilient Local JARVIS Conversational Synthesis (Zero latency fallback)
  const lower = userInput.toLowerCase();
  if (
    lower.includes("how are you") ||
    lower.includes("how you are doing") ||
    lower.includes("how're you") ||
    lower.includes("how r u") ||
    lower.includes("how you doing")
  ) {
    return "Hey Karthik! I'm doing great, feeling energized and ready to help you plan your study sessions and crush your goals. How are you doing today?";
  }
  if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
    return `Hey Karthik! At your service. Ready to make today's study session productive?`;
  }
  if (lower.includes("who are you") || lower.includes("what can you do")) {
    return "I'm your FocusFlow JARVIS assistant. I can navigate pages, update your profile, manage your tasks, and help you conquer your goals hands-free.";
  }
  if (lower.includes("thank")) {
    return "Anytime, Karthik! Always here to keep your momentum going.";
  }
  if (lower.includes("plan") || lower.includes("focus")) {
    const topTask = pendingTasks[0]?.title || "your main coursework";
    return `I recommend kicking off a 25-minute focus sprint on "${topTask}". Shall we begin?`;
  }

  return `Understood, Karthik. I'm on it. Let me know if you'd like to check your tasks, review your goals, or update your schedule.`;
}

