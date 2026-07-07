import type { AppData, Deposit } from "./types";
import { sumDeposits } from "./format";

function monthLabel(d: Date) {
  return d.toLocaleDateString("en-NG", { month: "short" });
}

/** Cumulative savings growth over the last N months. */
export function growthSeries(deposits: Deposit[], months = 6) {
  const now = new Date();
  const buckets: { label: string; start: Date; end: Date }[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    buckets.push({ label: monthLabel(start), start, end });
  }
  let cum = 0;
  return buckets.map((b) => {
    const inMonth = deposits
      .filter((d) => {
        const t = new Date(d.date).getTime();
        return t >= b.start.getTime() && t < b.end.getTime();
      })
      .reduce((a, c) => a + c.amount, 0);
    cum += inMonth;
    return { label: b.label, value: cum };
  });
}

/** Per-month deposits (non-cumulative). */
export function monthlySeries(deposits: Deposit[], months = 6) {
  const now = new Date();
  const out: { label: string; value: number }[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const total = deposits
      .filter((d) => {
        const t = new Date(d.date).getTime();
        return t >= start.getTime() && t < end.getTime();
      })
      .reduce((a, c) => a + c.amount, 0);
    out.push({ label: monthLabel(start), value: total });
  }
  return out;
}

/** Deposits per weekday for the current week (Sun..Sat). */
export function weeklySeries(deposits: Deposit[]) {
  const labels = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  const now = new Date();
  const day = now.getDay();
  const weekStart = new Date(now);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(now.getDate() - day);
  const totals = new Array(7).fill(0);
  deposits.forEach((d) => {
    const t = new Date(d.date);
    if (t >= weekStart) {
      totals[t.getDay()] += d.amount;
    }
  });
  return labels.map((label, i) => ({ label, value: totals[i] }));
}

export function yearlySeries(deposits: Deposit[]) {
  const byYear: Record<string, number> = {};
  deposits.forEach((d) => {
    const y = new Date(d.date).getFullYear().toString();
    byYear[y] = (byYear[y] || 0) + d.amount;
  });
  const years = Object.keys(byYear).sort();
  if (years.length === 0) {
    return [{ label: new Date().getFullYear().toString(), value: 0 }];
  }
  return years.map((y) => ({ label: y, value: byYear[y] }));
}

/** Savings grouped by challenge (for donut). */
export function byChallenge(data: AppData) {
  return data.challenges
    .map((c) => ({ label: c.name, value: sumDeposits(data.deposits, c.id) }))
    .filter((x) => x.value > 0)
    .sort((a, b) => b.value - a.value);
}

/** Deposit frequency by weekday across all time. */
export function depositFrequency(deposits: Deposit[]) {
  const labels = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  const counts = new Array(7).fill(0);
  deposits.forEach((d) => (counts[new Date(d.date).getDay()] += 1));
  return labels.map((label, i) => ({ label, value: counts[i] }));
}

export function averageWeekly(deposits: Deposit[]) {
  if (deposits.length === 0) return 0;
  const total = deposits.reduce((a, c) => a + c.amount, 0);
  const dates = deposits.map((d) => new Date(d.date).getTime());
  const span = Math.max(1, (Math.max(...dates) - Math.min(...dates)) / (1000 * 60 * 60 * 24 * 7));
  return Math.round(total / span);
}

export function completionRate(data: AppData) {
  if (data.challenges.length === 0) return 0;
  const completed = data.challenges.filter((c) => c.status === "completed").length;
  return Math.round((completed / data.challenges.length) * 100);
}
