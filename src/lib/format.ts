import type { Deposit, TemplateType } from "./types";

export function formatNaira(n: number, compact = false): string {
  if (compact && Math.abs(n) >= 1000) {
    const opts: Intl.NumberFormatOptions = {
      notation: "compact",
      maximumFractionDigits: 1,
    };
    return "₦" + new Intl.NumberFormat("en-NG", opts).format(n);
  }
  return "₦" + new Intl.NumberFormat("en-NG").format(Math.round(n));
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
  });
}

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(iso);
}

export function todayISO(): string {
  return new Date().toISOString();
}

export function dateKey(iso: string): string {
  return new Date(iso).toISOString().slice(0, 10);
}

export function sumDeposits(deposits: Deposit[], challengeId?: string): number {
  return deposits
    .filter((d) => (challengeId ? d.challengeId === challengeId : true))
    .reduce((a, b) => a + b.amount, 0);
}

/** Compute the current consecutive-day saving streak across all deposits. */
export function computeStreak(deposits: Deposit[]): number {
  if (deposits.length === 0) return 0;
  const days = new Set(deposits.map((d) => dateKey(d.date)));
  let streak = 0;
  const cursor = new Date();
  // allow streak to count if a deposit was made today or yesterday
  if (!days.has(cursor.toISOString().slice(0, 10))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!days.has(cursor.toISOString().slice(0, 10))) return 0;
  }
  for (;;) {
    const key = cursor.toISOString().slice(0, 10);
    if (days.has(key)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else break;
  }
  return streak;
}

export function pct(saved: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.min(100, Math.round((saved / goal) * 100));
}

export const templateMeta: Record<
  TemplateType,
  { label: string; emoji: string; blurb: string; color: string; category: string }
> = {
  "52_week": {
    label: "52-Week Challenge",
    emoji: "📅",
    blurb: "Save a growing amount each week for a year.",
    color: "emerald",
    category: "Long term",
  },
  daily: {
    label: "Daily Savings",
    emoji: "☀️",
    blurb: "Build a habit with small daily deposits.",
    color: "mint",
    category: "Habit",
  },
  weekly: {
    label: "Weekly Savings",
    emoji: "🗓️",
    blurb: "Consistent weekly saving challenge.",
    color: "teal",
    category: "Habit",
  },
  monthly: {
    label: "Monthly Savings",
    emoji: "🌙",
    blurb: "Set aside a fixed amount monthly.",
    color: "forest",
    category: "Habit",
  },
  no_spend: {
    label: "No-Spend Challenge",
    emoji: "🚫",
    blurb: "Track no-spend days and stash the savings.",
    color: "gold",
    category: "Discipline",
  },
  vacation: {
    label: "Vacation Fund",
    emoji: "🏝️",
    blurb: "Save up for your dream getaway.",
    color: "ocean",
    category: "Goal",
  },
  emergency: {
    label: "Emergency Fund",
    emoji: "🛡️",
    blurb: "Build a safety net for rainy days.",
    color: "forest",
    category: "Safety",
  },
  custom: {
    label: "Custom Challenge",
    emoji: "✨",
    blurb: "Create a savings challenge your way.",
    color: "violet",
    category: "Custom",
  },
};

export const gradients: Record<string, string> = {
  emerald: "linear-gradient(135deg,#34d399,#059669)",
  mint: "linear-gradient(135deg,#6ee7b7,#10b981)",
  teal: "linear-gradient(135deg,#2dd4bf,#0d9488)",
  forest: "linear-gradient(135deg,#10b981,#065f46)",
  gold: "linear-gradient(135deg,#fbe6b3,#f5b942)",
  ocean: "linear-gradient(135deg,#38bdf8,#0ea5e9)",
  violet: "linear-gradient(135deg,#a78bfa,#7c3aed)",
};

export function statusMeta(status: string): { label: string; className: string } {
  switch (status) {
    case "active":
      return { label: "Active", className: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300" };
    case "in_progress":
      return { label: "In Progress", className: "bg-sky-500/15 text-sky-600 dark:text-sky-300" };
    case "completed":
      return { label: "Completed", className: "bg-emerald-600/20 text-emerald-700 dark:text-emerald-300" };
    case "paused":
      return { label: "Paused", className: "bg-amber-500/15 text-amber-600 dark:text-amber-300" };
    case "missed":
      return { label: "Missed Deposit", className: "bg-rose-500/15 text-rose-600 dark:text-rose-300" };
    case "archived":
      return { label: "Archived", className: "bg-slate-500/15 text-slate-500 dark:text-slate-300" };
    default:
      return { label: status, className: "bg-slate-500/15 text-slate-500" };
  }
}

export function priorityMeta(p: string): { label: string; className: string } {
  switch (p) {
    case "high":
      return { label: "High", className: "bg-rose-500/15 text-rose-600 dark:text-rose-300" };
    case "medium":
      return { label: "Medium", className: "bg-amber-500/15 text-amber-600 dark:text-amber-300" };
    default:
      return { label: "Low", className: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300" };
  }
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}
