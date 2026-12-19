import { requireAuth } from "@/lib/require-auth";
import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import {
  getDashboardData,
  getMonthlyEvolution,
  getShiftsPage,
  getWeekdaySplit,
  getMonthCumulative,
} from "./dashboard-queries";
import { MonthlyChart } from "@/components/MonthlyChart";
import { ShiftsExplorer } from "@/components/ShiftsExplorer";
import { DashboardOverview } from "@/components/DashboardOverview";
import { WeekdayDonut } from "@/components/WeekdayDonut";
import { RecentShifts } from "@/components/RecentShifts";
import { CashFlow } from "@/components/CashFlow";
import { GoalsProgress, type Goal } from "@/components/GoalsProgress";
import { InsightsBanner } from "@/components/InsightsBanner";
import { getNetRatio, getHourlyRate } from "../settings/settings-actions";
import { brutToNet } from "@/lib/salary";
import { eurLabel, hoursLabel } from "@/lib/format";
import type { PeriodPair } from "@/components/DashboardOverview";

function pair(cur: { hours: number; pay: number; count: number }, prev: typeof cur, netRatio: number): PeriodPair {
  return {
    cur: { hours: cur.hours, pay: cur.pay, net: brutToNet(cur.pay, netRatio), count: cur.count },
    prev: { hours: prev.hours, pay: prev.pay, net: brutToNet(prev.pay, netRatio), count: prev.count },
  };
}

/** En-tête de carte dashboard (icône + titre + sous-titre). */
function CardHead({ title, subtitle, icon, action }: { title: string; subtitle: string; icon: React.ReactNode; action?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent-text">{icon}</span>
        <span className="min-w-0">
          <span className="block text-[15px] font-bold leading-tight text-card-foreground">{title}</span>
          <span className="block truncate text-[12px] text-muted-foreground">{subtitle}</span>
        </span>
      </div>
      {action}
    </header>
  );
}

const cardClass =
  "motion-safe:animate-[card-in_500ms_ease-out_both] rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.20)]";

const icons = {
  donut: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-[18px] w-[18px]">
      <path d="M12 3a9 9 0 109 9h-9V3z" strokeLinejoin="round" />
      <path d="M14.5 3.6A9 9 0 0120.4 9.5h-5.9V3.6z" strokeLinejoin="round" />
    </svg>
  ),
  list: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-[18px] w-[18px]">
      <path d="M4 6h16M4 12h16M4 18h10" strokeLinecap="round" />
    </svg>
  ),
  flow: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-[18px] w-[18px]">
      <path d="M3 17l5-5 4 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 8h4v4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  target: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-[18px] w-[18px]">
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3.5" />
    </svg>
  ),
  clock: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l2.5 1.5" strokeLinecap="round" />
    </svg>
  ),
  wallet: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
      <rect x="3" y="4.5" width="18" height="16" rx="2.5" />
      <path d="M3 9.5h18M8 2.5v4M16 2.5v4" strokeLinecap="round" />
    </svg>
  ),
  calendar: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
      <rect x="3" y="4.5" width="18" height="16" rx="2.5" />
      <path d="M3 9.5h18M8 2.5v4M16 2.5v4" strokeLinecap="round" />
    </svg>
  ),
};

/** Objectifs mensuels (heures & revenus) et hebdomadaire (vacations). */
const GOAL_HOURS = 150;
const GOAL_SHIFTS_WEEK = 5;

export default async function DashboardPage() {
  await requireAuth("/dashboard");
  const clerkUser = await currentUser().catch(() => null);
  const firstName = clerkUser?.firstName ?? "Mamoudou";

  const netRatio = await getNetRatio();
  const [{ week, month, year, prevWeek, prevMonth, prevYear }, evolution, initialShifts, split, cumulative, hourlyRate] =
    await Promise.all([
      getDashboardData(),
      getMonthlyEvolution(6),
      getShiftsPage({ page: 1, pageSize: 5 }),
      getWeekdaySplit(),
      getMonthCumulative(netRatio),
      getHourlyRate(),
    ]);

  const periods: Record<"week" | "month" | "year", PeriodPair> = {
    week: pair(week, prevWeek, netRatio),
    month: pair(month, prevMonth, netRatio),
    year: pair(year, prevYear, netRatio),
  };

  // Flux de revenus : delta net du mois vs mois précédent.
  const monthNet = brutToNet(month.pay, netRatio);
  const prevMonthNet = brutToNet(prevMonth.pay, netRatio);
  const cashDelta = prevMonthNet > 0 ? ((monthNet - prevMonthNet) / prevMonthNet) * 100 : null;

  const monthLabel = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(new Date());
  const generatedAt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(new Date());

  const revenueTarget = hourlyRate * GOAL_HOURS;
  const goals: Goal[] = [
    {
      label: "Heures du mois",
      value: month.hours,
      target: GOAL_HOURS,
      valueLabel: hoursLabel(month.hours),
      targetLabel: `${GOAL_HOURS} h`,
      tone: "accent",
      icon: icons.clock,
    },
    {
      label: "Revenus du mois (brut)",
      value: month.pay,
      target: revenueTarget,
      valueLabel: eurLabel(month.pay),
      targetLabel: eurLabel(revenueTarget),
      tone: "profit",
      icon: icons.wallet,
    },
    {
      label: "Vacations cette semaine",
      value: week.count,
      target: GOAL_SHIFTS_WEEK,
      valueLabel: `${week.count}`,
      targetLabel: `${GOAL_SHIFTS_WEEK}`,
      tone: "premium",
      icon: icons.calendar,
    },
  ];

  return (
    <main className="mt-4 space-y-4">
      {/* Salutation + 4 cartes KPI (sélecteur de période) */}
      <DashboardOverview firstName={firstName} data={periods} />

      {/* Évolution des revenus + répartition des heures */}
      <div className="grid grid-cols-1 gap-4 2xl:grid-cols-5">
        <div className="min-w-0 2xl:col-span-3">
          <MonthlyChart points={evolution} netRatio={netRatio} />
        </div>
        <section className={`${cardClass} min-w-0 2xl:col-span-2`}>
          <CardHead title="Répartition des heures" subtitle="Par jour de la semaine · ce mois-ci" icon={icons.donut} />
          <div className="mt-5">
            <WeekdayDonut split={split} />
          </div>
        </section>
      </div>

      {/* Dernières vacations + flux de revenus + objectifs */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        <section className={`${cardClass} min-w-0`}>
          <CardHead
            title="Dernières vacations"
            subtitle="Tes 5 dernières pointes"
            icon={icons.list}
            action={
              <Link href="/calendar" className="text-[12px] font-semibold text-accent-text transition hover:underline">
                Voir tout →
              </Link>
            }
          />
          <div className="mt-3">
            <RecentShifts items={initialShifts.items} />
          </div>
        </section>

        <section className={`${cardClass} min-w-0`}>
          <CardHead title="Flux de revenus" subtitle="Net cumulé · ce mois-ci" icon={icons.flow} />
          <div className="mt-3">
            <CashFlow
              points={cumulative.points}
              daysInMonth={cumulative.daysInMonth}
              totalNet={monthNet}
              deltaPct={cashDelta}
              monthLabel={monthLabel}
            />
          </div>
        </section>

        <section className={`${cardClass} min-w-0 lg:col-span-2 2xl:col-span-1`}>
          <CardHead title="Objectifs" subtitle="Suivi du mois en cours" icon={icons.target} />
          <div className="mt-5">
            <GoalsProgress goals={goals} />
          </div>
        </section>
      </div>

      {/* Analyse du mois */}
      <InsightsBanner
        monthPay={month.pay}
        prevPay={prevMonth.pay}
        monthHours={month.hours}
        monthCount={month.count}
        generatedAt={generatedAt}
      />

      {/* Toutes les vacations : recherche, tableau, édition */}
      <section className={cardClass}>
        <CardHead title="Vacations" subtitle="Recherche, édition et pagination" icon={icons.calendar} />
        <ShiftsExplorer initial={initialShifts} netRatio={netRatio} pageSize={5} />
      </section>
    </main>
  );
}
