"use client";

import type { ReactNode } from "react";

type Tone = "accent" | "profit" | "premium" | "warning";

const tones: Record<Tone, { icon: string; tint: string }> = {
  accent: { icon: "bg-accent/15", tint: "text-accent-text" },
  profit: { icon: "bg-profit/15", tint: "text-profit-text" },
  premium: { icon: "bg-premium/15", tint: "text-premium-text" },
  warning: { icon: "bg-warning/15", tint: "text-warning-text" },
};

/**
 * Carte de statistique style FlowBoard : titre + pastille ronde
 * à droite, gros chiffre, contenu, puis le pied (sparkline).
 * Entrée décalée via `index`.
 */
export function StatCard({
  title,
  icon,
  tone = "accent",
  index = 0,
  children,
  footer,
}: {
  title: string;
  icon: ReactNode;
  tone?: Tone;
  index?: number;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const t = tones[tone];
  return (
    <div
      style={{ animationDelay: `${index * 70}ms` }}
      className="motion-safe:animate-[card-in_450ms_ease-out_both] rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.20)] transition duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[0_10px_28px_rgba(0,0,0,0.28)]"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-[13px] font-medium text-muted-foreground">{title}</span>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${t.icon} ${t.tint}`}>
          {icon}
        </span>
      </div>
      {children}
      {footer && <div className="mt-3">{footer}</div>}
    </div>
  );
}
