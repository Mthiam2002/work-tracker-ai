"use client";

import Link from "next/link";
import { ClockCircleOutlined } from "@ant-design/icons";
import type { ShiftItem } from "@/app/(protected)/dashboard/dashboard-queries";
import { hoursLabel, eurLabel } from "@/lib/format";

function fmtDate(iso: string) {
  const d = new Date(iso);
  const s = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "short", timeZone: "UTC" }).format(d);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function fmtTime(iso: string) {
  return new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(new Date(iso));
}

/**
 * Liste compacte « Dernières vacations » (style Recent Transactions
 * de FlowBoard) : icône, intitulé, montant + statut.
 */
export function RecentShifts({ items }: { items: ShiftItem[] }) {
  if (items.length === 0) {
    return (
      <p className="py-6 text-center text-[13px] text-muted-foreground">
        Aucune vacation pour le moment.{" "}
        <Link href="/shifts/new" className="font-semibold text-accent-text hover:underline">
          Ajouter la première →
        </Link>
      </p>
    );
  }

  return (
    <ul className="-mx-2">
      {items.map((s) => (
        <li key={s.id}>
          <Link
            href={`/shifts/${s.id}/edit`}
            title="Cliquer pour modifier cette vacation"
            className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-muted"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent-text">
              <ClockCircleOutlined />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13.5px] font-semibold text-card-foreground">{fmtDate(s.startDate)}</span>
              <span className="tnum block truncate text-[11.5px] text-muted-foreground">
                {fmtTime(s.startTime)} → {fmtTime(s.endTime)} · {hoursLabel(s.totalHours)}
              </span>
            </span>
            <span className="shrink-0 text-right">
              <span className="tnum block text-[13.5px] font-bold text-profit-text">+{eurLabel(s.estimatedPay)}</span>
              <span className="block text-[11px] font-medium text-profit-text/80">Pointée</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
