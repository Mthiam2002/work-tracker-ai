import Link from "next/link";
import { eurLabel, hoursLabel } from "@/lib/format";

/**
 * Bandeau « Analyse du mois » : comparaison avec le mois précédent,
 * calculée à partir des vraies données de l'utilisateur.
 */
export function InsightsBanner({
  monthPay,
  prevPay,
  monthHours,
  monthCount,
  generatedAt,
}: {
  monthPay: number;
  prevPay: number;
  monthHours: number;
  monthCount: number;
  generatedAt: string;
}) {
  const hasComparison = prevPay > 0;
  const delta = hasComparison ? ((monthPay - prevPay) / prevPay) * 100 : 0;
  const up = delta >= 0;

  const headline = hasComparison
    ? up
      ? `Excellent mois ! Tes revenus brut progressent de ${Math.abs(delta).toFixed(1).replace(".", ",")} % par rapport au mois dernier.`
      : `Tes revenus brut reculent de ${Math.abs(delta).toFixed(1).replace(".", ",")} % par rapport au mois dernier — jette un œil à ton calendrier pour identifier les jours sans vacation.`
    : "C’est ton premier mois complet : continue de pointer tes vacations pour débloquer la comparaison mois à mois.";

  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.20)] sm:p-6">
      {/* Décor : halo orange + flèche montante */}
      <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-accent/20 blur-3xl" />
      <svg
        viewBox="0 0 120 60"
        className="pointer-events-none absolute bottom-3 right-40 hidden h-16 w-32 opacity-70 xl:block"
        aria-hidden="true"
      >
        <path d="M4 52 L34 36 L60 44 L84 20 L114 6" fill="none" stroke="#f97316" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M100 6 L114 6 L114 20" fill="none" stroke="#f97316" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      <div className="relative flex flex-wrap items-center justify-between gap-5">
        <div className="flex min-w-0 gap-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent-text">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-5 w-5">
              <path d="M12 3l1.8 4.7L18.5 9l-4.7 1.8L12 15.5l-1.8-4.7L5.5 9l4.7-1.3L12 3z" strokeLinejoin="round" />
              <path d="M18 15l.9 2.3L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.7L18 15z" strokeLinejoin="round" />
            </svg>
          </span>
          <div className="min-w-0">
            <h2 className="text-[15px] font-bold text-card-foreground">Analyse du mois</h2>
            <p className="mt-1 max-w-[640px] text-[13px] leading-relaxed text-muted-foreground">{headline}</p>
            <p className="tnum mt-1.5 text-[12.5px] font-semibold text-card-foreground">
              {hoursLabel(monthHours)} pointées · {monthCount} vacation{monthCount > 1 ? "s" : ""} · {eurLabel(monthPay)} brut
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-stretch gap-2">
          <Link
            href="/exports"
            className="rounded-lg bg-gradient-to-r from-[#d14409] to-[#c2410c] px-5 py-2.5 text-center text-[13px] font-semibold text-white shadow-[0_4px_14px_rgba(249,115,22,0.30)] transition hover:brightness-110"
          >
            Voir le rapport détaillé
          </Link>
          <span className="text-center text-[11px] text-muted-foreground">Généré le {generatedAt}</span>
        </div>
      </div>
    </section>
  );
}
