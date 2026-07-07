"use client";

import { useState } from "react";
import { useApp } from "@/lib/store";
import {
  averageWeekly,
  byChallenge,
  completionRate,
  depositFrequency,
  growthSeries,
  monthlySeries,
  weeklySeries,
  yearlySeries,
} from "@/lib/analytics";
import { formatNaira } from "@/lib/format";
import { Card, SectionTitle } from "@/components/ui";
import { BarsChart, DonutChart, GrowthChart, PIE_COLORS } from "@/components/charts";
import Header from "@/components/Header";

const ranges = [
  { key: "weekly", label: "Weekly" },
  { key: "monthly", label: "Monthly" },
  { key: "yearly", label: "Yearly" },
];

export default function Statistics() {
  const { data } = useApp();
  const [range, setRange] = useState("monthly");

  const breakdown = byChallenge(data);
  const growth = growthSeries(data.deposits, 6);
  const bars =
    range === "weekly"
      ? weeklySeries(data.deposits)
      : range === "yearly"
      ? yearlySeries(data.deposits)
      : monthlySeries(data.deposits, 6);
  const freq = depositFrequency(data.deposits);
  const avgWeekly = averageWeekly(data.deposits);
  const top = breakdown[0];
  const rate = completionRate(data);

  return (
    <div className="space-y-5">
      <Header title="Statistics & Analytics" back="home" />

      {/* Savings breakdown */}
      <Card className="p-5">
        <SectionTitle title="Savings by Challenge" />
        <DonutChart data={breakdown} />
        <div className="mt-3 grid grid-cols-2 gap-2">
          {breakdown.slice(0, 6).map((b, i) => (
            <div key={b.label} className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
              />
              <span className="truncate text-xs text-soft">{b.label}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Savings growth */}
      <Card className="p-5">
        <SectionTitle title="Savings Growth" />
        <GrowthChart data={growth} height={190} />
      </Card>

      {/* Range bars */}
      <Card className="p-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-[15px] font-bold">Savings Overview</h2>
          <div className="flex gap-1 rounded-full card-flat p-1">
            {ranges.map((r) => (
              <button
                key={r.key}
                onClick={() => setRange(r.key)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                  range === r.key ? "brand-gradient text-white" : "text-soft"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
        <BarsChart data={bars} height={190} />
      </Card>

      {/* Deposit frequency */}
      <Card className="p-5">
        <SectionTitle title="Deposit Frequency" />
        <BarsChart data={freq} height={160} />
      </Card>

      {/* Key metrics */}
      <div className="grid grid-cols-2 gap-3">
        <Metric label="Average Weekly" value={formatNaira(avgWeekly, true)} />
        <Metric label="Top Challenge" value={top?.label ?? "—"} small />
        <Metric label="Completion Rate" value={`${rate}%`} />
        <Metric label="Total Deposits" value={String(data.deposits.length)} />
      </div>
    </div>
  );
}

function Metric({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <Card className="p-4">
      <p className="text-[11px] text-soft">{label}</p>
      <p className={`mt-1 font-extrabold ${small ? "text-sm" : "text-xl"} text-emerald-500`}>{value}</p>
    </Card>
  );
}
