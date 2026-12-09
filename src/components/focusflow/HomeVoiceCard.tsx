import { useState, useRef, useEffect, useCallback } from "react";
import { Mic, X, Volume2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { processVoiceCommand, type ProfileData, defaultProfileData } from "@/lib/voiceEngine";
import { type Task } from "./FocusFlow";
import { type CalendarEvent } from "./data";

const BACKEND_HTTP_URL =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_VOICE_BACKEND_HTTP_URL) ||
  "http://localhost:8000";

const BACKEND_WS_URL =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_VOICE_BACKEND_WS_URL) ||
  "ws://localhost:8000/ws/voice";

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

interface HomeVoiceCardProps {
  showVoiceCard: boolean;
  onClose: () => void;
  profileData?: ProfileData;
  tasks: Task[];
  events?: CalendarEvent[];
  onNavigateTab?: (tab: number) => void;
  onUpdateProfile?: (patch: Partial<ProfileData>) => void;
  onAddTask?: (title: string, due?: string) => void;
  onToggleTask?: (id: number) => void;
  onOpenProjectCard?: (slide?: number) => void;
}

export function HomeVoiceCard({
  showVoiceCard,
  onClose,
  profileData = defaultProfileData,
  tasks,
  events,
  onNavigateTab,
  onUpdateProfile,
  onAddTask,
  onToggleTask,
  onOpenProjectCard,
}: HomeVoiceCardProps) {
  const [voiceState, setVoiceState] = useState<"idle" | "listening" | "processing" | "speaking">("idle");
  const [replyText, setReplyText] = useState("How can I help you today?");
  const [listenedText, setListenedText] = useState("");
  const [lastUserQuery, setLastUserQuery] = useState("");
  const [history, setHistory] = useState<ChatTurn[]>([]);

  const listenedTextRef = useRef("");
  const voiceStateRef = useRef<"idle" | "listening" | "processing" | "speaking">("idle");
  const processedRef = useRef(false);
  const recognitionRef = useRef<any>(null);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    voiceStateRef.current = voiceState;
  }, [voiceState]);

  // Connect & maintain optional WebSocket to voice assistant backend for real-time streaming
  const connectWebSocket = useCallback(() => {
    if (
      wsRef.current &&
      (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)
    ) {
      return wsRef.current;
    }

    try {
      const ws = new WebSocket(BACKEND_WS_URL);

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "partial_transcript" && data.text) {
            setListenedText(data.text);
            listenedTextRef.current = data.text;
          } else if (data.type === "final_transcript" && data.text) {
            setListenedText(data.text);
            listenedTextRef.current = data.text;
          } else if (data.type === "status" && data.status === "processing") {
            setVoiceState("processing");
          } else if (data.type === "ai_response" && data.text) {
            executeBackendAction(data.action);
            setReplyText(data.text);
            speakText(data.text);
            setHistory((prev) => [
              ...prev.slice(-10),
              { role: "assistant", content: data.text },
            ]);
          }
        } catch {
          // Ignore non-json frames
        }
      };

      ws.onerror = () => {
        // Fallback to HTTP REST endpoint silently
      };

      ws.onclose = () => {
        wsRef.current = null;
      };

      wsRef.current = ws;
      return ws;
    } catch {
      return null;
    }
  }, []);

  // Auto-start listening on voice card open
  useEffect(() => {
    if (showVoiceCard) {
      const timer = setTimeout(() => {
        startListening();
      }, 120);
      return () => clearTimeout(timer);
    } else {
      stopSpeaking();
      stopListening();
    }
  }, [showVoiceCard]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      stopListening();
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, []);

  const stopSpeaking = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (voiceStateRef.current === "speaking") {
      setVoiceState("idle");
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    if (voiceStateRef.current === "listening") {
      setVoiceState("idle");
    }
  };

  const speakText = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setVoiceState("idle");
      return;
    }

    try {
      window.speechSynthesis.cancel();

      const cleanText = text
        .replace(/[*_#`~>]/g, "")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .trim();

      if (!cleanText) {
        setVoiceState("idle");
        return;
      }

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.05;
      utterance.pitch = 1.02;

      const voices = window.speechSynthesis.getVoices();
      const preferredVoice =
        voices.find(
          (v) =>
            (v.name.includes("Natural") ||
              v.name.includes("Google") ||
              v.name.includes("Samantha") ||
              v.name.includes("Jenny") ||
              v.name.includes("Guy") ||
              v.name.includes("Ava") ||
              v.name.includes("Zira") ||
              v.name.includes("Daniel")) &&
            v.lang.startsWith("en")
        ) ||
        voices.find((v) => v.lang.startsWith("en-US")) ||
        voices.find((v) => v.lang.startsWith("en")) ||
        voices[0];

      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onstart = () => {
        setVoiceState("speaking");
      };

      utterance.onend = () => {
        setVoiceState("idle");
      };

      utterance.onerror = () => {
        setVoiceState("idle");
      };

      currentUtteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    } catch {
      setVoiceState("idle");
    }
  };

  // Helper to execute allowlisted action commands
  const executeBackendAction = (action?: { name: string; parameters?: any }) => {
    if (!action) return;
    const { name, parameters } = action;

    if (name === "open_profile_card" && onOpenProjectCard) {
      onOpenProjectCard(parameters?.slide ?? 0);
    } else if (name === "close_profile_card") {
      onClose();
    } else if (name === "navigate_tab" && onNavigateTab && typeof parameters?.tab === "number") {
      onNavigateTab(parameters.tab);
    } else if (name === "create_task" && onAddTask && parameters?.title) {
      onAddTask(parameters.title, parameters.due || "Today · High Priority");
      toast.success(`Task created: "${parameters.title}"`);
    } else if (name === "toggle_task" && onToggleTask && parameters?.query) {
      const query = parameters.query.toLowerCase();
      const found = tasks.find((t) => !t.done && t.title.toLowerCase().includes(query));
      if (found) {
        onToggleTask(found.id);
        toast.success(`Task completed: "${found.title}"`);
      }
    } else if (name === "update_profile" && onUpdateProfile && parameters?.patch) {
      onUpdateProfile(parameters.patch);
      toast.success("Profile updated!");
    }
  };

  const handleSpeechInput = async (transcript: string) => {
    const cleanTranscript = transcript.trim();
    if (!cleanTranscript) {
      setVoiceState("idle");
      return;
    }

    processedRef.current = true;
    listenedTextRef.current = cleanTranscript;
    setListenedText(cleanTranscript);
    setLastUserQuery(cleanTranscript);
    setVoiceState("processing");

    // Add user message to conversation history
    const updatedHistory: ChatTurn[] = [
      ...history.slice(-8),
      { role: "user", content: cleanTranscript },
    ];
    setHistory(updatedHistory);

    // 1. Primary: Query Baseten Muse Spark Open via FastAPI Backend REST API
    try {
      const response = await fetch(`${BACKEND_HTTP_URL}/api/voice/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: cleanTranscript,
          history: updatedHistory.slice(0, -1), // Prior turns without current
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.action) {
          executeBackendAction(data.action);
        }

        const reply = data.response || "Understood, Karthik. How else can I assist you?";
        setReplyText(reply);
        setHistory((prev) => [...prev, { role: "assistant", content: reply }]);
        speakText(reply);
        return;
      }
    } catch {
      // Backend temporarily offline; continue to client fallback
    }

    // 2. Resilient Client Fallback Engine (Runs if backend server is unreachable)
    try {
      const result = await processVoiceCommand(cleanTranscript, {
        currentTab: 0,
        profile: profileData,
        tasks: tasks,
        events: events,
      });

      if (result.openProjectCard && onOpenProjectCard) {
        onOpenProjectCard(result.projectCardSlide ?? 0);
      }
      if (result.navigateTab !== undefined && onNavigateTab) {
        onNavigateTab(result.navigateTab);
      }
      if (result.updatedProfile && onUpdateProfile) {
        onUpdateProfile(result.updatedProfile);
        toast.success("Profile updated!");
      }
      if (result.createdTask && onAddTask) {
        onAddTask(result.createdTask.title, result.createdTask.due || "Today · High Priority");
        toast.success(`Task created: "${result.createdTask.title}"`);
      }
      if (result.completedTaskId && onToggleTask) {
        onToggleTask(Number(result.completedTaskId));
        toast.success("Task marked complete!");
      }

      setReplyText(result.speechResponse);
      setHistory((prev) => [...prev, { role: "assistant", content: result.speechResponse }]);
      speakText(result.speechResponse);
    } catch {
      const fallback =
        "Hey Karthik! I'm doing great and ready to help you plan your study sessions and crush your goals.";
      setReplyText(fallback);
      speakText(fallback);
    }
  };

  const startListening = () => {
    const SpeechRecognitionClass =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      toast.error(
        "Speech recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge."
      );
      setReplyText("Speech recognition is not supported in this browser. Try Chrome or Edge!");
      return;
    }

    // Abort previous recognition instance if running
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {}
      recognitionRef.current = null;
    }

    try {
      stopSpeaking();
      processedRef.current = false;
      listenedTextRef.current = "";
      setListenedText("");

      connectWebSocket();

      // Synchronous creation and start preserves browser user-activation gesture context
      const recognition = new SpeechRecognitionClass();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = "en-US";
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setVoiceState("listening");
      };

      recognition.onresult = (event: any) => {
        let fullTranscript = "";
        let isFinal = false;

        for (let i = 0; i < event.results.length; i++) {
          const item = event.results[i];
          if (item && item[0]) {
            fullTranscript += item[0].transcript;
            if (item.isFinal) {
              isFinal = true;
            }
          }
        }

        const currentText = fullTranscript.trim();
        if (currentText) {
          listenedTextRef.current = currentText;
          setListenedText(currentText);

          // Stream partial transcript to backend WebSocket if connected
          if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            try {
              wsRef.current.send(
                JSON.stringify({ type: "partial_transcript", text: currentText })
              );
            } catch {}
          }
        }

        if (isFinal && currentText && !processedRef.current) {
          processedRef.current = true;
          try {
            recognition.stop();
          } catch {}
          handleSpeechInput(currentText);
        }
      };

      recognition.onerror = (event: any) => {
        const error = event.error;

        if (error === "not-allowed" || error === "service-not-allowed") {
          toast.error("Microphone access denied. Please click the lock or camera/mic icon in your address bar to allow permissions.");
          setReplyText("Microphone access was blocked. Please allow mic permissions in your browser address bar.");
          setVoiceState("idle");
        } else if (error === "no-speech") {
          if (!listenedTextRef.current) {
            setReplyText("Didn't catch that. Tap the mic when you're ready to speak!");
          }
          setVoiceState("idle");
        } else if (error === "audio-capture") {
          toast.error("No microphone device detected. Please check your system audio settings.");
          setReplyText("No microphone found. Please connect an audio input device.");
          setVoiceState("idle");
        } else if (error === "network") {
          toast.error("Speech recognition network error. Ensure internet connection is active.");
          setReplyText("Speech recognition network glitch. Tap mic to retry.");
          setVoiceState("idle");
        } else if (error === "aborted") {
          setVoiceState("idle");
        } else {
          setVoiceState("idle");
        }
      };

      recognition.onend = () => {
        if (!processedRef.current && listenedTextRef.current) {
          processedRef.current = true;
          handleSpeechInput(listenedTextRef.current);
        } else if (voiceStateRef.current === "listening") {
          setVoiceState("idle");
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error("Could not activate microphone:", err);
      setVoiceState("idle");
      toast.error("Could not activate microphone. Please tap again.");
    }
  };

  const toggleVoiceSession = () => {
    // If speaking, user clicking interrupts speaking and returns to idle
    if (voiceState === "speaking") {
      stopSpeaking();
      return;
    }

    // If currently listening:
    // If user already spoke something, process it immediately!
    if (voiceState === "listening") {
      if (listenedTextRef.current.trim() && !processedRef.current) {
        processedRef.current = true;
        stopListening();
        handleSpeechInput(listenedTextRef.current.trim());
        return;
      }
      stopListening();
      return;
    }

    // If processing, let response complete
    if (voiceState === "processing") {
      return;
    }

    startListening();
  };

  if (!showVoiceCard) return null;

  return (
    <div className="relative group/vcard pointer-events-auto mt-3 sm:mt-4 w-full max-w-[360px] sm:max-w-[380px]">
      <div
        className="ff-voice-assistant-bar group relative flex flex-col justify-between min-h-[142px] rounded-[30px] border border-white/95 bg-white/90 px-5 pt-4 pb-4 text-center backdrop-blur-2xl shadow-[0_14px_36px_rgba(15,23,42,0.06),0_2px_8px_rgba(99,102,241,0.06),inset_0_1.5px_2px_rgba(255,255,255,1)] transition-all duration-300 hover:scale-[1.01] hover:bg-white/95 hover:shadow-[0_18px_44px_rgba(99,102,241,0.16)] w-full flex-shrink-0"
      >
        {/* Top Right Circular Close Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            stopSpeaking();
            stopListening();
            onClose();
          }}
          title="Close voice assistant"
          aria-label="Close voice assistant"
          className="absolute top-3.5 right-3.5 grid h-7 w-7 place-items-center rounded-full border border-slate-200/70 bg-white/70 text-slate-400 hover:text-slate-700 hover:bg-white transition-all duration-200 hover:scale-105 cursor-pointer z-20 shadow-xs"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        {/* Up: Conversational Text Area (prominently displays converted voice text above the mic) */}
        <div className="w-full text-center px-2 pt-1">
          <p className="text-[14px] sm:text-[14.5px] font-bold text-slate-800 leading-tight flex items-center justify-center gap-1.5 mb-1.5">
            {voiceState === "listening" ? (
              <span className="text-amber-600 flex items-center gap-1.5 font-bold">
                <span className="size-2 rounded-full bg-amber-500 animate-ping" />
                Listening...
              </span>
            ) : voiceState === "processing" ? (
              <span className="text-indigo-600 flex items-center gap-1.5 font-bold">
                <Sparkles className="size-3.5 animate-spin" />
                JARVIS Thinking...
              </span>
            ) : voiceState === "speaking" ? (
              <span className="text-indigo-600 flex items-center gap-1.5 font-bold">
                <Volume2 className="size-3.5 animate-pulse" />
                JARVIS Speaking
              </span>
            ) : (
              <span className="text-slate-800 font-bold">Hi Karthik,</span>
            )}
          </p>

          <div className="min-h-[46px] max-h-[82px] overflow-y-auto px-1 flex flex-col items-center justify-center">
            {voiceState === "listening" ? (
              listenedText ? (
                <div className="flex flex-col items-center w-full animate-in fade-in duration-100">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-amber-700/80 mb-0.5">
                    Heard so far:
                  </span>
                  <p className="text-[13.5px] sm:text-[14px] font-semibold text-slate-900 leading-snug px-3 py-1 bg-amber-100/80 rounded-xl border border-amber-300/70 max-w-full break-words shadow-2xs">
                    “{listenedText}”
                  </p>
                </div>
              ) : (
                <p className="text-[12px] sm:text-[12.5px] font-normal text-amber-900/85 leading-snug">
                  Say <span className="font-semibold text-amber-950">‘Hey how are you doing’</span>, <span className="font-semibold text-amber-950">‘What are my goals’</span>, or <span className="font-semibold text-amber-950">‘Open profile’</span>…
                </p>
              )
            ) : voiceState === "processing" ? (
              <div className="flex flex-col items-center w-full animate-in fade-in duration-100">
                <span className="text-[10px] uppercase tracking-wider font-bold text-indigo-500 mb-0.5">
                  Your Command:
                </span>
                <p className="text-[13px] sm:text-[13.5px] font-bold text-slate-900 leading-snug px-3 py-1 bg-indigo-50/90 rounded-xl border border-indigo-200/70 max-w-full break-words shadow-2xs">
                  “{listenedText || lastUserQuery}”
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center w-full">
                {lastUserQuery && (
                  <div className="mb-1 w-full max-w-[95%]">
                    <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50/90 px-2 py-0.5 rounded-md inline-block border border-indigo-200/70 max-w-full truncate shadow-2xs">
                      You: “{lastUserQuery}”
                    </span>
                  </div>
                )}
                <p
                  className={`text-[12.5px] sm:text-[13px] leading-snug transition-colors max-w-full break-words ${
                    voiceState === "speaking"
                      ? "text-slate-900 font-semibold"
                      : "text-slate-700 font-normal"
                  }`}
                >
                  {replyText}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Down: Centered Interactive Mic Button */}
        <div className="flex items-center justify-center w-full pt-2">
          <button
            type="button"
            onClick={toggleVoiceSession}
            title={
              voiceState === "speaking"
                ? "Click to stop speaking"
                : voiceState === "listening"
                  ? "Listening... Click to send or stop"
                  : "Click to speak"
            }
            aria-label="Toggle voice listening"
            className="relative flex items-center justify-center cursor-pointer group/mic"
          >
            {/* Ambient Halo Glow */}
            <span
              className={`absolute -inset-2.5 rounded-full blur-md pointer-events-none transition-all duration-300 ${
                voiceState === "listening"
                  ? "bg-amber-500/50 scale-125 animate-pulse"
                  : voiceState === "speaking"
                    ? "bg-indigo-500/60 scale-125 animate-pulse"
                    : "bg-indigo-500/35 group-hover/mic:bg-indigo-500/60 group-hover/mic:scale-115"
              }`}
            />

            {/* Glowing Circular Button */}
            <span
              className={`relative flex size-11.5 sm:size-12 items-center justify-center rounded-full text-white shadow-[0_4px_16px_rgba(99,102,241,0.55),inset_0_1px_1.5px_rgba(255,255,255,0.7)] transition-all duration-300 group-hover/mic:scale-110 ${
                voiceState === "listening"
                  ? "bg-gradient-to-tr from-amber-500 via-orange-500 to-amber-400 ring-2 ring-amber-300 scale-105"
                  : "bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-500"
              }`}
            >
              <Mic className={`size-5 sm:size-5.5 text-white ${voiceState === "listening" ? "animate-pulse" : ""}`} />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
