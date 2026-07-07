"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Delete, ChevronDown, Check } from "lucide-react";
import { useApp } from "@/lib/store";
import { useNav } from "@/lib/nav";
import { formatNaira, gradients, pct, sumDeposits, templateMeta } from "@/lib/format";
import { celebrate } from "@/lib/confetti";

export default function AddDeposit() {
  const { data, addDeposit, savedFor } = useApp();
  const { depositOpen, depositChallenge, closeDeposit } = useNav();

  const eligible = data.challenges.filter((c) => c.status !== "archived" && c.status !== "completed");
  const [challengeId, setChallengeId] = useState<string>("");
  const [amountStr, setAmountStr] = useState("");
  const [note, setNote] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (depositOpen) {
      setChallengeId(depositChallenge || eligible[0]?.id || data.challenges[0]?.id || "");
      setAmountStr("");
      setNote("");
      setDone(false);
      setPickerOpen(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [depositOpen, depositChallenge]);

  const challenge = useMemo(
    () => data.challenges.find((c) => c.id === challengeId),
    [data.challenges, challengeId]
  );

  if (!depositOpen) return null;

  const amount = Number(amountStr || "0");

  const press = (k: string) => {
    if (k === "del") {
      setAmountStr((s) => s.slice(0, -1));
      return;
    }
    if (k === ".") {
      if (amountStr.includes(".")) return;
      setAmountStr((s) => (s === "" ? "0." : s + "."));
      return;
    }
    if (amountStr.length >= 9) return;
    setAmountStr((s) => (s === "0" ? k : s + k));
  };

  const submit = () => {
    if (!challenge || amount <= 0) return;
    const before = savedFor(challenge.id);
    addDeposit(challenge.id, amount, note.trim() || "Deposit");
    const after = before + amount;
    const beforePct = pct(before, challenge.goalAmount);
    const afterPct = pct(after, challenge.goalAmount);
    // celebrate on crossing a milestone or the goal
    const crossedMilestone = [25, 50, 75, 100].some((m) => beforePct < m && afterPct >= m);
    setDone(true);
    if (crossedMilestone) setTimeout(celebrate, 150);
    setTimeout(() => {
      closeDeposit();
    }, 1100);
  };

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "del"];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={closeDeposit}
        className="absolute inset-0 bg-black/55 backdrop-blur-sm"
      />
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="relative z-10 w-full max-w-md rounded-t-[2rem] bg-[var(--card)] p-5 pb-8"
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-[var(--border)]" />

        <AnimatePresence mode="wait">
          {done ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center py-10 text-center"
            >
              <div className="flex h-20 w-20 items-center justify-center rounded-full brand-gradient text-white">
                <Check className="h-10 w-10" strokeWidth={3} />
              </div>
              <p className="mt-4 text-xl font-extrabold">Deposit added!</p>
              <p className="text-sm text-soft">{formatNaira(amount)} to {challenge?.name}</p>
            </motion.div>
          ) : (
            <motion.div key="form" exit={{ opacity: 0 }}>
              <h3 className="mb-3 text-center text-lg font-bold">Add Deposit</h3>

              {/* challenge selector */}
              <button
                onClick={() => setPickerOpen((v) => !v)}
                className="mb-1 flex w-full items-center justify-between rounded-2xl card-flat px-4 py-3"
              >
                <div className="flex items-center gap-2">
                  {challenge && (
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-xl text-base"
                      style={{ background: gradients[challenge.color] || gradients.emerald }}
                    >
                      {templateMeta[challenge.template].emoji}
                    </span>
                  )}
                  <div className="text-left">
                    <p className="text-[10px] text-soft">Challenge</p>
                    <p className="text-sm font-bold">{challenge?.name ?? "Select"}</p>
                  </div>
                </div>
                <ChevronDown className="h-4 w-4 text-soft" />
              </button>
              {pickerOpen && (
                <div className="mb-2 max-h-44 overflow-y-auto rounded-2xl card-flat p-1 no-scrollbar">
                  {eligible.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        setChallengeId(c.id);
                        setPickerOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left hover:bg-emerald-500/10"
                    >
                      <span className="text-base">{templateMeta[c.template].emoji}</span>
                      <span className="text-sm font-semibold">{c.name}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* amount */}
              <div className="my-4 text-center">
                <p className="text-[40px] font-extrabold leading-none">
                  {amountStr === "" ? formatNaira(0) : formatNaira(amount)}
                </p>
                <p className="mt-1 text-xs text-soft">to {challenge?.name ?? "—"}</p>
              </div>

              {/* note */}
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add a note (optional)"
                className="mb-3 w-full rounded-2xl card-flat px-4 py-3 text-sm outline-none"
              />

              {/* keypad */}
              <div className="grid grid-cols-3 gap-2.5">
                {keys.map((k) => (
                  <motion.button
                    key={k}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => press(k)}
                    className="flex h-14 items-center justify-center rounded-2xl card-flat text-xl font-bold"
                  >
                    {k === "del" ? <Delete className="h-5 w-5" /> : k}
                  </motion.button>
                ))}
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={submit}
                disabled={!challenge || amount <= 0}
                className="mt-4 w-full rounded-full brand-gradient py-4 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 disabled:opacity-50"
              >
                Deposit {amount > 0 ? formatNaira(amount) : ""}
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
