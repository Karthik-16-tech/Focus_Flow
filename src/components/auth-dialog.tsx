import { useState, type FormEvent, type ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useNavigate } from "@tanstack/react-router";
import { siDiscord, siX } from "simple-icons";
import { ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, X } from "lucide-react";
import axios from "axios";

import { FocusFlowLogo } from "@/components/hero/FocusFlowNavbar";
import { authService } from "@/services/authService";
import { onboardingService } from "@/services/onboardingService";
import { studentService } from "@/services/studentService";
import { useStudentStore } from "@/stores/studentStore";

type AuthMode = "signin" | "join";
type Message = { kind: "error" | "success"; text: string } | null;

function GoogleMark() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function AppleMark() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.86c.65-.79 1.09-1.89.97-2.99-1 .04-2.16.67-2.84 1.46-.59.68-1.11 1.78-.97 2.85 1.11.09 2.19-.53 2.84-1.32" />
    </svg>
  );
}

function SimpleBrandMark({ path }: { path: string }) {
  return (
    <svg aria-hidden="true" className="auth-social-glyph" viewBox="0 0 24 24">
      <path d={path} fill="currentColor" />
    </svg>
  );
}

export function AuthDialog({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  const updateMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setMessage(null);
  };

  const enterDashboard = () => {
    setOpen(false);
    navigate({ to: "/dashboard" });
  };

  const enterOnboarding = (to: "/onboarding/welcome" | "/onboarding/questions" = "/onboarding/welcome") => {
    setOpen(false);
    navigate({ to });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setMessage(null);

    try {
      if (mode === "join") {
        useStudentStore.getState().resetProfile();
        try {
          await authService.register({ email, password });
        } catch (err) {
          if (axios.isAxiosError(err) && err.response) {
            const detail = (err.response.data as { detail?: string } | undefined)?.detail;
            setMessage({ kind: "error", text: detail || "Could not create account. Please check your details." });
            return;
          }
          // Backend offline: proceed in local prototype mode
        }
        enterOnboarding("/onboarding/welcome");
      } else {
        try {
          const auth = await authService.login({ email, password });
          const [studentData, progress, responses] = await Promise.all([
            studentService.getMe(),
            onboardingService.getProgress(),
            onboardingService.getResponses(),
          ]);
          const merged = { ...(responses ?? {}), ...(studentData ?? {}) };
          if (Object.keys(merged).length > 0 || progress) {
            useStudentStore.getState().hydrateFromBackend(merged, progress ?? undefined);
          }
          if (!auth.user.onboarding_completed) {
            enterOnboarding("/onboarding/questions");
            return;
          }
          useStudentStore.getState().completeOnboarding();
          enterDashboard();
          return;
        } catch (err) {
          if (axios.isAxiosError(err) && err.response) {
            const detail = (err.response.data as { detail?: string } | undefined)?.detail;
            setMessage({ kind: "error", text: detail || "Invalid email or password." });
            return;
          }
          // Backend offline: proceed to dashboard in local mode
        }
        enterDashboard();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage({ kind: "error", text: "Enter a valid email address first." });
      return;
    }
    setMessage({
      kind: "success",
      text: "If that address has an account, a reset link is on its way.",
    });
  };

  const handleOAuth = () => {
    enterDashboard();
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>{children}</DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="auth-dialog-overlay" />
        <DialogPrimitive.Content className="auth-dialog">
          <DialogPrimitive.Title className="sr-only">FocusFlow sign in or join</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            Sign in to your FocusFlow account or create one with your email address.
          </DialogPrimitive.Description>

          <DialogPrimitive.Close asChild>
            <button
              type="button"
              className="auth-close-button"
              aria-label="Close sign-in dialog"
            >
              <X size={19} aria-hidden="true" />
            </button>
          </DialogPrimitive.Close>

          <div className="auth-dialog-logo flex justify-center">
            <FocusFlowLogo iconClassName="h-[34px] w-auto shrink-0" textClassName="text-[1.7rem]" />
          </div>

          <div className="auth-tabs" role="tablist" aria-label="Account access" data-mode={mode}>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signin"}
              aria-controls="focusflow-auth-panel"
              className="auth-tab"
              onClick={() => updateMode("signin")}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "join"}
              aria-controls="focusflow-auth-panel"
              className="auth-tab"
              onClick={() => updateMode("join")}
            >
              Join
            </button>
            <span className="auth-tab-indicator" aria-hidden="true" />
          </div>

          <form
            className="auth-form"
            id="focusflow-auth-panel"
            role="tabpanel"
            onSubmit={handleSubmit}
          >
            <label className="auth-field">
              <Mail className="auth-field-icon" aria-hidden="true" />
              <input
                className="auth-input"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="Enter your email"
                aria-label="Email address"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>

            <label className="auth-field">
              <LockKeyhole className="auth-field-icon" aria-hidden="true" />
              <input
                className="auth-input"
                type={passwordVisible ? "text" : "password"}
                name="password"
                autoComplete={mode === "join" ? "new-password" : "current-password"}
                placeholder="Enter your password"
                aria-label="Password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={mode === "join" ? 8 : undefined}
              />
              <button
                type="button"
                className="auth-visibility-button"
                aria-label={passwordVisible ? "Hide password" : "Show password"}
                aria-pressed={passwordVisible}
                onClick={() => setPasswordVisible((visible) => !visible)}
              >
                {passwordVisible ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
              </button>
            </label>

            {mode === "signin" && (
              <div className="auth-forgot-row">
                <button
                  type="button"
                  className="auth-forgot-button"
                  onClick={handleForgotPassword}
                  disabled={busy}
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button type="submit" className="auth-submit-button" disabled={busy}>
              {busy ? (
                <LoaderCircle className="auth-loader" size={20} aria-hidden="true" />
              ) : (
                <>
                  <span>{mode === "signin" ? "Sign In" : "Join FocusFlow"}</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </>
              )}
            </button>

            {message && (
              <p className={`auth-message auth-message-${message.kind}`} role={message.kind === "error" ? "alert" : "status"}>
                {message.text}
              </p>
            )}
          </form>

          <div className="auth-divider" aria-label="Other sign-in options">
            <span />
            <p>Or continue with</p>
            <span />
          </div>

          <div className="auth-social-grid">
            <button
              type="button"
              className="auth-social-button"
              data-provider="google"
              aria-label="Sign in with Google"
              title="Google"
              onClick={handleOAuth}
              disabled={busy}
            >
              <GoogleMark />
            </button>
            <button
              type="button"
              className="auth-social-button"
              data-provider="apple"
              aria-label="Sign in with Apple"
              title="Apple"
              onClick={handleOAuth}
              disabled={busy}
            >
              <AppleMark />
            </button>
            <button
              type="button"
              className="auth-social-button"
              data-provider="x"
              aria-label="Continue with X"
              title="X"
              onClick={handleOAuth}
              disabled={busy}
            >
              <SimpleBrandMark path={siX.path} />
            </button>
            <button
              type="button"
              className="auth-social-button"
              data-provider="discord"
              aria-label="Continue with Discord"
              title="Discord"
              onClick={handleOAuth}
              disabled={busy}
            >
              <SimpleBrandMark path={siDiscord.path} />
            </button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
