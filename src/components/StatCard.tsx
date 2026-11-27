"use client";

import type { ReactNode } from "react";
import { Card } from "antd";

type Tone = "accent" | "profit" | "premium" | "warning";

const tones: Record<Tone, { icon: string; tint: string; text: string }> = {
  accent: {
    icon: "bg-accent",
    tint: "text-accent",
    text: "text-accent",
  },
  profit: {
    icon: "bg-profit",
    tint: "text-profit",
    text: "text-profit",
  },
  premium: {
    icon: "bg-premium",
    tint: "text-premium",
    text: "text-premium",
  },
  warning: {
    icon: "bg-warning",
    tint: "text-warning",
    text: "text-warning",
  },
};

/**
 * Carte de statistique (Ant Design Card) — hover discret,
 * entrée décalée via `index`.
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
    <Card
      size="small"
      style={{ animationDelay: `${index * 70}ms` }}
      className="motion-safe:animate-[card-in_450ms_ease-out_both] transition-shadow duration-200 hover:shadow-[0_6px_20px_rgba(0,0,0,0.08)]"
    >
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-muted-foreground">{title}</span>
        <span className={`flex h-7 w-7 items-center justify-center rounded-md text-white ${t.icon}`}>
          {icon}
        </span>
      </div>
      {children}
      {footer && <div className="mt-1">{footer}</div>}
    </Card>
  );
}
