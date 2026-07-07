"use client";

import { useMemo, useState } from "react";
import { Search as SearchIcon, Wallet, Trophy, Bell, Award } from "lucide-react";
import { useApp } from "@/lib/store";
import { useNav } from "@/lib/nav";
import { formatDay, formatNaira } from "@/lib/format";
import { Sheet } from "@/components/ui";

export default function GlobalSearch() {
  const { data } = useApp();
  const { searchOpen, setSearchOpen, go } = useNav();
  const [q, setQ] = useState("");

  const query = q.trim().toLowerCase();

  const results = useMemo(() => {
    if (!query) return null;
    const challenges = data.challenges.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.category.toLowerCase().includes(query) ||
        c.note.toLowerCase().includes(query)
    );
    const deposits = data.deposits.filter((d) => {
      const ch = data.challenges.find((c) => c.id === d.challengeId);
      return d.note.toLowerCase().includes(query) || ch?.name.toLowerCase().includes(query);
    }).slice(0, 8);
    const reminders = data.reminders.filter((r) => r.title.toLowerCase().includes(query));
    const achievements = data.achievements.filter(
      (a) => a.title.toLowerCase().includes(query) || a.description.toLowerCase().includes(query)
    );
    return { challenges, deposits, reminders, achievements };
  }, [query, data]);

  const close = () => {
    setSearchOpen(false);
    setQ("");
  };

  return (
    <Sheet open={searchOpen} onClose={close} title="Search">
      <div className="mb-4 flex items-center gap-2 rounded-2xl card-flat px-4 py-3">
        <SearchIcon className="h-5 w-5 text-soft" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search challenges, deposits, notes…"
          className="flex-1 bg-transparent text-sm outline-none"
        />
      </div>

      {!results ? (
        <p className="py-10 text-center text-sm text-soft">
          Search across challenges, deposits, goals, reminders, categories and notes.
        </p>
      ) : (
        <div className="space-y-5">
          {results.challenges.length > 0 && (
            <Group title="Challenges">
              {results.challenges.map((c) => (
                <Item
                  key={c.id}
                  icon={<Trophy className="h-4 w-4" />}
                  title={c.name}
                  sub={`${c.category} · Goal ${formatNaira(c.goalAmount, true)}`}
                  onClick={() => {
                    go("detail", c.id);
                    close();
                  }}
                />
              ))}
            </Group>
          )}
          {results.deposits.length > 0 && (
            <Group title="Deposits">
              {results.deposits.map((d) => {
                const ch = data.challenges.find((c) => c.id === d.challengeId);
                return (
                  <Item
                    key={d.id}
                    icon={<Wallet className="h-4 w-4" />}
                    title={`+${formatNaira(d.amount, true)} · ${ch?.name ?? ""}`}
                    sub={`${d.note} · ${formatDay(d.date)}`}
                    onClick={() => {
                      go("timeline");
                      close();
                    }}
                  />
                );
              })}
            </Group>
          )}
          {results.reminders.length > 0 && (
            <Group title="Reminders">
              {results.reminders.map((r) => (
                <Item
                  key={r.id}
                  icon={<Bell className="h-4 w-4" />}
                  title={r.title}
                  sub={formatDay(r.date)}
                  onClick={() => {
                    go("calendar");
                    close();
                  }}
                />
              ))}
            </Group>
          )}
          {results.achievements.length > 0 && (
            <Group title="Achievements">
              {results.achievements.map((a) => (
                <Item
                  key={a.key}
                  icon={<Award className="h-4 w-4" />}
                  title={`${a.emoji} ${a.title}`}
                  sub={a.unlocked ? "Unlocked" : a.description}
                  onClick={() => {
                    go("profile");
                    close();
                  }}
                />
              ))}
            </Group>
          )}
          {results.challenges.length === 0 &&
            results.deposits.length === 0 &&
            results.reminders.length === 0 &&
            results.achievements.length === 0 && (
              <p className="py-10 text-center text-sm text-soft">No results for “{q}”.</p>
            )}
        </div>
      )}
    </Sheet>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-soft">{title}</p>
      <div className="space-y-2">{children}</div>
    </section>
  );
}

function Item({
  icon,
  title,
  sub,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  sub: string;
  onClick: () => void;
}) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 rounded-2xl card-flat p-3 text-left">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-500">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{title}</p>
        <p className="truncate text-[11px] text-soft">{sub}</p>
      </div>
    </button>
  );
}
