"use client";

import { Home, Trophy, PieChart, User, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { useNav } from "@/lib/nav";
import type { View } from "@/lib/nav";

const items: { view: View; label: string; icon: typeof Home }[] = [
  { view: "home", label: "Home", icon: Home },
  { view: "challenges", label: "Challenges", icon: Trophy },
  { view: "stats", label: "Statistics", icon: PieChart },
  { view: "profile", label: "Profile", icon: User },
];

export default function BottomNav() {
  const { view, go, openDeposit } = useNav();
  const active = (v: View) =>
    view === v ||
    (v === "challenges" && (view === "detail" || view === "create")) ||
    (v === "home" && (view === "calendar" || view === "timeline"));

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center pb-4">
      <div className="glass pointer-events-auto relative mx-4 flex w-full max-w-md items-center justify-between rounded-full px-3 py-2 shadow-xl">
        {items.slice(0, 2).map((it) => (
          <NavBtn key={it.view} {...it} active={active(it.view)} onClick={() => go(it.view)} />
        ))}

        <button
          onClick={() => openDeposit()}
          className="relative -mt-8 flex h-14 w-14 items-center justify-center rounded-full brand-gradient text-white shadow-lg shadow-emerald-600/40 active:scale-95 transition"
          aria-label="Add deposit"
        >
          <Plus className="h-6 w-6" strokeWidth={2.6} />
        </button>

        {items.slice(2).map((it) => (
          <NavBtn key={it.view} {...it} active={active(it.view)} onClick={() => go(it.view)} />
        ))}
      </div>
    </div>
  );
}

function NavBtn({
  label,
  icon: Icon,
  active,
  onClick,
}: {
  label: string;
  icon: typeof Home;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="relative flex flex-1 flex-col items-center gap-0.5 py-1.5"
    >
      <Icon
        className={`h-[22px] w-[22px] transition ${active ? "text-emerald-500" : "text-soft"}`}
        strokeWidth={active ? 2.5 : 2}
      />
      <span className={`text-[10px] font-semibold ${active ? "text-emerald-500" : "text-soft"}`}>
        {label}
      </span>
      {active && (
        <motion.span layoutId="navdot" className="absolute -bottom-0.5 h-1 w-1 rounded-full bg-emerald-500" />
      )}
    </button>
  );
}
