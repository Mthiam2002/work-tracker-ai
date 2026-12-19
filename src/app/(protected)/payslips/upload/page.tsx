import { requireAuth } from "@/lib/require-auth";
import { PayslipUploadForm } from "@/components/PayslipUploadForm";
import Link from "next/link";

export default async function PayslipUploadPage() {
  await requireAuth("/payslips/upload");

  return (
    <main className="mt-4">
      <div className="min-w-0">
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/payslips"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-[12.5px] font-medium text-card-foreground transition hover:border-accent/50 hover:text-accent-text"
          >
            Retour aux bulletins
          </Link>
        </div>

        <div className="mt-4">
          <p className="inline-flex items-center gap-2 rounded-lg border border-border bg-muted px-3.5 py-1.5 text-xs font-medium text-card-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            PDF · max 10 Mo
          </p>
          <h1 className="mt-4 text-[30px] font-extrabold tracking-tight text-card-foreground">Ajouter un bulletin</h1>
          <p className="mt-2 max-w-xl text-[15px] leading-7 text-muted-foreground">
            Téléverse ton bulletin PDF et associe-lui une année (et un mois si tu veux) pour le retrouver trié.
          </p>
        </div>

        <section className="mt-4 rounded-lg border border-border bg-card p-5 shadow-[0_1px_2px_rgba(16,42,80,0.06)]">
          <PayslipUploadForm />
          <Link href="/payslips" className="mt-5 inline-block text-[12px] font-medium text-accent-text transition hover:underline">
            Voir mes bulletins →
          </Link>
        </section>
      </div>
    </main>
  );
}
