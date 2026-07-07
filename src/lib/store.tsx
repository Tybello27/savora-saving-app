"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import type {
  AppData,
  Challenge,
  ChallengeStatus,
  Deposit,
  Reminder,
} from "./types";
import { buildSampleData } from "./sampleData";
import { computeStreak, pct, sumDeposits, todayISO, uid } from "./format";

const STORAGE_KEY = "savora.data.v1";
const THEME_KEY = "savora.theme";

type Theme = "light" | "dark";

interface Ctx {
  data: AppData;
  ready: boolean;
  theme: Theme;
  toggleTheme: () => void;
  addDeposit: (challengeId: string, amount: number, note: string, date?: string) => void;
  createChallenge: (c: Omit<Challenge, "id" | "createdAt" | "milestones"> & { milestones?: Challenge["milestones"] }) => Challenge;
  updateChallenge: (id: string, patch: Partial<Challenge>) => void;
  setStatus: (id: string, status: ChallengeStatus) => void;
  deleteChallenge: (id: string) => void;
  addReminder: (r: Omit<Reminder, "id">) => void;
  toggleReminder: (id: string) => void;
  setUserName: (name: string) => void;
  setOnboarded: (v: boolean) => void;
  resetData: () => void;
  savedFor: (challengeId: string) => number;
  totalSaved: () => number;
}

const AppCtx = createContext<Ctx | null>(null);

const defaultMilestones = () => [
  { id: uid(), label: "25% saved", targetPct: 25, achieved: false },
  { id: uid(), label: "Halfway there", targetPct: 50, achieved: false },
  { id: uid(), label: "75% saved", targetPct: 75, achieved: false },
  { id: uid(), label: "Goal reached", targetPct: 100, achieved: false },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => buildSampleData());
  const [ready, setReady] = useState(false);
  const [theme, setTheme] = useState<Theme>("light");
  const firstLoad = useRef(true);

  // load
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AppData;
        if (parsed && parsed.version === 1) setData(parsed);
      }
      const t = (localStorage.getItem(THEME_KEY) as Theme) || (document.documentElement.classList.contains("dark") ? "dark" : "light");
      setTheme(t);
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  // persist
  useEffect(() => {
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* ignore */
    }
  }, [data, ready]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }, []);

  const savedFor = useCallback(
    (challengeId: string) => sumDeposits(data.deposits, challengeId),
    [data.deposits]
  );
  const totalSaved = useCallback(() => sumDeposits(data.deposits), [data.deposits]);

  const recompute = useCallback((next: AppData): AppData => {
    // milestones + achievements re-evaluation
    const challenges = next.challenges.map((ch) => {
      const saved = sumDeposits(next.deposits, ch.id);
      const p = pct(saved, ch.goalAmount);
      const milestones = ch.milestones.map((m) => {
        if (!m.achieved && p >= m.targetPct) {
          return { ...m, achieved: true, achievedDate: todayISO() };
        }
        return m;
      });
      let status = ch.status;
      if (p >= 100 && status !== "archived") status = "completed";
      return { ...ch, milestones, status };
    });

    const total = sumDeposits(next.deposits);
    const streak = computeStreak(next.deposits);
    const anyCompleted = challenges.some((c) => c.status === "completed");
    const achievements = next.achievements.map((a) => {
      if (a.unlocked) return a;
      let unlock = false;
      if (a.key === "first_deposit" && next.deposits.length > 0) unlock = true;
      if (a.key === "streak_7" && streak >= 7) unlock = true;
      if (a.key === "streak_30" && streak >= 30) unlock = true;
      if (a.key === "goal_completed" && anyCompleted) unlock = true;
      if (a.key === "saved_100k" && total >= 100000) unlock = true;
      if (a.key === "challenge_master" && challenges.length >= 5) unlock = true;
      if (a.key === "super_saver" && total >= 1000000) unlock = true;
      return unlock ? { ...a, unlocked: true, unlockedDate: todayISO() } : a;
    });

    return { ...next, challenges, achievements };
  }, []);

  const addDeposit = useCallback(
    (challengeId: string, amount: number, note: string, date?: string) => {
      setData((prev) => {
        const dep: Deposit = {
          id: uid(),
          challengeId,
          amount,
          note: note || "Deposit",
          date: date || todayISO(),
        };
        const ch = prev.challenges.find((c) => c.id === challengeId);
        const activity = [
          {
            id: uid(),
            type: "deposit" as const,
            title: `Deposit to ${ch?.name ?? "Challenge"}`,
            detail: `${note || "Deposit"}`,
            date: dep.date,
            challengeId,
            amount,
          },
          ...prev.activity,
        ].slice(0, 60);
        const deposits = [dep, ...prev.deposits].sort(
          (a, b) => +new Date(b.date) - +new Date(a.date)
        );
        return recompute({ ...prev, deposits, activity });
      });
    },
    [recompute]
  );

  const createChallenge: Ctx["createChallenge"] = useCallback(
    (c) => {
      const ch: Challenge = {
        ...c,
        id: uid(),
        createdAt: todayISO(),
        milestones: c.milestones ?? defaultMilestones(),
      };
      setData((prev) =>
        recompute({
          ...prev,
          challenges: [ch, ...prev.challenges],
          activity: [
            {
              id: uid(),
              type: "challenge_created" as const,
              title: "New challenge",
              detail: `${ch.name} created`,
              date: todayISO(),
              challengeId: ch.id,
            },
            ...prev.activity,
          ].slice(0, 60),
        })
      );
      return ch;
    },
    [recompute]
  );

  const updateChallenge = useCallback((id: string, patch: Partial<Challenge>) => {
    setData((prev) =>
      recompute({
        ...prev,
        challenges: prev.challenges.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      })
    );
  }, [recompute]);

  const setStatus = useCallback((id: string, status: ChallengeStatus) => {
    setData((prev) => {
      const ch = prev.challenges.find((c) => c.id === id);
      return {
        ...prev,
        challenges: prev.challenges.map((c) => (c.id === id ? { ...c, status } : c)),
        activity: [
          {
            id: uid(),
            type: "status" as const,
            title: "Status updated",
            detail: `${ch?.name ?? "Challenge"} → ${status.replace("_", " ")}`,
            date: todayISO(),
            challengeId: id,
          },
          ...prev.activity,
        ].slice(0, 60),
      };
    });
  }, []);

  const deleteChallenge = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      challenges: prev.challenges.filter((c) => c.id !== id),
      deposits: prev.deposits.filter((d) => d.challengeId !== id),
      reminders: prev.reminders.filter((r) => r.challengeId !== id),
    }));
  }, []);

  const addReminder = useCallback((r: Omit<Reminder, "id">) => {
    setData((prev) => ({ ...prev, reminders: [{ ...r, id: uid() }, ...prev.reminders] }));
  }, []);

  const toggleReminder = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) => (r.id === id ? { ...r, done: !r.done } : r)),
    }));
  }, []);

  const setUserName = useCallback((name: string) => {
    setData((prev) => ({ ...prev, user: { ...prev.user, name } }));
  }, []);

  const setOnboarded = useCallback((v: boolean) => {
    setData((prev) => ({ ...prev, onboarded: v }));
  }, []);

  const resetData = useCallback(() => {
    const fresh = buildSampleData();
    fresh.onboarded = true;
    setData(fresh);
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      data,
      ready,
      theme,
      toggleTheme,
      addDeposit,
      createChallenge,
      updateChallenge,
      setStatus,
      deleteChallenge,
      addReminder,
      toggleReminder,
      setUserName,
      setOnboarded,
      resetData,
      savedFor,
      totalSaved,
    }),
    [
      data,
      ready,
      theme,
      toggleTheme,
      addDeposit,
      createChallenge,
      updateChallenge,
      setStatus,
      deleteChallenge,
      addReminder,
      toggleReminder,
      setUserName,
      setOnboarded,
      resetData,
      savedFor,
      totalSaved,
    ]
  );

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp(): Ctx {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
