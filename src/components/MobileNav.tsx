"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "antd";
import type { MenuProps } from "antd";
import {
  DashboardOutlined,
  CalendarOutlined,
  FileTextOutlined,
  DownloadOutlined,
  SettingOutlined,
} from "@ant-design/icons";

type Item = { href: string; label: string; icon: React.ReactNode };

const nav: Item[] = [
  { href: "/dashboard", label: "Tableau de bord", icon: <DashboardOutlined /> },
  { href: "/calendar", label: "Calendrier", icon: <CalendarOutlined /> },
  { href: "/payslips", label: "Bulletins", icon: <FileTextOutlined /> },
  { href: "/exports", label: "Exports", icon: <DownloadOutlined /> },
  { href: "/settings", label: "Paramètres", icon: <SettingOutlined /> },
];

function currentKey(pathname: string): string {
  if (pathname === "/" || pathname === "/dashboard") return "/dashboard";
  const match = nav.find((n) => pathname === n.href || pathname.startsWith(`${n.href}/`));
  return match?.href ?? "/dashboard";
}

/** Navigation horizontale mobile (Menu Ant avec débordement « Plus »). */
export function MobileNav() {
  const pathname = usePathname();

  const items: MenuProps["items"] = nav.map((n) => ({
    key: n.href,
    icon: n.icon,
    label: <Link href={n.href}>{n.label}</Link>,
  }));

  return (
    <nav className="mt-3 lg:hidden">
      <Menu
        mode="horizontal"
        items={items}
        selectedKeys={[currentKey(pathname)]}
        style={{ border: 0, borderRadius: 8, background: "var(--card)" }}
      />
    </nav>
  );
}
