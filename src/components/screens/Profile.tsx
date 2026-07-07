"use client";

import { useState } from "react";
import { Moon, Sun, Flame, Award, Clock, ChevronRight, RefreshCw, Pencil } from "lucide-react";
import { useApp } from "@/lib/store";
import { useNav } from "@/lib/nav";
import { computeStreak, formatNaira, relativeTime, sumDeposits } from "@/lib/format";
import { Card, SectionTitle } from "@/components/ui";
import Header from "@/components/Header";

export default function Profile() {
  const { data, theme, toggleTheme, totalSaved, setUserName, resetData } = useApp();
  const { go, setNotifOpen } = useNav();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(data.user.name);

  const streak = computeStreak(data.deposits);
  const totalBadges = data.achievements.filter((a) => a.unlocked).length;
  const total = totalSaved();

  return (
    <div className="space-y-5 pb-4">
      <Header
        title="Profile & Settings"
        right={
          <button onClick={toggleTheme} className="flex h-9 w-9 items-center justify-center rounded-full card-flat">
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        }
      />

      {/* profile card */}
      <div className="relative overflow-hidden rounded-[2rem] bg-emerald-900 p-6 text-emerald-50 dark:bg-[#0a1f17]">
        <div className="absolute -right-6 -top-8 h-32 w-32 rounded-full bg-emerald-600/30" />
        <div className="relative flex flex-col items-center text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full brand-gradient text-3xl font-extrabold text-white shadow-lg">
            {data.user.name.slice(0, 1)}
          </div>
          {editing ? (
            <div className="mt-3 flex items-center gap-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-xl bg-white/10 px-3 py-1.5 text-center text-lg font-bold outline-none"
              />
              <button
                onClick={() => {
                  setUserName(name.trim() || "Toyyibah");
                  setEditing(false);
                }}
                className="rounded-xl bg-emerald-500 px-3 py-1.5 text-sm font-semibold"
              >
                Save
              </button>
            </div>
          ) : (
            <button onClick={() => setEditing(true)} className="mt-3 flex items-center gap-1.5">
              <h2 className="text-xl font-extrabold">{data.user.name}</h2>
              <Pencil className="h-3.5 w-3.5 opacity-70" />
            </button>
          )}
          <p className="text-xs text-emerald-200">{data.user.tier}</p>
          <p className="mt-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
            {formatNaira(total)} total saved
          </p>
        </div>
      </div>

      {/* statistics */}
      <div>
        <SectionTitle title="Statistics" />
        <div className="grid grid-cols-2 gap-3">
          <Card className="flex items-center gap-3 p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold/20 text-gold">
              <Flame className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] text-soft">Savings Streak</p>
              <p className="text-lg font-extrabold">{streak} days</p>
            </div>
          </Card>
          <Card className="flex items-center gap-3 p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl brand-gradient-soft text-emerald-500">
              <Award className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] text-soft">Total Badges</p>
              <p className="text-lg font-extrabold">{totalBadges}</p>
            </div>
          </Card>
        </div>
      </div>

      {/* recent activity */}
      <Card className="p-4" onClick={() => go("timeline")}>
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-500">
            <Clock className="h-5 w-5" />
          </span>
          <div className="flex-1">
            <p className="text-sm font-bold">Recent Activity</p>
            <p className="text-[11px] text-soft">{data.activity[0]?.detail ?? "No activity yet"}</p>
          </div>
          <ChevronRight className="h-5 w-5 text-soft" />
        </div>
      </Card>

      {/* badges */}
      <div>
        <SectionTitle
          title="Badges & Achievements"
          action={
            <span className="text-xs font-semibold text-emerald-500">
              {totalBadges}/{data.achievements.length} Unlocked
            </span>
          }
        />
        <div className="grid grid-cols-3 gap-3">
          {data.achievements.map((a) => (
            <Card
              key={a.key}
              className={`flex flex-col items-center gap-1.5 p-4 text-center ${a.unlocked ? "" : "opacity-55"}`}
            >
              <span
                className={`flex h-14 w-14 items-center justify-center rounded-full text-2xl ${
                  a.unlocked ? "gold-gradient shadow" : "bg-emerald-500/10 grayscale"
                }`}
              >
                {a.unlocked ? a.emoji : "🔒"}
              </span>
              <span className="text-[11px] font-bold leading-tight">{a.title}</span>
              <span className="text-[9px] text-soft leading-tight">
                {a.unlocked ? "Unlocked" : a.description}
              </span>
            </Card>
          ))}
        </div>
      </div>

      {/* settings */}
      <div>
        <SectionTitle title="Settings" />
        <Card className="divide-y divide-[var(--border)] p-1">
          <Row icon={<Moon className="h-4 w-4" />} label="Dark Mode" onClick={toggleTheme} right={
            <span className={`relative h-6 w-11 rounded-full transition ${theme === "dark" ? "bg-emerald-500" : "bg-slate-300"}`}>
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${theme === "dark" ? "left-[22px]" : "left-0.5"}`} />
            </span>
          } />
          <Row icon={<Clock className="h-4 w-4" />} label="Notifications" onClick={() => setNotifOpen(true)} />
          <Row icon={<RefreshCw className="h-4 w-4" />} label="Reset sample data" onClick={resetData} danger />
        </Card>
      </div>

      <p className="pb-2 text-center text-[11px] text-soft">Savora · v1.0 · Your journey to consistent saving</p>
    </div>
  );
}

function Row({
  icon,
  label,
  onClick,
  right,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  right?: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 p-3.5">
      <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${danger ? "bg-rose-500/12 text-rose-500" : "bg-emerald-500/12 text-emerald-500"}`}>
        {icon}
      </span>
      <span className={`flex-1 text-left text-sm font-semibold ${danger ? "text-rose-500" : ""}`}>{label}</span>
      {right ?? <ChevronRight className="h-4 w-4 text-soft" />}
    </button>
  );
}
