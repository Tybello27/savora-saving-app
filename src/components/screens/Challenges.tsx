"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Search } from "lucide-react";
import { useApp } from "@/lib/store";
import { useNav } from "@/lib/nav";
import { formatNaira, gradients, pct, sumDeposits, templateMeta } from "@/lib/format";
import { Card, EmptyState, ProgressBar, StatusBadge, PriorityBadge } from "@/components/ui";
import Header from "@/components/Header";

const filters = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "in_progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
  { key: "paused", label: "Paused" },
  { key: "archived", label: "Archived" },
];

export default function Challenges() {
  const { data } = useApp();
  const { go, setSearchOpen } = useNav();
  const [filter, setFilter] = useState("all");

  const list = data.challenges.filter((c) => (filter === "all" ? true : c.status === filter));

  return (
    <div className="space-y-4">
      <Header
        title="Challenges"
        right={
          <button
            onClick={() => setSearchOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-full card-flat"
          >
            <Search className="h-5 w-5" />
          </button>
        }
      />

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

      {list.length === 0 ? (
        <EmptyState
          emoji="🎯"
          title="No challenges here yet"
          subtitle="Start a new savings challenge and begin your journey to consistent saving."
          action={
            <button onClick={() => go("create")} className="rounded-full brand-gradient px-6 py-3 text-sm font-bold text-white">
              Create Challenge
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {list.map((c, i) => {
            const saved = sumDeposits(data.deposits, c.id);
            const p = pct(saved, c.goalAmount);
            const meta = templateMeta[c.template];
            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <Card className="p-4" onClick={() => go("detail", c.id)}>
                  <div className="flex items-start gap-3">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl"
                      style={{ background: gradients[c.color] || gradients.emerald }}
                    >
                      {meta.emoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-[15px] font-bold">{c.name}</p>
                        <span className="text-sm font-bold text-emerald-500">{p}%</span>
                      </div>
                      <p className="text-[11px] text-soft">{meta.label}</p>
                      <div className="mt-2">
                        <ProgressBar value={p} />
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs font-semibold">
                          {formatNaira(saved, true)}{" "}
                          <span className="text-soft font-normal">/ {formatNaira(c.goalAmount, true)}</span>
                        </span>
                        <div className="flex gap-1.5">
                          <PriorityBadge priority={c.priority} />
                          <StatusBadge status={c.status} />
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      <button
        onClick={() => go("create")}
        className="fixed bottom-24 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full brand-gradient text-white shadow-xl shadow-emerald-600/40 active:scale-95 transition sm:right-[calc(50%-13rem)]"
        aria-label="Create challenge"
      >
        <Plus className="h-6 w-6" strokeWidth={2.6} />
      </button>
    </div>
  );
}
