import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Topbar } from "@/components/Topbar";
import { MobileNav } from "@/components/MobileNav";
import { ReminderBanner } from "@/components/ReminderBanner";
import { SidebarNav } from "@/components/SidebarNav";

function formatTopDate(d: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  })
    .format(d)
    .replace(".", "")
    .replace(/^(\w)/, (m) => m.toUpperCase());
}

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const clerkUser = await currentUser().catch(() => null);
  const firstName = clerkUser?.firstName ?? "Mamoudou";
  const lastName = clerkUser?.lastName ?? "Thiam";
  const fullName = `${firstName} ${lastName}`.trim();
  const initials = `${(firstName[0] ?? "M").toUpperCase()}${(lastName[0] ?? "T").toUpperCase()}`;
  const today = formatTopDate(new Date());

  return (
    <div className="min-h-screen bg-background font-sans text-foreground antialiased">
      <div className="mx-auto flex w-full max-w-[1440px] gap-4 px-4 py-4">
        {/* Sidebar gauche */}
        <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] w-[240px] shrink-0 flex-col rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.2)] lg:flex">
          <Link href="/dashboard" className="flex items-center gap-3 px-5 pt-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#fb923c] to-[#ea580c] text-on-accent shadow-[0_4px_14px_rgba(249,115,22,0.35)]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="h-5 w-5">
                <circle cx="12" cy="13" r="8" fill="white" fillOpacity="0.25" stroke="none" />
                <path d="M12 8v5l3.5 2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span>
              <span className="block text-[15px] font-bold leading-tight tracking-tight text-card-foreground">
                Work Tracker
              </span>
              <span className="block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Smart Time
              </span>
            </span>
          </Link>

          <SidebarNav />

          <div className="mt-auto flex flex-col gap-2.5 p-3">
            <Link
              href="/shifts/new"
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d14409] to-[#c2410c] px-4 py-2.5 text-[13px] font-semibold text-white shadow-[0_4px_14px_rgba(249,115,22,0.30)] transition hover:brightness-110"
            >
              <span aria-hidden="true">＋</span> Nouvelle vacation
            </Link>
            <div className="flex items-center gap-2.5 rounded-xl bg-muted px-3 py-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#fb923c] to-[#ea580c] text-[12px] font-bold text-on-accent">
                {initials}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold text-card-foreground">{fullName}</span>
                <span className="flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-profit" />
                  En ligne · Employé
                </span>
              </span>
            </div>
          </div>
        </aside>

        {/* Colonne principale */}
        <div className="min-w-0 flex-1">
          <Topbar today={today} />
          <MobileNav />

          <ReminderBanner />
          {children}
        </div>
      </div>
    </div>
  );
}
