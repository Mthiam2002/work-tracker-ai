"use client";

import { useState } from "react";
import type { WeekdaySplit } from "@/app/(protected)/dashboard/dashboard-queries";
import { hoursLabel } from "@/lib/format";

/** Palette : jours ouvrés en dégradé orange, week-end en gris. */
const COLORS = ["#c2410c", "#ea580c", "#f97316", "#fb923c", "#fdba74", "#64748b", "#475569"];

const R = 54;
const CIRC = 2 * Math.PI * R;

/**
 * Donut « Répartition des heures » : heures pointées par jour de la
 * semaine sur le mois en cours, avec légende (heures + part).
 */
export function WeekdayDonut({ split }: { split: WeekdaySplit[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const total = split.reduce((s, d) => s + d.hours, 0);

  // Décalages cumulés (sans mutation) : chaque segment suit le précédent.
  const fracs = split.map((d) => (total > 0 ? d.hours / total : 0));
  const starts = fracs.map((_, i) => fracs.slice(0, i).reduce((a, b) => a + b, 0));
  const segments = split.map((d, i) => ({
    ...d,
    i,
    frac: fracs[i],
    dash: fracs[i] * CIRC,
    offset: -starts[i] * CIRC,
  }));

  const active = hover !== null ? segments[hover] : null;

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <div className="relative mx-auto shrink-0 sm:mx-0">
        <svg viewBox="0 0 140 140" className="h-[168px] w-[168px] -rotate-90" aria-hidden="true">
          <circle cx="70" cy="70" r={R} fill="none" stroke="var(--muted)" strokeWidth="20" />
          {total > 0 &&
            segments
              .filter((s) => s.dash > 0)
              .map((s) => (
                <circle
                  key={s.i}
                  cx="70"
                  cy="70"
                  r={R}
                  fill="none"
                  stroke={COLORS[s.i]}
                  strokeWidth={hover === s.i ? 24 : 20}
                  strokeDasharray={`${s.dash} ${CIRC - s.dash}`}
                  strokeDashoffset={s.offset}
                  className="cursor-pointer transition-[stroke-width] duration-200"
                  onMouseEnter={() => setHover(s.i)}
                  onMouseLeave={() => setHover((h) => (h === s.i ? null : h))}
                />
              ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          {active && active.hours > 0 ? (
            <>
              <span className="tnum text-[19px] font-extrabold leading-none text-card-foreground">
                {hoursLabel(active.hours)}
              </span>
              <span className="mt-1 text-[12px] font-semibold" style={{ color: COLORS[active.i] }}>
                {active.label}
              </span>
            </>
          ) : (
            <>
              <span className="tnum text-[19px] font-extrabold leading-none text-card-foreground">
                {hoursLabel(total)}
              </span>
              <span className="mt-1 text-[11.5px] text-muted-foreground">ce mois-ci</span>
            </>
          )}
        </div>
      </div>

      <ul className="min-w-0 flex-1 space-y-2.5">
        {segments.map((s) => {
          const pct = total > 0 ? (s.hours / total) * 100 : 0;
          const dim = s.hours === 0;
          return (
            <li
              key={s.i}
              className={`flex items-center gap-2.5 rounded-lg px-1.5 py-1 transition ${hover === s.i ? "bg-muted" : ""}`}
              onMouseEnter={() => setHover(s.i)}
              onMouseLeave={() => setHover((h) => (h === s.i ? null : h))}
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: dim ? "var(--border-strong)" : COLORS[s.i] }}
              />
              <span className={`flex-1 text-[13px] ${dim ? "text-muted-foreground" : "font-medium text-card-foreground"}`}>
                {s.label}
              </span>
              <span className={`tnum text-[13px] ${dim ? "text-muted-foreground" : "font-semibold text-card-foreground"}`}>
                {hoursLabel(s.hours)}
              </span>
              <span className="tnum w-12 text-right text-[12.5px] text-muted-foreground">
                {pct > 0 ? `${pct.toFixed(1).replace(".", ",")} %` : "—"}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
