import Link from "next/link";
import { redirect } from "next/navigation";
import { ShiftForm } from "../ShiftForm";
import { duplicateLastShiftAsToday, getLastShift } from "../shifts-actions";
import { getUserSettings } from "../../settings/settings-actions";
import { getMonthShifts } from "../../dashboard/dashboard-queries";
import { MiniMonthCal } from "@/components/MiniMonthCal";
import { CopyShiftCard } from "@/components/CopyShiftCard";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function fmtTime(d: Date) {
  return new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(d);
}

function toTimeInput(d: Date) {
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

export default async function NewShiftPage() {
  const [last, settings] = await Promise.all([getLastShift().catch(() => null), getUserSettings().catch(() => null)]);
  const now = new Date();
  const monthShifts = await getMonthShifts(now.getFullYear(), now.getMonth() + 1).catch(() => []);
  const daysWith = [...new Set(monthShifts.map((s) => s.startDate.getUTCDate()))].sort((a, b) => a - b);
  const monthLabel = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" }).format(now);
  const monthLabelCap = monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1);

  async function duplicateAction() {
    "use server";
    await duplicateLastShiftAsToday();
    redirect("/dashboard");
  }

  const economy = {
    rate: settings?.rate ?? 12.33,
    nightMult: settings?.nightMult ?? 0.1,
    sundayMult: settings?.sundayMult ?? 0.1,
    holidayMult: settings?.holidayMult ?? 1.0,
    nightStart: settings?.nightStart ?? 21,
    nightEnd: settings?.nightEnd ?? 6,
    overtimeMult: settings?.overtimeMult ?? 0.25,
    netRatio: settings?.netRatio ?? 0.78,
  };

  const lastInfo = last
    ? { start: toTimeInput(last.startTime), end: toTimeInput(last.endTime), endsNextDay: last.endDate.getTime() !== last.startDate.getTime(), breakMinutes: last.breakMinutes, overtimeHours: last.overtimeHours }
    : null;

  const steps = [
    { n: "1", icon: "📅", title: "Choisissez le type de vacation", sub: "(journée, nuit, personnalisée)" },
    { n: "2", icon: "🕐", title: "Renseignez la date et les horaires", sub: "(le système détecte automatiquement les nuits et dimanches)" },
    { n: "3", icon: "€", title: "Voir le résultat en temps réel", sub: "(salaire, majorations, net estimé)" },
    { n: "4", icon: "✓", title: "Enregistrez votre vacation", sub: "et c'est terminé !" },
  ];

  const features = [
    { icon: "🚀", title: "Rapide", sub: "Pointage en quelques secondes" },
    { icon: "🛡️", title: "Fiable", sub: "Calcul automatique des majorations" },
    { icon: "🎯", title: "Clair", sub: "Résumé de vos revenus en temps réel" },
    { icon: "⭐", title: "Pratique", sub: "Copiez, répétez, gérez facilement" },
  ];

  return (
    <main className="mt-4">
      <div className="grid grid-cols-1 gap-5 2xl:grid-cols-[minmax(0,1fr)_290px]">
        {/* Colonne centrale */}
        <div className="min-w-0">
          <Link
            href="/calendar"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-[12.5px] font-medium text-card-foreground transition hover:border-[#1677ff]/50 hover:text-[#1677ff]"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3.5 w-3.5">
              <path d="M19 12H5M12 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Retour au calendrier
          </Link>

          <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="flex items-center gap-2.5 text-[26px] font-extrabold tracking-tight text-foreground sm:text-[30px]">
                Ajouter une vacation
              </h1>
              <p className="mt-1 text-[12.5px] text-muted-foreground">Enregistrez vos heures en quelques secondes.</p>
            </div>
            {last && (
              <form
                action={duplicateAction}
                className="flex items-center gap-3 rounded-lg border border-[#1677ff]/40 bg-[#1677ff]/[0.06] px-4 py-3"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-card text-[15px]">
                  🕐
                </span>
                <span>
                  <span className="block text-[12.5px] font-bold text-card-foreground">Reprendre ma dernière vacation</span>
                  <span className="tnum block text-[11px] text-muted-foreground">
                    {fmtTime(last.startTime)} → {fmtTime(last.endTime)} · {Math.round(last.totalHours)}h · pause {last.breakMinutes} min
                  </span>
                </span>
                <button
                  type="submit"
                  className="ml-2 shrink-0 rounded-lg bg-[#1677ff] px-4 py-2 text-[12px] font-semibold text-white transition hover:bg-[#4096ff]"
                >
                  Reprendre
                </button>
              </form>
            )}
          </div>

          <div className="mt-5">
            <ShiftForm economy={economy} showRepeatTile />
          </div>

          {/* Bandeau bas */}
          <div className="mt-4 rounded-lg border border-border bg-card p-5">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {features.map((f) => (
                <div key={f.title} className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1677ff]/12 text-[17px]">
                    {f.icon}
                  </span>
                  <span>
                    <span className="block text-[12.5px] font-bold text-card-foreground">{f.title}</span>
                    <span className="block text-[10.5px] leading-snug text-muted-foreground">{f.sub}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Rail droit */}
        <div className="flex min-w-0 flex-col gap-4">
          <section className="rounded-lg border border-border bg-card p-4">
            <h2 className="flex items-center gap-2 text-[15px] font-extrabold text-card-foreground">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4 text-[#faad14]">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Une expérience simple et rapide
            </h2>
            <p className="mt-0.5 text-[11.5px] text-muted-foreground">Moins de clics, plus d&apos;efficacité.</p>
            <ol className="mt-3 flex flex-col gap-2">
              {steps.map((s) => (
                <li key={s.n} className="flex items-center gap-3 rounded-lg border border-border bg-muted/50 p-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1677ff]/15 text-[12px] font-bold text-[#1677ff]">
                    {s.n}
                  </span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-card text-[15px]">{s.icon}</span>
                  <span className="min-w-0">
                    <span className="block text-[11.5px] font-bold leading-snug text-card-foreground">{s.title}</span>
                    <span className="block text-[10px] leading-snug text-muted-foreground">{s.sub}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-lg border border-border bg-card p-4">
            <h2 className="flex items-center gap-2 text-[13.5px] font-bold text-card-foreground">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4 text-[#1677ff]">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Autres vues disponibles
            </h2>
            <p className="mt-0.5 text-[11px] text-muted-foreground">Accédez à vos vacations d&apos;un simple clic.</p>
            <MiniMonthCal year={now.getFullYear()} month={now.getMonth() + 1} monthLabel={monthLabelCap} daysWith={daysWith} />
            <div className="mt-2.5 rounded-lg border border-border p-3">
              <p className="text-[11px] font-bold text-card-foreground">Légende</p>
              <ul className="mt-1.5 space-y-1 text-[10.5px] text-muted-foreground">
                <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#1677ff]" /> Vacation journée</li>
                <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-premium" /> Vacation nuit</li>
                <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#fa8c16]" /> Dimanche / Férié</li>
                <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-border-strong" /> En attente</li>
              </ul>
              <Link
                href="/calendar"
                className="mt-2 block rounded-lg bg-muted py-1.5 text-center text-[11px] font-semibold text-card-foreground transition hover:bg-[#1677ff]/10 hover:text-[#1677ff]"
              >
                Voir toutes →
              </Link>
            </div>
          </section>

          <CopyShiftCard last={lastInfo} />
        </div>
      </div>
    </main>
  );
}
