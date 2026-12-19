"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DashboardOutlined,
  CalendarOutlined,
  FileTextOutlined,
  DownloadOutlined,
  SettingOutlined,
} from "@ant-design/icons";

type Item = { href: string; label: string; icon: React.ReactNode };

type Section = { label: string; items: Item[] };

/** Navigation latérale style FlowBoard : sections labelisées, item actif en orange. */
const sections: Section[] = [
  {
    label: "Menu principal",
    items: [
      { href: "/dashboard", label: "Tableau de bord", icon: <DashboardOutlined /> },
      { href: "/calendar", label: "Calendrier", icon: <CalendarOutlined /> },
      { href: "/payslips", label: "Bulletins", icon: <FileTextOutlined /> },
      { href: "/exports", label: "Exports", icon: <DownloadOutlined /> },
    ],
  },
  {
    label: "Système",
    items: [{ href: "/settings", label: "Paramètres", icon: <SettingOutlined /> }],
  },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") return pathname === "/" || pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <nav className="mt-4 min-h-0 flex-1 overflow-y-auto px-3 pb-2" aria-label="Navigation principale">
      {sections.map((section) => (
        <div key={section.label}>
          <p className="px-3 pb-1.5 pt-4 text-[10.5px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
            {section.label}
          </p>
          <ul className="flex flex-col gap-1">
            {section.items.map((n) => {
              const active = isActive(pathname, n.href);
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] transition ${
                      active
                        ? "bg-accent font-semibold text-on-accent shadow-[0_4px_12px_rgba(249,115,22,0.30)]"
                        : "font-medium text-foreground/80 hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <span className={`flex h-4 w-4 items-center justify-center text-[15px] ${active ? "text-on-accent" : "text-foreground/90"}`}>
                      {n.icon}
                    </span>
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
