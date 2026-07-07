"use client";

import { Bell, CheckCircle2, Wallet, Trophy, Flag } from "lucide-react";
import { useApp } from "@/lib/store";
import { useNav } from "@/lib/nav";
import { formatDay, relativeTime } from "@/lib/format";
import { Sheet } from "@/components/ui";

export default function Notifications() {
  const { data, toggleReminder } = useApp();
  const { notifOpen, setNotifOpen } = useNav();

  const reminders = [...data.reminders].sort((a, b) => +new Date(a.date) - +new Date(b.date));
  const celebrations = data.activity.filter((a) => a.type === "milestone" || a.type === "goal" || a.type === "achievement").slice(0, 5);

  return (
    <Sheet open={notifOpen} onClose={() => setNotifOpen(false)} title="Notifications">
      <div className="space-y-5">
        <section>
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-soft">Deposit Reminders</p>
          <div className="space-y-2">
            {reminders.map((r) => {
              const ch = data.challenges.find((c) => c.id === r.challengeId);
              return (
                <button
                  key={r.id}
                  onClick={() => toggleReminder(r.id)}
                  className="flex w-full items-center gap-3 rounded-2xl card-flat p-3 text-left"
                >
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${r.done ? "bg-emerald-500/12 text-emerald-500" : "bg-gold/20 text-gold"}`}>
                    {r.done ? <CheckCircle2 className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
                  </span>
                  <div className="flex-1">
                    <p className={`text-sm font-semibold ${r.done ? "line-through text-soft" : ""}`}>{r.title}</p>
                    <p className="text-[11px] text-soft">{ch?.name} · {formatDay(r.date)}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-soft">Celebrations 🎉</p>
          <div className="space-y-2">
            {celebrations.map((a) => (
              <div key={a.id} className="flex items-center gap-3 rounded-2xl card-flat p-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl gold-gradient text-emerald-900">
                  {a.type === "goal" ? <Trophy className="h-5 w-5" /> : a.type === "milestone" ? <Flag className="h-5 w-5" /> : <Wallet className="h-5 w-5" />}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{a.title}</p>
                  <p className="text-[11px] text-soft">{a.detail} · {relativeTime(a.date)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </Sheet>
  );
}
