"use client";

import { useState } from "react";
import { Segmented, Statistic } from "antd";
import { StatCard } from "./StatCard";
import { CountUp } from "./CountUp";
import { hoursLabel } from "@/lib/format";

export type PeriodKey = "week" | "month" | "year";
export type PeriodStats = { hours: number; pay: number; net: number; count: number };
export type PeriodPair = { cur: PeriodStats; prev: PeriodStats };

const tabs = [
  { label: "Semaine", value: "week" },
  { label: "Mois", value: "month" },
  { label: "Année", value: "year" },
];

const vsLabel: Record<PeriodKey, string> = {
  week: "vs. semaine précédente",
  month: "vs. mois précédent",
  year: "vs. année précédente",
};

const sparkId: Record<PeriodKey, string> = { week: "w", month: "m", year: "y" };

function pct(cur: number, prev: number) {
  if (!prev || prev <= 0) return cur > 0 ? "+100%" : "+0%";
  const v = ((cur - prev) / prev) * 100;
  return `${v >= 0 ? "+" : ""}${Math.round(v)}%`;
}

function Delta({ cur, prev, label }: { cur: number; prev: number; label: string }) {
  const up = cur >= prev;
  return (
    <p className={`mt-1 text-[12px] ${up ? "text-profit" : "text-loss"}`}>
      {up ? "▲" : "▼"} {pct(cur, prev)} <span className="text-muted-foreground">{label}</span>
    </p>
  );
}

function MiniSpark({ color, id }: { color: string; id: string }) {
  const paths: Record<string, string> = {
    w: "M0,26 C15,24 25,18 38,20 C50,22 58,10 72,12 C86,14 94,20 108,14 C120,9 132,12 148,6",
    m: "M0,24 C20,22 35,26 55,20 C75,14 95,18 115,12 C130,8 140,14 148,10",
    y: "M0,22 C20,20 40,24 60,18 C80,12 100,16 120,12 C135,9 142,12 148,8",
  };
  const gid = `spark-${id}-${color.replace(/[^a-z0-9]/gi, "")}`;
  return (
    <svg viewBox="0 0 148 32" className="mt-2 h-8 w-full" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${paths[id] ?? paths.w} L148,32 L0,32 Z`} fill={`url(#${gid})`} />
      <path d={paths[id] ?? paths.w} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Valeur animée (count-up) dans un Statistic Ant Design. */
function Animated({ value, kind, fontSize = 26 }: { value: number; kind: "hours" | "currency" | "raw"; fontSize?: number }) {
  return (
    <Statistic
      value={value}
      styles={{ content: { fontSize, fontWeight: 600, lineHeight: "34px" } }}
      valueRender={() => (
        <span className="tnum">
          <CountUp value={value} kind={kind} />
        </span>
      )}
    />
  );
}

/**
 * Cartes de stats pilotées par un Segmented Ant Design
 * (Semaine / Mois / Année) — les chiffres s'animent au changement.
 */
export function PeriodCards({ data, initial = "week" }: { data: Record<PeriodKey, PeriodPair>; initial?: PeriodKey }) {
  const [period, setPeriod] = useState<PeriodKey>(initial);
  const { cur, prev } = data[period];
  const vs = vsLabel[period];
  const sid = sparkId[period];
  const avg = cur.count > 0 ? cur.hours / cur.count : 0;

  return (
    <section className="mt-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Aperçu</h2>
        <Segmented value={period} onChange={(v) => setPeriod(v as PeriodKey)} options={tabs} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard
          index={0}
          title="Heures"
          tone="accent"
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4"><circle cx="12" cy="12" r="8" /><path d="M12 8v4l2.5 1.5" strokeLinecap="round" /></svg>}
          footer={
            <p className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
              {cur.count} vacation{cur.count > 1 ? "s" : ""}
            </p>
          }
        >
          <Animated value={cur.hours} kind="hours" />
          <p className="tnum text-[13px] font-medium text-accent">moy. {avg > 0 ? hoursLabel(avg) : "—"}</p>
          <Delta cur={cur.hours} prev={prev.hours} label={vs} />
          <MiniSpark color="var(--accent)" id={sid} />
        </StatCard>

        <StatCard
          index={1}
          title="Revenus brut"
          tone="profit"
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4"><rect x="3" y="4.5" width="18" height="16" rx="2.5" /><path d="M3 9.5h18M8 2.5v4M16 2.5v4" strokeLinecap="round" /></svg>}
          footer={<p className="text-[12px] text-muted-foreground">estimation hors cotisations</p>}
        >
          <Animated value={cur.pay} kind="currency" />
          <p className="tnum text-[13px] font-medium text-profit">
            <CountUp value={cur.net} kind="currency" /> net
          </p>
          <Delta cur={cur.pay} prev={prev.pay} label={vs} />
          <MiniSpark color="var(--profit)" id={sid} />
        </StatCard>

        <StatCard
          index={2}
          title="Net estimé"
          tone="premium"
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4"><path d="M12 3l8 4v5c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V7l8-4z" strokeLinejoin="round" /></svg>}
          footer={<p className="text-[12px] text-muted-foreground">après cotisations</p>}
        >
          <Animated value={cur.net} kind="currency" />
          <p className="tnum text-[13px] font-medium text-premium">
            <CountUp value={cur.pay} kind="currency" /> brut
          </p>
          <Delta cur={cur.net} prev={prev.net} label={vs} />
          <MiniSpark color="var(--premium)" id={sid} />
        </StatCard>

        <StatCard
          index={3}
          title="Vacations"
          tone="warning"
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4"><path d="M4 6h16M4 12h16M4 18h10" strokeLinecap="round" /></svg>}
          footer={<p className="text-[12px] text-muted-foreground">pointées sur la période</p>}
        >
          <Animated value={cur.count} kind="raw" />
          <p className="tnum text-[13px] font-medium text-warning">
            {cur.count > 0 ? `${hoursLabel(cur.hours)} cumulées` : "—"}
          </p>
          <Delta cur={cur.count} prev={prev.count} label={vs} />
          <MiniSpark color="var(--warning)" id={sid} />
        </StatCard>
      </div>
    </section>
  );
}
