"use client";

import Link from "next/link";
import { CalendarOutlined, ClockCircleOutlined, SearchOutlined } from "@ant-design/icons";
import { Input } from "antd";
import { ThemeToggle } from "./ThemeToggle";
import { LogoutButton } from "./LogoutButton";

/**
 * Barre du haut des pages protégées (client : champs de recherche Ant).
 * Logo mobile + recherche + thème + déconnexion + date.
 */
export function Topbar({ today }: { today: string }) {
  return (
    <header className="flex items-center gap-3">
      <Link
        href="/dashboard"
        aria-label="Tableau de bord"
        className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#fb923c] to-[#ea580c] text-on-accent transition hover:brightness-110 lg:hidden"
      >
        <ClockCircleOutlined />
      </Link>

      <form action="/dashboard" method="get" className="max-w-[380px] flex-1">
        <Input
          name="q"
          allowClear
          size="large"
          prefix={<SearchOutlined style={{ color: "var(--muted-foreground)" }} />}
          placeholder="Rechercher une information, une période, ..."
          aria-label="Rechercher"
        />
      </form>

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <ThemeToggle />
        <LogoutButton />
        <span className="hidden items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-[13px] font-medium text-card-foreground sm:flex">
          <CalendarOutlined style={{ color: "var(--accent)" }} />
          {today}
        </span>
      </div>
    </header>
  );
}
