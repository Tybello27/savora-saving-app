"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Pencil,
  Pause,
  Play,
  CheckCircle2,
  Archive,
  Trash2,
  Plus,
  Wallet,
  Flag,
} from "lucide-react";
import { useApp } from "@/lib/store";
import { useNav } from "@/lib/nav";
import {
  computeStreak,
  dateKey,
  formatDay,
  formatNaira,
  gradients,
  pct,
  sumDeposits,
  templateMeta,
} from "@/lib/format";
import { Card, ProgressRing, StatusBadge, PriorityBadge } from "@/components/ui";
import Header from "@/components/Header";

const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function ChallengeDetail() {
  const { data, setStatus, deleteChallenge } = useApp();
  const { challengeId, go, openDeposit, openEdit } = useNav();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const challenge = data.challenges.find((c) => c.id === challengeId);

  const deposits = useMemo(
    () => data.deposits.filter((d) => d.challengeId === challengeId),
    [data.deposits, challengeId]
  );

  if (!challenge) {
    return (
      <div className="space-y-4">
        <Header title="Challenge Details" back="challenges" />
        <p className="text-center text-soft">Challenge not found.</p>
      </div>
    );
  }

  const saved = sumDeposits(data.deposits, challenge.id);
  const p = pct(saved, challenge.goalAmount);
  const remaining = Math.max(0, challenge.goalAmount - saved);
  const meta = templateMeta[challenge.template];
  const streak = computeStreak(deposits);

  // calendar for current month
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const depositDays = new Set(deposits.map((d) => dateKey(d.date)));
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const isPaused = challenge.status === "paused";
  const isArchived = challenge.status === "archived";
  const isCompleted = challenge.status === "completed";

  return (
    <div className="space-y-5 pb-4">
      <Header
        title="Challenge Details"
        back="challenges"
        right={
          <button
            onClick={() => openEdit(challenge.id)}
            className="flex h-9 w-9 items-center justify-center rounded-full card-flat"
          >
            <Pencil className="h-4 w-4" />
          </button>
        }
      />

      {/* title card */}
      <Card className="p-5">
        <div className="flex items-center gap-3">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-2xl text-2xl"
            style={{ background: gradients[challenge.color] || gradients.emerald }}
          >
            {meta.emoji}
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-extrabold">{challenge.name}</h2>
            <p className="text-xs text-soft">{meta.label}</p>
          </div>
        </div>
        {challenge.note && <p className="mt-3 text-sm text-soft">{challenge.note}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <StatusBadge status={challenge.status} />
          <PriorityBadge priority={challenge.priority} />
          <span className="rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">
            {challenge.category}
          </span>
        </div>
      </Card>

      {/* progress ring + remaining */}
      <Card className="flex items-center gap-5 p-5">
        <ProgressRing value={p} size={130} stroke={14}>
          <span className="text-2xl font-extrabold">{p}%</span>
          <span className="text-[10px] text-soft">completed</span>
        </ProgressRing>
        <div className="flex-1 space-y-3">
          <div>
            <p className="text-[11px] text-soft">Total Saved</p>
            <p className="text-lg font-extrabold">{formatNaira(saved)}</p>
          </div>
          <div>
            <p className="text-[11px] text-soft">Remaining Goal</p>
            <p className="text-lg font-extrabold text-emerald-500">{formatNaira(remaining)}</p>
          </div>
          <div className="flex gap-4">
            <div>
              <p className="text-[11px] text-soft">Streak</p>
              <p className="text-sm font-bold">🔥 {streak}d</p>
            </div>
            <div>
              <p className="text-[11px] text-soft">Deposits</p>
              <p className="text-sm font-bold">{deposits.length}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* calendar */}
      <Card className="p-5">
        <p className="mb-3 text-sm font-bold">
          {today.toLocaleDateString("en-NG", { month: "long", year: "numeric" })}
        </p>
        <div className="grid grid-cols-7 gap-1 text-center">
          {WD.map((d) => (
            <span key={d} className="py-1 text-[10px] font-semibold text-soft">
              {d.slice(0, 1)}
            </span>
          ))}
          {cells.map((d, i) => {
            if (d === null) return <span key={i} />;
            const key = new Date(year, month, d).toISOString().slice(0, 10);
            const has = depositDays.has(key);
            const isToday = d === today.getDate();
            return (
              <div
                key={i}
                className={`flex aspect-square items-center justify-center rounded-full text-xs font-semibold ${
                  has
                    ? "brand-gradient text-white"
                    : isToday
                    ? "border border-emerald-500 text-emerald-500"
                    : "text-soft"
                }`}
              >
                {has ? "✓" : d}
              </div>
            );
          })}
        </div>
      </Card>

      {/* milestones */}
      <div>
        <p className="mb-2 px-1 text-[15px] font-bold">Milestones</p>
        <Card className="space-y-3 p-4">
          {challenge.milestones.map((m) => (
            <div key={m.id} className="flex items-center gap-3">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full ${
                  m.achieved ? "gold-gradient text-emerald-900" : "bg-emerald-500/12 text-soft"
                }`}
              >
                <Flag className="h-4 w-4" />
              </span>
              <div className="flex-1">
                <p className="text-sm font-semibold">{m.label}</p>
                <p className="text-[11px] text-soft">{m.targetPct}% of goal</p>
              </div>
              {m.achieved ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              ) : (
                <span className="text-[11px] text-soft">Locked</span>
              )}
            </div>
          ))}
        </Card>
      </div>

      {/* recent deposits */}
      <div>
        <p className="mb-2 px-1 text-[15px] font-bold">Recent Deposits</p>
        <Card className="divide-y divide-[var(--border)] p-1">
          {deposits.slice(0, 6).map((d) => (
            <div key={d.id} className="flex items-center gap-3 p-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-300">
                <Wallet className="h-4 w-4" />
              </span>
              <div className="flex-1">
                <p className="text-sm font-semibold">{d.note}</p>
                <p className="text-[11px] text-soft">{formatDay(d.date)}</p>
              </div>
              <span className="text-sm font-bold text-emerald-500">+{formatNaira(d.amount, true)}</span>
            </div>
          ))}
          {deposits.length === 0 && (
            <p className="p-6 text-center text-sm text-soft">No deposits yet.</p>
          )}
        </Card>
      </div>

      {/* actions */}
      <div className="grid grid-cols-2 gap-3">
        {!isArchived && !isCompleted && (
          <button
            onClick={() => setStatus(challenge.id, isPaused ? "active" : "paused")}
            className="card flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold"
          >
            {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            {isPaused ? "Resume" : "Pause"}
          </button>
        )}
        {!isCompleted && (
          <button
            onClick={() => setStatus(challenge.id, "completed")}
            className="card flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold text-emerald-500"
          >
            <CheckCircle2 className="h-4 w-4" /> Complete
          </button>
        )}
        <button
          onClick={() => setStatus(challenge.id, "archived")}
          className="card flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold"
        >
          <Archive className="h-4 w-4" /> Archive
        </button>
        <button
          onClick={() => setConfirmDelete(true)}
          className="card flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold text-rose-500"
        >
          <Trash2 className="h-4 w-4" /> Delete
        </button>
      </div>

      {/* add deposit */}
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={() => openDeposit(challenge.id)}
        className="flex w-full items-center justify-center gap-2 rounded-full brand-gradient py-4 text-sm font-bold text-white shadow-lg shadow-emerald-600/25"
      >
        <Plus className="h-5 w-5" /> Add Deposit
      </motion.button>

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/50" onClick={() => setConfirmDelete(false)} />
          <div className="card relative z-10 w-full max-w-xs rounded-3xl p-5 text-center">
            <p className="text-lg font-bold">Delete challenge?</p>
            <p className="mt-1 text-sm text-soft">This will remove the challenge and its deposits.</p>
            <div className="mt-4 flex gap-3">
              <button
                onClick={() => setConfirmDelete(false)}
                className="flex-1 rounded-full card-flat py-3 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteChallenge(challenge.id);
                  go("challenges");
                }}
                className="flex-1 rounded-full bg-rose-500 py-3 text-sm font-semibold text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
