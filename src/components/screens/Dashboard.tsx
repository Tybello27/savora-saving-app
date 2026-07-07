"use client";

import { motion } from "framer-motion";
import {
  Bell,
  Search,
  Flame,
  Wallet,
  Trophy,
  CalendarDays,
  PieChart,
  Plus,
  History,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";
import { useApp } from "@/lib/store";
import { useNav } from "@/lib/nav";
import {
  computeStreak,
  formatDay,
  formatNaira,
  gradients,
  pct,
  sumDeposits,
  templateMeta,
} from "@/lib/format";
import { growthSeries } from "@/lib/analytics";
import { Card, ProgressRing, ProgressBar, SectionTitle } from "@/components/ui";
import { GrowthChart } from "@/components/charts";

const quotes = [
  "The future is created by what you do today.",
  "Do not save what is left after spending; spend what is left after saving.",
  "A part of all you earn is yours to keep.",
  "Small daily savings become big yearly wins.",
];

export default function Dashboard() {
  const { data, totalSaved } = useApp();
  const { go, openDeposit, setNotifOpen, setSearchOpen } = useNav();

  const total = totalSaved();
  const totalGoal = data.challenges.reduce((a, c) => a + c.goalAmount, 0);
  const active = data.challenges.filter((c) => c.status === "active" || c.status === "in_progress");
  const streak = computeStreak(data.deposits);

  const now = new Date();
  const monthly = data.deposits
    .filter((d) => {
      const t = new Date(d.date);
      return t.getMonth() === now.getMonth() && t.getFullYear() === now.getFullYear();
    })
    .reduce((a, c) => a + c.amount, 0);

  const growth = growthSeries(data.deposits, 6);
  const overall = pct(total, totalGoal);
  const unread = data.reminders.filter((r) => !r.done).length + 2;

  const upcoming = [...data.reminders]
    .filter((r) => !r.done)
    .sort((a, b) => +new Date(a.date) - +new Date(b.date))
    .slice(0, 3);

  const recent = data.deposits.slice(0, 4);
  const unlocked = data.achievements.filter((a) => a.unlocked);
  const quote = quotes[new Date().getDate() % quotes.length];

  const quickActions = [
    { label: "Add Deposit", icon: Plus, action: () => openDeposit() },
    { label: "Create", icon: Trophy, action: () => go("create") },
    { label: "Calendar", icon: CalendarDays, action: () => go("calendar") },
    { label: "Analytics", icon: PieChart, action: () => go("stats") },
    { label: "Active", icon: Wallet, action: () => go("challenges") },
    { label: "History", icon: History, action: () => go("timeline") },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting header */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <p className="text-sm text-soft">Welcome back,</p>
          <h1 className="text-2xl font-extrabold tracking-tight">{data.user.name} 👋</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSearchOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-full card-flat active:scale-95 transition"
          >
            <Search className="h-5 w-5" />
          </button>
          <button
            onClick={() => setNotifOpen(true)}
            className="relative flex h-10 w-10 items-center justify-center rounded-full card-flat active:scale-95 transition"
          >
            <Bell className="h-5 w-5" />
            {unread > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-bold text-emerald-900">
                {unread}
              </span>
            )}
          </button>
          <button onClick={() => go("profile")} className="h-10 w-10 overflow-hidden rounded-full brand-gradient text-white shadow">
            <span className="flex h-full w-full items-center justify-center text-sm font-bold">T</span>
          </button>
        </div>
      </div>

      {/* Total Savings hero */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[2rem] brand-gradient p-6 text-white shadow-xl shadow-emerald-700/25"
      >
        <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full bg-white/10" />
        <div className="absolute -bottom-12 -left-6 h-36 w-36 rounded-full bg-white/10" />
        <div className="relative flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-emerald-50/90">Total Savings</p>
            <p className="mt-1 text-4xl font-extrabold tracking-tight">{formatNaira(total)}</p>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <ArrowUpRight className="h-3.5 w-3.5" />
              {formatNaira(monthly, true)} this month
            </div>
          </div>
          <ProgressRing value={overall} size={92} stroke={10} trackClass="text-white/25" gradientId="heroRing">
            <span className="text-xl font-extrabold">{overall}%</span>
            <span className="text-[10px] text-emerald-50/90">of goal</span>
          </ProgressRing>
        </div>
      </motion.div>

      {/* Stat row */}
      <div className="grid grid-cols-3 gap-3">
        <StatMini icon={<Trophy className="h-4 w-4" />} label="Active" value={String(active.length)} sub="challenges" />
        <StatMini icon={<Wallet className="h-4 w-4" />} label="Monthly" value={formatNaira(monthly, true)} sub="saved" />
        <StatMini icon={<Flame className="h-4 w-4 text-gold" />} label="Streak" value={`${streak}`} sub="days" />
      </div>

      {/* Quick actions */}
      <div>
        <SectionTitle title="Quick Actions" />
        <div className="grid grid-cols-3 gap-3">
          {quickActions.map((qa) => (
            <motion.button
              key={qa.label}
              whileTap={{ scale: 0.95 }}
              onClick={qa.action}
              className="card flex flex-col items-center gap-2 rounded-2xl py-4"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl brand-gradient-soft text-emerald-600 dark:text-emerald-300">
                <qa.icon className="h-5 w-5" />
              </span>
              <span className="text-xs font-semibold">{qa.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Savings growth analytics */}
      <Card className="p-5">
        <SectionTitle
          title="Savings Growth"
          action={
            <button onClick={() => go("stats")} className="text-xs font-semibold text-emerald-500">
              View all
            </button>
          }
        />
        <GrowthChart data={growth} />
      </Card>

      {/* Goal progress / challenge summaries */}
      <div>
        <SectionTitle
          title="Savings Goal Progress"
          action={
            <button onClick={() => go("challenges")} className="text-xs font-semibold text-emerald-500">
              See all
            </button>
          }
        />
        <div className="space-y-3">
          {active.slice(0, 3).map((c) => {
            const saved = sumDeposits(data.deposits, c.id);
            const p = pct(saved, c.goalAmount);
            const meta = templateMeta[c.template];
            return (
              <Card key={c.id} className="p-4" onClick={() => go("detail", c.id)}>
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-2xl text-lg"
                    style={{ background: gradients[c.color] || gradients.emerald }}
                  >
                    {meta.emoji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="truncate text-sm font-bold">{c.name}</p>
                      <span className="text-xs font-bold text-emerald-500">{p}%</span>
                    </div>
                    <div className="mt-1.5">
                      <ProgressBar value={p} />
                    </div>
                    <div className="mt-1.5 flex justify-between text-[11px] text-soft">
                      <span>{formatNaira(saved, true)} saved</span>
                      <span>Goal {formatNaira(c.goalAmount, true)}</span>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Upcoming reminders */}
      <div>
        <SectionTitle title="Upcoming Deposit Reminders" />
        <Card className="divide-y divide-[var(--border)] p-1">
          {upcoming.map((r) => {
            const ch = data.challenges.find((c) => c.id === r.challengeId);
            return (
              <div key={r.id} className="flex items-center gap-3 p-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl brand-gradient-soft text-emerald-600 dark:text-emerald-300">
                  <CalendarDays className="h-5 w-5" />
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{r.title}</p>
                  <p className="text-[11px] text-soft">{ch?.name}</p>
                </div>
                <span className="rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">
                  {formatDay(r.date)}
                </span>
              </div>
            );
          })}
        </Card>
      </div>

      {/* Motivational quote */}
      <div className="relative overflow-hidden rounded-3xl bg-emerald-900 p-5 text-emerald-50 dark:bg-[#0a1f17]">
        <span className="absolute right-4 top-2 text-6xl font-serif text-emerald-700/40">”</span>
        <p className="relative max-w-[85%] text-[15px] font-semibold leading-snug">{quote}</p>
      </div>

      {/* Recent deposits */}
      <div>
        <SectionTitle
          title="Recent Deposits"
          action={
            <button onClick={() => go("timeline")} className="text-xs font-semibold text-emerald-500">
              History
            </button>
          }
        />
        <Card className="divide-y divide-[var(--border)] p-1">
          {recent.map((d) => {
            const ch = data.challenges.find((c) => c.id === d.challengeId);
            return (
              <div key={d.id} className="flex items-center gap-3 p-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-300">
                  <Wallet className="h-5 w-5" />
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{ch?.name}</p>
                  <p className="text-[11px] text-soft">{d.note} · {formatDay(d.date)}</p>
                </div>
                <span className="text-sm font-bold text-emerald-500">+{formatNaira(d.amount, true)}</span>
              </div>
            );
          })}
        </Card>
      </div>

      {/* Achievements preview */}
      <div>
        <SectionTitle
          title="Achievements"
          action={
            <button onClick={() => go("profile")} className="flex items-center text-xs font-semibold text-emerald-500">
              All <ChevronRight className="h-3 w-3" />
            </button>
          }
        />
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
          {unlocked.map((a) => (
            <div key={a.key} className="card flex w-24 shrink-0 flex-col items-center gap-1 rounded-2xl p-3 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full gold-gradient text-2xl shadow">
                {a.emoji}
              </span>
              <span className="text-[10px] font-semibold leading-tight">{a.title}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatMini({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <Card className="p-3.5">
      <div className="flex items-center gap-1.5 text-soft">
        {icon}
        <span className="text-[11px] font-semibold">{label}</span>
      </div>
      <p className="mt-1.5 text-lg font-extrabold leading-none">{value}</p>
      <p className="text-[10px] text-soft">{sub}</p>
    </Card>
  );
}
