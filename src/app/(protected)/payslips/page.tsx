import { requireAuth } from "@/lib/require-auth";
import Link from "next/link";
import { getPayslips, getPayslipYears } from "./payslips-actions";
import { PayslipsTable, type Payslip } from "./PayslipsTable";

export default async function PayslipsPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  await requireAuth("/payslips");
  const params = await searchParams;
  const selectedYear = params.year ? Number(params.year) : undefined;
  const [years, payslips] = await Promise.all([
    getPayslipYears(),
    getPayslips(selectedYear && Number.isInteger(selectedYear) ? selectedYear : undefined),
  ]);

  return (
    <main className="mt-4">
      <div className="min-w-0">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-[12.5px] font-medium text-card-foreground transition hover:border-accent/50 hover:text-accent-text"
        >
          Retour au tableau de bord
        </Link>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[30px] font-extrabold tracking-tight text-card-foreground">Bulletins de paie</h1>
            <p className="mt-2 text-[15px] text-muted-foreground">
              {payslips.length} document{payslips.length > 1 ? "s" : ""} · triés par année.
            </p>
          </div>
          <Link
            href="/payslips/upload"
            className="rounded-lg bg-accent px-5 py-2.5 text-[12px] font-medium text-on-accent transition hover:brightness-110"
          >
            + Ajouter un bulletin
          </Link>
        </div>

        {years.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/payslips"
              className={`rounded-lg px-4 py-2 text-[12px] font-medium transition ${
                !selectedYear ? "bg-accent text-on-accent" : "border border-border bg-card text-card-foreground hover:bg-muted"
              }`}
            >
              Tous
            </Link>
            {years.map((y) => (
              <Link
                key={y}
                href={`/payslips?year=${y}`}
                className={`rounded-lg px-4 py-2 text-[12px] font-medium transition ${
                  selectedYear === y ? "bg-accent text-on-accent" : "border border-border bg-card text-card-foreground hover:bg-muted"
                }`}
              >
                {y}
              </Link>
            ))}
          </div>
        )}

        <section className="mt-4">
          <PayslipsTable payslips={payslips as Payslip[]} selectedYear={selectedYear} />
        </section>
      </div>
    </main>
  );
}
