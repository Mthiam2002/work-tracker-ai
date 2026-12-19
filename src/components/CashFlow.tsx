"use client";

import type { CumPoint } from "@/app/(protected)/dashboard/dashboard-queries";
import { eurLabel } from "@/lib/format";

const W = 320;
const H = 130;

function pctLabel(v: number) {
  return `${v >= 0 ? "+" : ""}${v.toFixed(1).replace(".", ",")} %`;
}

/**
 * « Flux de revenus » : cumul du salaire net jour après jour sur le
 * mois en cours (aire orange + valeur finale en surbrillance).
 */
export function CashFlow({
  points,
  daysInMonth,
  totalNet,
  deltaPct,
  monthLabel,
}: {
  points: CumPoint[];
  daysInMonth: number;
  totalNet: number;
  deltaPct: number | null;
  monthLabel: string;
}) {
  if (points.length === 0) {
    return (
      <p className="py-8 text-center text-[13px] text-muted-foreground">
        Aucune vacation ce mois-ci — le flux s&apos;affichera dès ta première pointe.
      </p>
    );
  }

  const max = Math.max(totalNet, 1) * 1.12;
  const last = points[points.length - 1];
  const x = (day: number) => ((day - 1) / Math.max(1, daysInMonth - 1)) * W;
  const y = (cum: number) => H - (cum / max) * H;

  const line =
    points.length === 1
      ? `M0,${y(last.cum)} L${W},${y(last.cum)}`
      : points.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.day).toFixed(1)},${y(p.cum).toFixed(1)}`).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;

  const lastLeft = Math.min(94, Math.max(6, ((last.day - 1) / Math.max(1, daysInMonth - 1)) * 100));
  const lastTop = (1 - last.cum / max) * 100;

  return (
    <div>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className="tnum text-[26px] font-extrabold leading-none text-card-foreground">{eurLabel(totalNet)}</p>
        <p className="text-[12.5px] font-medium text-muted-foreground">net cumulé</p>
        {deltaPct !== null && (
          <p className={`text-[12.5px] font-semibold ${deltaPct >= 0 ? "text-profit-text" : "text-loss-text"}`}>
            {deltaPct >= 0 ? "▲" : "▼"} {pctLabel(deltaPct)} <span className="font-normal text-muted-foreground">vs. mois dernier</span>
          </p>
        )}
      </div>

      <div className="relative mt-4">
        <span className="tnum pointer-events-none absolute -top-1 left-0 text-[10.5px] text-muted-foreground">
          {eurLabel(max)}
        </span>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-[130px] w-full" aria-hidden="true">
          <defs>
            <linearGradient id="cashflow-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f97316" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
            </linearGradient>
          </defs>
          <line x1="0" y1={H - 1} x2={W} y2={H - 1} stroke="var(--border)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path d={area} fill="url(#cashflow-fill)" />
          <path
            d={line}
            fill="none"
            stroke="#f97316"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Point final + étiquette */}
        <span
          className="pointer-events-none absolute z-10 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-accent shadow-[0_0_0_3px_rgba(249,115,22,0.25)]"
          style={{ left: `${lastLeft}%`, top: `${lastTop}%` }}
        />
        <span
          className="tnum pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+10px)] rounded-md bg-accent px-2 py-1 text-[11.5px] font-bold text-on-accent shadow-[0_4px_10px_rgba(249,115,22,0.35)]"
          style={{ left: `${lastLeft}%`, top: `${lastTop}%` }}
        >
          {eurLabel(last.cum)}
        </span>
      </div>

      <div className="mt-2 flex justify-between text-[10.5px] text-muted-foreground">
        <span>1</span>
        <span>{Math.round(daysInMonth * 0.25)}</span>
        <span>{Math.round(daysInMonth * 0.5)}</span>
        <span>{Math.round(daysInMonth * 0.75)}</span>
        <span>{daysInMonth}</span>
      </div>
      <p className="mt-2 text-[11.5px] text-muted-foreground">Cumul net · {monthLabel}</p>
    </div>
  );
}
