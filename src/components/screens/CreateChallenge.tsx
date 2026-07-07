"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/lib/store";
import { useNav } from "@/lib/nav";
import { gradients, templateMeta } from "@/lib/format";
import type { Priority, TemplateType } from "@/lib/types";
import { Card } from "@/components/ui";
import Header from "@/components/Header";

const templates = Object.keys(templateMeta) as TemplateType[];
const priorities: Priority[] = ["low", "medium", "high"];
const goalDefaults: Record<TemplateType, number> = {
  "52_week": 137800,
  daily: 100000,
  weekly: 260000,
  monthly: 600000,
  no_spend: 150000,
  vacation: 500000,
  emergency: 300000,
  custom: 200000,
};

export default function CreateChallenge() {
  const { data, createChallenge, updateChallenge } = useApp();
  const { go, editId, clearEdit } = useNav();
  const editing = editId ? data.challenges.find((c) => c.id === editId) : null;

  const [step, setStep] = useState<"template" | "form">(editing ? "form" : "template");
  const [template, setTemplate] = useState<TemplateType>(editing?.template ?? "52_week");
  const [name, setName] = useState(editing?.name ?? "");
  const [goal, setGoal] = useState<number>(editing?.goalAmount ?? 0);
  const [priority, setPriority] = useState<Priority>(editing?.priority ?? "medium");
  const [note, setNote] = useState(editing?.note ?? "");
  const [target, setTarget] = useState(
    (editing?.targetDate ?? new Date(Date.now() + 90 * 864e5).toISOString()).slice(0, 10)
  );

  const pick = (t: TemplateType) => {
    setTemplate(t);
    setName(templateMeta[t].label.replace(" Challenge", ""));
    setGoal(goalDefaults[t]);
    setStep("form");
  };

  const submit = () => {
    if (!name.trim() || goal <= 0) return;
    const meta = templateMeta[template];
    if (editing) {
      updateChallenge(editing.id, {
        name: name.trim(),
        template,
        goalAmount: goal,
        priority,
        note,
        targetDate: new Date(target).toISOString(),
        category: meta.category,
        color: meta.color,
      });
      clearEdit();
      go("detail", editing.id);
    } else {
      const ch = createChallenge({
        name: name.trim(),
        template,
        goalAmount: goal,
        status: "active",
        priority,
        category: meta.category,
        color: meta.color,
        startDate: new Date().toISOString(),
        targetDate: new Date(target).toISOString(),
        note,
      });
      go("detail", ch.id);
    }
  };

  if (step === "template" && !editing) {
    return (
      <div className="space-y-4">
        <Header title="Create Challenge" back="challenges" />
        <p className="px-1 text-sm text-soft">Choose a challenge template to get started.</p>
        <div className="grid grid-cols-2 gap-3">
          {templates.map((t, i) => {
            const meta = templateMeta[t];
            return (
              <motion.button
                key={t}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => pick(t)}
                className="card flex flex-col items-center gap-2 rounded-3xl p-4 text-center"
              >
                <span
                  className="flex h-14 w-14 items-center justify-center rounded-2xl text-2xl"
                  style={{ background: gradients[meta.color] || gradients.emerald }}
                >
                  {meta.emoji}
                </span>
                <span className="text-sm font-bold leading-tight">{meta.label}</span>
                <span className="text-[11px] text-soft leading-tight">{meta.blurb}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Header
        title={editing ? "Edit Challenge" : "New Challenge"}
        back={editing ? () => { clearEdit(); go("detail", editing.id); } : () => setStep("template")}
      />

      <Card className="space-y-4 p-5">
        <Field label="Challenge name">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Dream Vacation"
            className="input"
          />
        </Field>

        <Field label="Goal amount (₦)">
          <input
            type="number"
            value={goal || ""}
            onChange={(e) => setGoal(Number(e.target.value))}
            placeholder="500000"
            className="input"
          />
        </Field>

        <Field label="Template">
          <select
            value={template}
            onChange={(e) => setTemplate(e.target.value as TemplateType)}
            className="input"
          >
            {templates.map((t) => (
              <option key={t} value={t}>
                {templateMeta[t].label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Priority">
          <div className="flex gap-2">
            {priorities.map((p) => (
              <button
                key={p}
                onClick={() => setPriority(p)}
                className={`flex-1 rounded-2xl py-2.5 text-xs font-semibold capitalize transition ${
                  priority === p ? "brand-gradient text-white" : "card-flat text-soft"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Target date">
          <input
            type="date"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="input"
          />
        </Field>

        <Field label="Note (optional)">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            placeholder="Add a motivating note…"
            className="input resize-none"
          />
        </Field>
      </Card>

      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={submit}
        disabled={!name.trim() || goal <= 0}
        className="w-full rounded-full brand-gradient py-4 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 disabled:opacity-50"
      >
        {editing ? "Save Changes" : "Create Challenge"}
      </motion.button>

      <style jsx>{`
        .input {
          width: 100%;
          border-radius: 1rem;
          background: var(--bg);
          border: 1px solid var(--border);
          padding: 0.85rem 1rem;
          font-size: 0.9rem;
          color: var(--text);
          outline: none;
        }
        .input:focus {
          border-color: #10b981;
          box-shadow: 0 0 0 3px var(--ring);
        }
      `}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-soft">{label}</span>
      {children}
    </label>
  );
}
