"use client";

import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";

export type View =
  | "home"
  | "challenges"
  | "stats"
  | "profile"
  | "detail"
  | "create"
  | "calendar"
  | "timeline";

interface NavCtx {
  view: View;
  challengeId: string | null;
  go: (view: View, challengeId?: string | null) => void;
  openDeposit: (challengeId?: string | null) => void;
  closeDeposit: () => void;
  depositOpen: boolean;
  depositChallenge: string | null;
  notifOpen: boolean;
  setNotifOpen: (v: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  editId: string | null;
  openEdit: (id: string) => void;
  clearEdit: () => void;
}

const Ctx = createContext<NavCtx | null>(null);

export function NavProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<View>("home");
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [depositOpen, setDepositOpen] = useState(false);
  const [depositChallenge, setDepositChallenge] = useState<string | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const value = useMemo<NavCtx>(
    () => ({
      view,
      challengeId,
      go: (v, id = null) => {
        setChallengeId(id);
        setView(v);
        if (typeof window !== "undefined") window.scrollTo({ top: 0 });
      },
      openDeposit: (id = null) => {
        setDepositChallenge(id);
        setDepositOpen(true);
      },
      closeDeposit: () => setDepositOpen(false),
      depositOpen,
      depositChallenge,
      notifOpen,
      setNotifOpen,
      searchOpen,
      setSearchOpen,
      editId,
      openEdit: (id) => {
        setEditId(id);
        setView("create");
      },
      clearEdit: () => setEditId(null),
    }),
    [view, challengeId, depositOpen, depositChallenge, notifOpen, searchOpen, editId]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useNav(): NavCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useNav must be used within NavProvider");
  return ctx;
}
