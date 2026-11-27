import { requireAuth } from "@/lib/require-auth";
import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import { getDashboardData, getMonthlyEvolution, getShiftsPage, type PeriodTotal } from "./dashboard-queries";
import { MonthlyChart } from "@/components/MonthlyChart";
import { ShiftsExplorer } from "@/components/ShiftsExplorer";
import { PeriodCards, type PeriodPair } from "@/components/PeriodCards";
import { CountUp } from "@/components/CountUp";
import { getNetRatio } from "../settings/settings-actions";
import { brutToNet } from "@/lib/salary";

function pair(cur: PeriodTotal, prev: PeriodTotal, netRatio: number): PeriodPair {
  return {
    cur: { hours: cur.hours, pay: cur.pay, net: brutToNet(cur.pay, netRatio), count: cur.count },
    prev: { hours: prev.hours, pay: prev.pay, net: brutToNet(prev.pay, netRatio), count: prev.count },
  };
}

export default async function DashboardPage() {
  await requireAuth("/dashboard");
  const clerkUser = await currentUser().catch(() => null);
  const firstName = clerkUser?.firstName ?? "Mamoudou";

  const [{ week, month, year, prevWeek, prevMonth, prevYear }, evolution, netRatio, initialShifts] = await Promise.all([
    getDashboardData(),
    getMonthlyEvolution(6),
    getNetRatio(),
    getShiftsPage({ page: 1, pageSize: 5 }),
  ]);

  const periods = {
    week: pair(week, prevWeek, netRatio),
    month: pair(month, prevMonth, netRatio),
    year: pair(year, prevYear, netRatio),
  };

  return (
    <main className="mt-4">
      {/* Colonne centrale */}
      <div className="min-w-0">
        {/* Hero */}
        <section
          className="relative overflow-hidden rounded-2xl text-white shadow-[0_1px_2px_rgba(16,42,80,0.12)] motion-safe:animate-[card-in_500ms_ease-out_both]"
          style={{ background: "linear-gradient(120deg, var(--panel-from) 0%, var(--panel-to) 100%)" }}
        >
          {/* Glow accent */}
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-accent/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-premium/20 blur-3xl" />
          {/* Grille subtile */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
              backgroundSize: "36px 36px",
              maskImage: "radial-gradient(ellipse at 75% 25%, black, transparent 75%)",
            }}
          />
          <div className="relative flex min-h-[168px] items-center justify-between gap-6 p-6 sm:p-7">
            <div>
              <p className="text-[15px] font-medium text-white/95">Bonjour {firstName} 👋</p>
              <h1 className="mt-1 text-[32px] font-extrabold leading-none tracking-tight">Tableau de bord</h1>
              <p className="mt-2 max-w-[380px] text-[13px] leading-snug text-white/75">
                Suivez vos heures, vos revenus et vos prochaines vacations en un coup d&apos;œil.
              </p>
            </div>
            {/* KPI glass */}
            <div className="hidden shrink-0 rounded-xl border border-white/20 bg-white/10 px-5 py-3.5 text-right backdrop-blur-sm md:block">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/65">
                Cette année
              </p>
              <p className="tnum mt-1 text-[22px] font-extrabold leading-none">
                <CountUp value={year.hours} kind="hours" />
              </p>
              <p className="tnum text-[13px] font-semibold text-white/85">
                <CountUp value={year.pay} kind="currency" />
              </p>
            </div>
          </div>
        </section>

        <PeriodCards data={periods} />

        <div className="mt-4">
          <MonthlyChart points={evolution} netRatio={netRatio} />
        </div>

        <section className="motion-safe:animate-[card-in_500ms_ease-out_both] mt-4 rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(16,42,80,0.06)] sm:p-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4"><rect x="3" y="4.5" width="18" height="16" rx="2.5" /><path d="M3 9.5h18M8 2.5v4M16 2.5v4" strokeLinecap="round" /></svg>
            </span>
            <h2 className="text-[15px] font-bold text-card-foreground">Vacations</h2>
            <span className="ml-auto flex items-center gap-2">
              <Link href="/calendar" className="text-[12px] font-semibold text-accent transition hover:underline">Voir le calendrier →</Link>
              <Link href="/shifts/new" className="rounded-full border border-accent/25 bg-accent/10 px-3.5 py-1.5 text-[12px] font-semibold text-accent transition hover:bg-accent/20">+ Ajouter</Link>
            </span>
          </div>
          <ShiftsExplorer initial={initialShifts} netRatio={netRatio} pageSize={5} />
        </section>
      </div>
    </main>
  );
}
