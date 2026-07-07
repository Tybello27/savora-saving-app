"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Wallet, Bell, Flag, Trophy } from "lucide-react";
import { useApp } from "@/lib/store";
import { dateKey, formatDate, formatNaira } from "@/lib/format";
import { Card } from "@/components/ui";
import Header from "@/components/Header";

const WD = ["S", "M", "T", "W", "T", "F", "S"];

type Ev = { type: "deposit" | "reminder" | "milestone" | "goal"; label: string; sub: string };

export default function CalendarScreen() {
  const { data } = useApp();
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selected, setSelected] = useState(dateKey(new Date().toISOString()));

  const eventsByDay = useMemo(() => {
    const map: Record<string, Ev[]> = {};
    const add = (k: string, e: Ev) => {
      (map[k] = map[k] || []).push(e);
    };
    data.deposits.forEach((d) => {
      const ch = data.challenges.find((c) => c.id === d.challengeId);
      add(dateKey(d.date), { type: "deposit", label: `+${formatNaira(d.amount, true)}`, sub: ch?.name ?? "Deposit" });
    });
    data.reminders.forEach((r) => {
      const ch = data.challenges.find((c) => c.id === r.challengeId);
      add(dateKey(r.date), { type: "reminder", label: r.title, sub: ch?.name ?? "Reminder" });
    });
    data.challenges.forEach((c) => {
      c.milestones.forEach((m) => {
        if (m.achieved && m.achievedDate) {
          add(dateKey(m.achievedDate), { type: m.targetPct >= 100 ? "goal" : "milestone", label: m.label, sub: c.name });
        }
      });
      if (c.status === "completed") {
        add(dateKey(c.targetDate), { type: "goal", label: "Goal completion target", sub: c.name });
      }
    });
    return map;
  }, [data]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const selectedEvents = eventsByDay[selected] || [];

  const iconFor = (t: Ev["type"]) =>
    t === "deposit" ? <Wallet className="h-4 w-4" /> : t === "reminder" ? <Bell className="h-4 w-4" /> : t === "goal" ? <Trophy className="h-4 w-4" /> : <Flag className="h-4 w-4" />;

  return (
    <div className="space-y-5">
      <Header title="Calendar" back="home" />

      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <button
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            className="flex h-8 w-8 items-center justify-center rounded-full card-flat"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <p className="text-sm font-bold">
            {cursor.toLocaleDateString("en-NG", { month: "long", year: "numeric" })}
          </p>
          <button
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            className="flex h-8 w-8 items-center justify-center rounded-full card-flat"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {WD.map((d, i) => (
            <span key={i} className="py-1 text-[10px] font-semibold text-soft">
              {d}
            </span>
          ))}
          {cells.map((d, i) => {
            if (d === null) return <span key={i} />;
            const key = new Date(year, month, d).toISOString().slice(0, 10);
            const evs = eventsByDay[key] || [];
            const isSel = key === selected;
            const isToday = key === dateKey(new Date().toISOString());
            return (
              <button
                key={i}
                onClick={() => setSelected(key)}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-2xl text-xs font-semibold transition ${
                  isSel ? "brand-gradient text-white" : isToday ? "border border-emerald-500 text-emerald-500" : ""
                }`}
              >
                {d}
                {evs.length > 0 && (
                  <span className="mt-0.5 flex gap-0.5">
                    {evs.slice(0, 3).map((e, j) => (
                      <span
                        key={j}
                        className={`h-1 w-1 rounded-full ${
                          isSel ? "bg-white" : e.type === "deposit" ? "bg-emerald-500" : e.type === "reminder" ? "bg-gold" : e.type === "goal" ? "bg-violet-500" : "bg-sky-500"
                        }`}
                      />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </Card>

      <div>
        <p className="mb-2 px-1 text-[15px] font-bold">{formatDate(selected)}</p>
        {selectedEvents.length === 0 ? (
          <Card className="p-6 text-center text-sm text-soft">No events on this day.</Card>
        ) : (
          <div className="space-y-2">
            {selectedEvents.map((e, i) => (
              <Card key={i} className="flex items-center gap-3 p-3.5">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    e.type === "deposit"
                      ? "bg-emerald-500/12 text-emerald-500"
                      : e.type === "reminder"
                      ? "bg-gold/20 text-gold"
                      : e.type === "goal"
                      ? "bg-violet-500/15 text-violet-500"
                      : "bg-sky-500/15 text-sky-500"
                  }`}
                >
                  {iconFor(e.type)}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{e.label}</p>
                  <p className="text-[11px] text-soft capitalize">{e.type} · {e.sub}</p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* legend */}
      <div className="flex flex-wrap justify-center gap-4 text-[11px] text-soft">
        <Legend color="bg-emerald-500" label="Deposit" />
        <Legend color="bg-gold" label="Reminder" />
        <Legend color="bg-sky-500" label="Milestone" />
        <Legend color="bg-violet-500" label="Goal" />
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-full ${color}`} />
      {label}
    </span>
  );
}
