import { useState, type ReactNode, type InputHTMLAttributes } from "react";
import { motion } from "framer-motion";
import { ChevronDown, Plus, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { FocusFlowLogo } from "@/components/hero/FocusFlowNavbar";

export function Logo() {
  return <FocusFlowLogo />;
}

export function Field({
  label,
  required,
  children,
  className,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("flex flex-col gap-1.5", className)}>
      <span className="text-sm font-semibold text-foreground">
        {label}
        {required && <span className="text-brand"> *</span>}
      </span>
      {children}
    </label>
  );
}

const fieldCls =
  "h-12 w-full rounded-[14px] border border-[rgba(220,230,248,0.7)] bg-[rgba(255,255,255,0.72)] px-4 text-[15px] text-slate-900 backdrop-blur-md shadow-[0_4px_14px_rgba(30,82,219,0.03),inset_0_1px_1px_rgba(255,255,255,0.9)] outline-hidden transition-all placeholder:text-slate-400 hover:bg-white/85 focus:border-[#2e75ff] focus:bg-white focus:ring-4 focus:ring-[#2e75ff]/15";

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(fieldCls, props.className)} />;
}

export function SelectInput({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(fieldCls, "appearance-none pr-10")}
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  );
}

export function Chips({
  items,
  onChange,
  placeholder = "Add",
}: {
  items: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const t = draft.trim();
    if (t && !items.includes(t)) onChange([...items, t]);
    setDraft("");
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((it) => (
        <motion.span
          layout
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          key={it}
          className="inline-flex items-center gap-1.5 rounded-full border border-brand/20 bg-brand/10 px-3 py-1.5 text-sm font-medium text-brand-deep"
        >
          {it}
          <button
            type="button"
            aria-label={`Remove ${it}`}
            onClick={() => onChange(items.filter((x) => x !== it))}
            className="rounded-full hover:bg-brand/20"
          >
            <X className="size-3.5" />
          </button>
        </motion.span>
      ))}
      <span className="glass-soft inline-flex items-center gap-1 rounded-full border-dashed pl-3 pr-1">
        <Plus className="size-3.5 text-brand" />
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          onBlur={add}
          placeholder={placeholder}
          className="w-28 bg-transparent py-1.5 text-sm outline-hidden placeholder:text-muted-foreground"
        />
      </span>
    </div>
  );
}

export function SelectCard({
  selected,
  onClick,
  icon,
  label,
}: {
  selected: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
}) {
  return (
    <motion.button
      type="button"
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={cn(
        "glass-soft relative flex flex-col items-start gap-3 rounded-2xl p-4 text-left transition-all",
        selected
          ? "border-[#2e75ff]! bg-[#2e75ff]/8! ring-2 ring-[#2e75ff]/25"
          : "hover:-translate-y-[1px] hover:bg-white/70",
      )}
    >
      <span
        className={cn(
          "grid size-10 place-items-center rounded-xl transition-colors",
          selected
            ? "bg-brand-gradient text-primary-foreground"
            : "bg-ice text-brand-deep",
        )}
      >
        {icon}
      </span>
      <span className="text-sm font-semibold text-foreground">{label}</span>
      {selected && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-3 right-3 grid size-5 place-items-center rounded-full bg-brand text-primary-foreground"
        >
          <Check className="size-3" />
        </motion.span>
      )}
    </motion.button>
  );
}

export function Toggle({
  on,
  onClick,
  label,
}: {
  on: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full px-4 py-2 text-sm font-medium transition-all",
        on
          ? "bg-brand-gradient text-primary-foreground shadow-md shadow-brand/25"
          : "glass-soft text-foreground hover:-translate-y-[1px] hover:bg-white/70",
      )}
    >
      {label}
    </button>
  );
}
