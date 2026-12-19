"use client";

import { useState } from "react";
import { Segmented, Tooltip } from "antd";
import { BarChartOutlined } from "@ant-design/icons";
import type { MonthPoint } from "@/app/(protected)/dashboard/dashboard-queries";
import { brutToNet } from "@/lib/salary";

const eur0 = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const eur2 = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

type Mode = "brut" | "net" | "heures";

const modes: { value: Mode; label: string }[] = [
  { value: "brut", label: "Brut" },
  { value: "net", label: "Net" },
  { value: "heures", label: "Heures" },
];

function hoursLabel(h: number) {
  const totalMin = Math.round(h * 60);
  const hh = Math.floor(totalMin / 60);
  const mm = totalMin % 60;
  if (hh === 0) return `${mm} min`;
  if (mm === 0) return `${hh}h`;
  return `${hh}h${String(mm).padStart(2, "0")}`;
}

/** Libellé d'axe : € en mode argent, heures en mode heures. */
function axisLabel(v: number, mode: Mode) {
  if (mode === "heures") return `${Math.round(v)} h`;
  return `${Math.round(v).toLocaleString("fr-FR")} €`;
}

/**
 * « Évolution des revenus » : barres mensuelles (brut / net / heures)
 * style FlowBoard — carte sombre, barres orange, infobulle détaillée.
 */
export function MonthlyChart({ points, netRatio }: { points: MonthPoint[]; netRatio: number }) {
  const [mode, setMode] = useState<Mode>("brut");
  const [hover, setHover] = useState<number | null>(null);

  const value = (p: MonthPoint) => (mode === "heures" ? p.hours : mode === "net" ? brutToNet(p.pay, netRatio) : p.pay);
  const max = Math.max(1, ...points.map(value));
  const topLabel = (p: MonthPoint) => {
    if (p.count === 0) return "0 €";
    if (mode === "heures") return hoursLabel(p.hours);
    // eur0 (style: "currency") inclut déjà le € en fr-FR : ne pas le rajouter.
    return eur0.format(value(p));
  };

  const ticks = [1, 0.75, 0.5, 0.25, 0].map((f) => max * f);
  const empty = points.every((p) => p.count === 0);

  return (
    <section className="motion-safe:animate-[card-in_500ms_ease-out_both] rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.20)]">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent-text">
            <BarChartOutlined />
          </span>
          <span className="min-w-0">
            <span className="block text-[15px] font-bold leading-tight text-card-foreground">Évolution des revenus</span>
            <span className="block truncate text-[12px] text-muted-foreground">
              {mode === "heures"
                ? "Heures pointées / mois"
                : mode === "net"
                  ? "Salaire net estimé / mois"
                  : "Salaire brut estimé / mois"}
            </span>
          </span>
        </div>
        <Segmented options={modes} value={mode} onChange={(v) => setMode(v as Mode)} />
      </header>

      {empty ? (
        <p className="mt-6 text-[13px] text-muted-foreground">
          Pas encore de données. Pointe des vacations pour voir ta courbe ici.
        </p>
      ) : (
        <div className="mt-5 flex gap-2">
          <div className="tnum flex w-14 flex-col justify-between pb-6.5 pt-4.5 text-right text-[10.5px] leading-none text-muted-foreground">
            {ticks.map((t, i) => (
              <span key={i}>{axisLabel(t, mode)}</span>
            ))}
          </div>
          <div className="grid flex-1 grid-cols-6 items-end gap-2 sm:gap-3" role="img" aria-label={`Évolution ${mode} par mois`}>
            {points.map((p, i) => {
              const v = value(p);
              const height = p.count === 0 ? 3 : Math.max(10, Math.round((v / max) * 148));
              const isCurrent = i === points.length - 1;
              const active = hover === i;
              return (
                <div
                  key={p.key}
                  className="group relative flex min-w-0 flex-col items-center gap-1.5"
                  role="img"
                  aria-label={`${p.label} : ${p.count} vacation${p.count > 1 ? "s" : ""}, ${hoursLabel(p.hours)}, ${eur2.format(p.pay)} brut`}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover((h) => (h === i ? null : h))}
                >
                  <Tooltip
                    placement="top"
                    mouseEnterDelay={0}
                    title={
                      <div className="min-w-[168px] text-[12px]">
                        <p className="mb-1 font-semibold capitalize text-white">{p.label}</p>
                        <div className="space-y-0.5">
                          <div className="flex justify-between gap-4">
                            <span style={{ color: "rgba(255,255,255,0.65)" }}>Brut</span>
                            <span className="tnum font-semibold">{eur2.format(p.pay)}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span style={{ color: "rgba(255,255,255,0.65)" }}>Net</span>
                            <span className="tnum font-semibold">{eur2.format(brutToNet(p.pay, netRatio))}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span style={{ color: "rgba(255,255,255,0.65)" }}>Heures</span>
                            <span className="tnum font-semibold">{hoursLabel(p.hours)}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span style={{ color: "rgba(255,255,255,0.65)" }}>Vacations</span>
                            <span className="tnum font-semibold">{p.count}</span>
                          </div>
                        </div>
                      </div>
                    }
                  >
                    <span className={`tnum h-4 text-[10.5px] transition ${active ? "font-extrabold" : "font-bold"} text-card-foreground`}>
                      {p.count > 0 ? topLabel(p) : "0 €"}
                    </span>
                  </Tooltip>

                  <div className="flex h-37.5 w-full items-end">
                    <div
                      style={{ height: `${height}px` }}
                      className={`w-full rounded-md transition-[height,background-color] duration-500 ease-out ${
                        p.count === 0
                          ? "bg-muted"
                          : isCurrent || active
                            ? "bg-accent shadow-[0_4px_12px_rgba(249,115,22,0.35)]"
                            : "bg-accent/40 group-hover:bg-accent/65"
                      }`}
                    />
                  </div>
                  <span
                    className={`text-[11px] capitalize transition ${
                      isCurrent || active ? "font-semibold text-card-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {p.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
