"use client";

import { useState } from "react";
import { Segmented } from "antd";
import { StatCard } from "./StatCard";
import { CountUp } from "./CountUp";
import { hoursLabel, eurLabel } from "@/lib/format";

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
  return `${v >= 0 ? "+" : ""}${v.toFixed(1).replace(".", ",")} %`;
}

function Delta({ cur, prev, label }: { cur: number; prev: number; label: string }) {
  const up = cur >= prev;
  return (
    <p className={`mt-1.5 text-[12.5px] font-semibold ${up ? "text-profit-text" : "text-loss-text"}`}>
      {up ? "▲" : "▼"} {pct(cur, prev)} <span className="font-normal text-muted-foreground">{label}</span>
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
    <svg viewBox="0 0 148 32" className="h-9 w-full" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${paths[id] ?? paths.w} L148,32 L0,32 Z`} fill={`url(#${gid})`} />
      <path d={paths[id] ?? paths.w} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const icons = {
  hours: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-[18px] w-[18px]">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l2.5 1.5" strokeLinecap="round" />
    </svg>
  ),
  gross: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-[18px] w-[18px]">
      <rect x="3" y="4.5" width="18" height="16" rx="2.5" />
      <path d="M3 9.5h18M8 2.5v4M16 2.5v4" strokeLinecap="round" />
    </svg>
  ),
  net: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-[18px] w-[18px]">
      <path d="M12 3l8 4v5c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V7l8-4z" strokeLinejoin="round" />
    </svg>
  ),
  shifts: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-[18px] w-[18px]">
      <path d="M4 6h16M4 12h16M4 18h10" strokeLinecap="round" />
    </svg>
  ),
};

/**
 * En-tête du dashboard (salutation + sélecteur de période) et les
 * 4 cartes KPI style FlowBoard : gros chiffre, delta vs période
 * précédente, sparkline en pied de carte.
 */
export function DashboardOverview({ firstName, data }: { firstName: string; data: Record<PeriodKey, PeriodPair> }) {
  const [period, setPeriod] = useState<PeriodKey>("week");
  const { cur, prev } = data[period];
  const vs = vsLabel[period];
  const sid = sparkId[period];
  const avg = cur.count > 0 ? cur.hours / cur.count : 0;

  return (
    <section>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[14px] font-medium text-muted-foreground">Bonjour {firstName} 👋</p>
          <h1 className="mt-0.5 text-[24px] font-extrabold leading-tight tracking-tight text-foreground sm:text-[26px]">
            Voici ton activité aujourd&apos;hui.
          </h1>
        </div>
        <Segmented value={period} onChange={(v) => setPeriod(v as PeriodKey)} options={tabs} />
      </header>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard
          index={0}
          title="Heures"
          tone="accent"
          icon={icons.hours}
          footer={<MiniSpark color="var(--accent)" id={sid} />}
        >
          <p className="tnum mt-2 text-[27px] font-extrabold leading-none text-card-foreground">
            <CountUp value={cur.hours} kind="hours" />
          </p>
          <p className="tnum mt-1.5 text-[13px] font-semibold text-accent-text">
            {cur.count > 0 ? `moy. ${avg > 0 ? hoursLabel(avg) : "—"}` : "aucune vacation"}
          </p>
          <Delta cur={cur.hours} prev={prev.hours} label={vs} />
          <p className="mt-1 text-[11.5px] text-muted-foreground">
            {cur.count} vacation{cur.count > 1 ? "s" : ""} pointée{cur.count > 1 ? "s" : ""}
          </p>
        </StatCard>

        <StatCard
          index={1}
          title="Revenus brut"
          tone="profit"
          icon={icons.gross}
          footer={<MiniSpark color="var(--profit)" id={sid} />}
        >
          <p className="tnum mt-2 text-[27px] font-extrabold leading-none text-card-foreground">
            <CountUp value={cur.pay} kind="currency" />
          </p>
          <p className="tnum mt-1.5 text-[13px] font-semibold text-profit-text">
            <CountUp value={cur.net} kind="currency" /> net estimé
          </p>
          <Delta cur={cur.pay} prev={prev.pay} label={vs} />
          <p className="mt-1 text-[11.5px] text-muted-foreground">hors cotisations</p>
        </StatCard>

        <StatCard
          index={2}
          title="Net estimé"
          tone="premium"
          icon={icons.net}
          footer={<MiniSpark color="var(--premium)" id={sid} />}
        >
          <p className="tnum mt-2 text-[27px] font-extrabold leading-none text-card-foreground">
            <CountUp value={cur.net} kind="currency" />
          </p>
          <p className="tnum mt-1.5 text-[13px] font-semibold text-premium-text">
            <CountUp value={cur.pay} kind="currency" /> brut
          </p>
          <Delta cur={cur.net} prev={prev.net} label={vs} />
          <p className="mt-1 text-[11.5px] text-muted-foreground">après cotisations</p>
        </StatCard>

        <StatCard
          index={3}
          title="Vacations"
          tone="warning"
          icon={icons.shifts}
          footer={<MiniSpark color="var(--warning)" id={sid} />}
        >
          <p className="tnum mt-2 text-[27px] font-extrabold leading-none text-card-foreground">
            <CountUp value={cur.count} kind="raw" />
          </p>
          <p className="tnum mt-1.5 text-[13px] font-semibold text-warning-text">
            {cur.count > 0 ? `${hoursLabel(cur.hours)} cumulées` : "—"}
          </p>
          <Delta cur={cur.count} prev={prev.count} label={vs} />
          <p className="mt-1 text-[11.5px] text-muted-foreground">{eurLabel(cur.pay)} sur la période</p>
        </StatCard>
      </div>
    </section>
  );
}
