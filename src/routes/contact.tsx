import { useEffect, useRef, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import {
  ArrowRight,
  ChevronDown,
  Mail,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { FocusFlowNavbar } from "@/components/hero/FocusFlowNavbar";
import { ContactWavesCanvas } from "@/components/contact/ContactWavesCanvas";

const CONTACT_EMAIL =
  import.meta.env.VITE_CONTACT_EMAIL ?? "hello@focusflow.app";
const CONTACT_ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT ?? "";

const SUBJECT_OPTIONS = [
  "General Inquiry",
  "Feedback",
  "Technical Support",
  "Partnership",
  "Other",
] as const;

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — FocusFlow" },
      {
        name: "description",
        content:
          "Have a question, feedback or partnership idea? We'd love to hear from you.",
      },
      { property: "og:title", content: "Contact — FocusFlow" },
      {
        property: "og:description",
        content:
          "Have a question, feedback or partnership idea? We'd love to hear from you.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState<string>("");
  const [subjectOpen, setSubjectOpen] = useState(false);
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setSubjectOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  useEffect(() => {
    const el = pageRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.fromTo(
        ".ff-contact-label",
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.7 },
        0,
      )
        .fromTo(
          ".ff-contact-line",
          { yPercent: 100 },
          { yPercent: 0, duration: 0.85, stagger: 0.1 },
          0.06,
        )
        .fromTo(
          ".ff-contact-desc",
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.8 },
          0.18,
        )
        .fromTo(
          ".ff-contact-info-row",
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.75, stagger: 0.1 },
          0.24,
        )
        .fromTo(
          ".ff-contact-form-card",
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.85 },
          0.2,
        )
        .fromTo(
          ".ff-contact-field",
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.6, stagger: 0.06 },
          0.32,
        )
        .fromTo(
          ".ff-contact-waves-wrap",
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 1.1 },
          0.25,
        );
    }, el);

    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      setErrorMsg("Please enter your name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!subject) {
      setErrorMsg("Please select a subject.");
      return;
    }
    if (trimmedMessage.length < 10) {
      setErrorMsg("Please enter a message (at least 10 characters).");
      return;
    }

    if (!CONTACT_ENDPOINT) {
      setErrorMsg(
        `Direct form submission is not yet connected to a server endpoint. You can reach us directly at ${CONTACT_EMAIL}.`,
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(CONTACT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          subject,
          message: trimmedMessage,
        }),
      });
      if (!response.ok) {
        throw new Error(`Submission failed (${response.status})`);
      }
      setStatusMsg("Your message has been sent. We'll get back to you soon.");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setErrorMsg(
        `Unable to send right now. Please try again or email ${CONTACT_EMAIL}.`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      ref={pageRef}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-x-clip text-[#0B1426]"
      style={{
        fontFamily: '"Urbanist", ui-sans-serif, system-ui, sans-serif',
        background:
          "radial-gradient(ellipse 68% 58% at 88% 12%, rgba(217, 235, 255, 0.65) 0%, transparent 65%), radial-gradient(ellipse 62% 55% at 10% 45%, rgba(234, 244, 255, 0.72) 0%, transparent 70%), linear-gradient(180deg, #F8FBFF 0%, #FFFFFF 45%, #F3F8FF 100%)",
      }}
    >
      <FocusFlowNavbar />

      <main className="relative z-10 mx-auto w-full max-w-[1220px] flex-1 px-5 pt-8 pb-4 sm:px-8 md:pt-12">
        {/* Top Row: Heading Left + Compact Supporting Copy Right */}
        <div className="grid grid-cols-1 items-end gap-6 md:grid-cols-[1.35fr_0.65fr] md:gap-10">
          <div>
            <p className="ff-contact-label mb-3 text-[12.5px] font-semibold tracking-[0.26em] text-[#3B4B66] uppercase">
              CONTACT
            </p>
            <h1
              className="text-[clamp(44px,6.2vw,94px)] leading-[0.95] font-normal tracking-[-0.025em] text-[#0B1426] uppercase"
              style={{ fontFamily: "var(--font-anton)" }}
            >
              <span className="block overflow-hidden py-[0.03em]">
                <span className="ff-contact-line block sm:whitespace-nowrap">
                  LET&apos;S STAY IN
                </span>
              </span>
              <span className="block overflow-hidden py-[0.03em]">
                <span className="ff-contact-line block text-[#0066FF]">
                  TOUCH.
                </span>
              </span>
            </h1>
          </div>

          <div className="ff-contact-desc flex md:justify-end md:pb-1">
            <p className="max-w-[30ch] text-[clamp(15px,1.15vw,17.5px)] leading-[1.55] font-medium text-[#3C4B64]">
              Have a question, feedback or partnership idea? We&apos;d love to
              hear from you.
            </p>
          </div>
        </div>

        {/* Lower Row: Contact Info Left + Translucent Form Right */}
        <div className="mt-10 grid grid-cols-1 items-start gap-10 md:mt-12 md:grid-cols-[0.85fr_1.15fr] md:gap-14">
          {/* Contact Information Rows */}
          <div className="flex flex-col pt-2">
            <div className="ff-contact-info-row group flex items-start gap-4 border-b border-[#DCE8F8] pb-6">
              <span className="relative mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAF4FF] text-[#0066FF] shadow-[0_0_24px_rgba(0,102,255,0.16)] transition-transform duration-300 group-hover:-translate-y-0.5">
                <Mail className="h-[18px] w-[18px]" strokeWidth={1.85} />
              </span>
              <div>
                <p className="text-[13.5px] font-bold text-[#0B1426]">Email</p>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="mt-1 inline-block text-[14.5px] font-medium text-[#475874] transition-colors duration-200 hover:text-[#0066FF]"
                >
                  {CONTACT_EMAIL}
                </a>
              </div>
            </div>

            <div className="ff-contact-info-row group flex items-start gap-4 border-b border-[#DCE8F8] py-6">
              <span className="relative mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAF4FF] text-[#0066FF] shadow-[0_0_24px_rgba(0,102,255,0.16)] transition-transform duration-300 group-hover:-translate-y-0.5">
                <MapPin className="h-[18px] w-[18px]" strokeWidth={1.85} />
              </span>
              <div>
                <p className="text-[13.5px] font-bold text-[#0B1426]">
                  Location
                </p>
                <p className="mt-1 text-[14.5px] font-medium text-[#475874]">
                  Remote, Global
                </p>
              </div>
            </div>

            <div className="ff-contact-info-row group flex items-start gap-4 pt-6">
              <span className="relative mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAF4FF] text-[#0066FF] shadow-[0_0_24px_rgba(0,102,255,0.16)] transition-transform duration-300 group-hover:-translate-y-0.5">
                <MessageCircle
                  className="h-[18px] w-[18px]"
                  strokeWidth={1.85}
                />
              </span>
              <div>
                <p className="text-[13.5px] font-bold text-[#0B1426]">
                  Support
                </p>
                <Link
                  to="/resources"
                  className="mt-1 inline-flex items-center gap-1.5 text-[14.5px] font-medium text-[#0066FF] transition-all duration-200 hover:gap-2"
                >
                  <span>Help Center</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                </Link>
              </div>
            </div>
          </div>

          {/* Translucent Contact Form */}
          <div className="ff-contact-form-card rounded-[20px] border border-[#D4E4F7]/85 bg-white/75 p-5 shadow-[0_18px_48px_-24px_rgba(11,20,38,0.12)] backdrop-blur-md sm:p-6">
            <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
              <div className="ff-contact-field">
                <label htmlFor="contact-name" className="sr-only">
                  Your name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  className="w-full rounded-[12px] border border-[#DCE7F5] bg-[#F3F7FD]/85 px-4 py-3 text-[14.5px] text-[#0B1426] placeholder-[#6B7B95] transition-colors duration-200 outline-none focus:border-[#0066FF] focus:bg-white"
                />
              </div>

              <div className="ff-contact-field">
                <label htmlFor="contact-email" className="sr-only">
                  Your email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email"
                  autoComplete="email"
                  className="w-full rounded-[12px] border border-[#DCE7F5] bg-[#F3F7FD]/85 px-4 py-3 text-[14.5px] text-[#0B1426] placeholder-[#6B7B95] transition-colors duration-200 outline-none focus:border-[#0066FF] focus:bg-white"
                />
              </div>

              {/* Custom Subject Dropdown */}
              <div className="ff-contact-field relative" ref={dropdownRef}>
                <button
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={subjectOpen}
                  onClick={() => setSubjectOpen((prev) => !prev)}
                  className={`flex w-full items-center justify-between rounded-[12px] border px-4 py-3 text-left text-[14.5px] transition-colors duration-200 outline-none ${
                    subjectOpen
                      ? "border-[#0066FF] bg-white"
                      : "border-[#DCE7F5] bg-[#F3F7FD]/85 hover:border-[#BFD5F2]"
                  }`}
                >
                  <span
                    className={subject ? "text-[#0B1426]" : "text-[#6B7B95]"}
                  >
                    {subject || "Subject"}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#475874] transition-transform duration-200 ${
                      subjectOpen ? "rotate-180 text-[#0066FF]" : ""
                    }`}
                    strokeWidth={1.8}
                  />
                </button>

                <AnimatePresence>
                  {subjectOpen && (
                    <motion.ul
                      role="listbox"
                      aria-label="Subject"
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-0 left-0 z-30 mt-1.5 overflow-hidden rounded-[12px] border border-[#D4E4F7] bg-white/95 py-1 shadow-[0_14px_34px_-12px_rgba(11,20,38,0.18)] backdrop-blur-md"
                    >
                      {SUBJECT_OPTIONS.map((opt) => (
                        <li key={opt}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={subject === opt}
                            onClick={() => {
                              setSubject(opt);
                              setSubjectOpen(false);
                            }}
                            className={`flex w-full items-center px-4 py-2.5 text-left text-[14px] transition-colors ${
                              subject === opt
                                ? "bg-[#EAF4FF] font-semibold text-[#0066FF]"
                                : "text-[#0B1426] hover:bg-[#F3F7FD]"
                            }`}
                          >
                            {opt}
                          </button>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>

              <div className="ff-contact-field">
                <label htmlFor="contact-message" className="sr-only">
                  Your message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Your message"
                  className="w-full resize-y rounded-[12px] border border-[#DCE7F5] bg-[#F3F7FD]/85 px-4 py-3 text-[14.5px] text-[#0B1426] placeholder-[#6B7B95] transition-colors duration-200 outline-none focus:border-[#0066FF] focus:bg-white"
                />
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="rounded-[10px] border border-red-200 bg-red-50/90 px-3.5 py-2.5 text-[13px] text-red-700"
                >
                  {errorMsg}
                </p>
              )}

              {statusMsg && (
                <p
                  role="status"
                  className="rounded-[10px] border border-[#BBD8F8] bg-[#EAF4FF] px-3.5 py-2.5 text-[13px] font-medium text-[#0055E0]"
                >
                  {statusMsg}
                </p>
              )}

              <div className="ff-contact-field pt-0.5">
                <button
                  type="submit"
                  disabled={submitting}
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#0066FF] px-6 py-3.5 text-[14.5px] font-semibold text-white shadow-[0_10px_26px_-8px_rgba(0,102,255,0.5)] transition-all duration-300 hover:bg-[#0055E0] disabled:cursor-not-allowed disabled:opacity-65"
                >
                  <span>{submitting ? "Sending..." : "Send Message"}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1"
                    strokeWidth={2.2}
                  />
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>

      {/* Bottom Cinematic Flowing Blue Silk Waves */}
      <div className="ff-contact-waves-wrap relative z-0 mt-4 w-full">
        <ContactWavesCanvas />
      </div>
    </motion.div>
  );
}
