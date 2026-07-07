"use client";

import { useMemo, useState } from "react";
import { Wallet, Flag, Trophy, Bell, Award, Plus, Activity } from "lucide-react";
import { useApp } from "@/lib/store";
import { formatNaira, relativeTime } from "@/lib/format";
import type { ActivityItem } from "@/lib/types";
import { Card, EmptyState } from "@/components/ui";
import Header from "@/components/Header";

const filters = [
  { key: "all", label: "All" },
  { key: "deposit", label: "Deposits" },
  { key: "milestone", label: "Milestones" },
  { key: "goal", label: "Goals" },
  { key: "achievement", label: "Rewards" },
  { key: "reminder", label: "Reminders" },
];

function iconFor(t: ActivityItem["type"]) {
  switch (t) {
    case "deposit":
      return { icon: <Wallet className="h-4 w-4" />, cls: "bg-emerald-500/12 text-emerald-500" };
    case "milestone":
      return { icon: <Flag className="h-4 w-4" />, cls: "bg-sky-500/15 text-sky-500" };
    case "goal":
      return { icon: <Trophy className="h-4 w-4" />, cls: "bg-violet-500/15 text-violet-500" };
    case "achievement":
      return { icon: <Award className="h-4 w-4" />, cls: "bg-gold/20 text-gold" };
    case "reminder":
      return { icon: <Bell className="h-4 w-4" />, cls: "bg-amber-500/15 text-amber-500" };
    case "challenge_created":
      return { icon: <Plus className="h-4 w-4" />, cls: "bg-emerald-500/12 text-emerald-500" };
    default:
      return { icon: <Activity className="h-4 w-4" />, cls: "bg-slate-500/15 text-slate-500" };
  }
}

export default function Timeline() {
  const { data } = useApp();
  const [filter, setFilter] = useState("all");

  const items = useMemo(
    () =>
      [...data.activity]
        .sort((a, b) => +new Date(b.date) - +new Date(a.date))
        .filter((a) => (filter === "all" ? true : a.type === filter)),
    [data.activity, filter]
  );

  return (
    <div className="space-y-4">
      <Header title="Savings Timeline" back="home" />

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
              filter === f.key ? "brand-gradient text-white shadow" : "card-flat text-soft"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <EmptyState emoji="🕓" title="Nothing here yet" subtitle="Your savings activity will appear here as you make progress." />
      ) : (
        <div className="relative space-y-3 pl-6">
          <span className="absolute left-[11px] top-2 bottom-2 w-px bg-[var(--border)]" />
          {items.map((a) => {
            const { icon, cls } = iconFor(a.type);
            return (
              <div key={a.id} className="relative">
                <span className={`absolute -left-6 top-3 flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-[var(--bg)] ${cls}`}>
                  {icon}
                </span>
                <Card className="p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold">{a.title}</p>
                    {a.amount ? (
                      <span className="text-sm font-bold text-emerald-500">+{formatNaira(a.amount, true)}</span>
                    ) : null}
                  </div>
                  <p className="text-[11px] text-soft">{a.detail}</p>
                  <p className="mt-1 text-[10px] text-soft">{relativeTime(a.date)}</p>
                </Card>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
