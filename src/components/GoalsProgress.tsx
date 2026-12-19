"use client";

import type { ReactNode } from "react";

export type Goal = {
  label: string;
  value: number;
  target: number;
  /** Libellé formaté de la valeur (ex. « 132 h », « 1 240 € »). */
  valueLabel: string;
  targetLabel: string;
  tone: "accent" | "profit" | "premium" | "warning";
  icon: ReactNode;
};

const tones: Record<Goal["tone"], { bar: string; icon: string; text: string }> = {
  accent: { bar: "bg-accent", icon: "bg-accent/15 text-accent-text", text: "text-accent-text" },
  profit: { bar: "bg-profit", icon: "bg-profit/15 text-profit-text", text: "text-profit-text" },
  premium: { bar: "bg-premium", icon: "bg-premium/15 text-premium-text", text: "text-premium-text" },
  warning: { bar: "bg-warning", icon: "bg-warning/15 text-warning-text", text: "text-warning-text" },
};

/**
 * Bloc « Objectifs » : barres de progression du mois
 * (heures, revenus) et de la semaine (vacations).
 */
export function GoalsProgress({ goals }: { goals: Goal[] }) {
  return (
    <ul className="space-y-5">
      {goals.map((g) => {
        const t = tones[g.tone];
        const ratio = g.target > 0 ? g.value / g.target : 0;
        const pct = Math.round(ratio * 100);
        return (
          <li key={g.label}>
            <div className="flex items-center gap-3">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${t.icon}`}>{g.icon}</span>
              <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold text-card-foreground">{g.label}</span>
              <span className={`tnum shrink-0 text-[13px] font-bold ${t.text}`}>{pct}%</span>
            </div>
            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="tnum text-[12px] text-muted-foreground">
                {g.valueLabel} <span className="text-muted-foreground/70">/</span> {g.targetLabel}
              </span>
            </div>
            <div
              className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={g.label}
            >
              <div
                className={`h-full rounded-full ${t.bar} transition-[width] duration-700 ease-out`}
                style={{ width: `${Math.min(100, Math.max(2, ratio * 100))}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
