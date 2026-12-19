import { requireAuth } from "@/lib/require-auth";
import { prisma } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { BackupRestoreForm } from "@/components/BackupRestoreForm";
import Link from "next/link";
import { Card } from "antd";

async function getShiftYears(): Promise<number[]> {
  const { userId } = await auth();
  if (!userId) throw new Error("Utilisateur non authentifié");
  const rows = await prisma.workShift.findMany({
    where: { userId },
    select: { startDate: true },
    orderBy: { startDate: "desc" },
  });
  const years = new Set(rows.map((r) => r.startDate.getUTCFullYear()));
  return [...years].sort((a, b) => b - a);
}

export default async function ExportsPage() {
  await requireAuth("/exports");
  const years = await getShiftYears();

  const now = new Date();
  const lastMonths = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 };
  });
  const pdfLabel = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });

  function exportLink(href: string, label: string) {
    return (
      <a
        href={href}
        download
        className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-[12px] font-medium text-on-accent transition hover:brightness-110"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4 text-[12px]">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="7 10 12 15 17 10" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="12" y1="15" x2="12" y2="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {label}
      </a>
    );
  }

  return (
    <main className="mt-4">
      <div className="min-w-0">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-[12.5px] font-medium text-card-foreground transition hover:border-accent/50 hover:text-accent-text"
        >
          Retour au tableau de bord
        </Link>

        <div className="mt-4">
          <h1 className="text-[30px] font-extrabold tracking-tight text-card-foreground">Exports</h1>
          <p className="mt-2 max-w-xl text-[15px] leading-7 text-muted-foreground">
            CSV compatible Excel pour tes vacations, et récapitulatif PDF mensuel (totaux brut/net + détail).
          </p>
        </div>

        <Card title="Récapitulatif PDF mensuel" extra={<p className="text-sm text-muted-foreground">12 derniers mois, avec totaux brut et net estimé.</p>}>
          <ul className="mt-4 space-y-2.5">
            {lastMonths.map((m) => (
              <li key={`${m.year}-${m.month}`} className="flex items-center justify-between gap-4 rounded-lg p-3 transition hover:bg-muted/50">
                <span className="tnum text-sm font-semibold capitalize text-card-foreground">{pdfLabel.format(new Date(Date.UTC(m.year, m.month - 1, 1)))}</span>
                {exportLink(`/api/exports/pdf?year=${m.year}&month=${m.month}`, "PDF")}
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Sauvegarde complète (JSON)" extra={<p className="text-sm text-muted-foreground">Paramètres, historique de taux, vacations et bulletins (métadonnées — les PDF restent dans Blob). La restauration fusionne sans écraser les doublons.</p>}>
          <div className="mt-4 flex flex-col gap-3">
            {exportLink("/api/backup", "Télécharger la sauvegarde (.json)")}
            <BackupRestoreForm />
          </div>
        </Card>

        <Card title="CSV — toutes les vacations" extra={<p className="text-sm text-muted-foreground">Un seul fichier, trié par date croissante.</p>}>
          <div className="mt-4">
            {exportLink("/api/exports/csv", "Télécharger tout (.csv)")}
          </div>
        </Card>

        {years.length > 0 && (
          <Card title="CSV par année">
            <ul className="mt-4 space-y-2.5">
              {years.map((y) => (
                <li key={y} className="flex items-center justify-between gap-4 rounded-lg p-3 transition hover:bg-muted/50">
                  <span className="tnum text-sm font-semibold text-card-foreground">{y}</span>
                  {exportLink(`/api/exports/csv?year=${y}`, "Télécharger")}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </main>
  );
}
