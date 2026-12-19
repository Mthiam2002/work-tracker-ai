"use client";

import { useEffect, useState, type ReactNode } from "react";
import { App as AntApp, ConfigProvider, theme } from "antd";
import frFR from "antd/locale/fr_FR";
import { useTheme } from "next-themes";

/**
 * Fournisseur Ant Design — accent orange FlowBoard (#f97316).
 * Sombre par défaut (cf. ThemeProvider) ; bascule en darkAlgorithm
 * si l'utilisateur active le mode sombre via le bouton de thème.
 * À placer À L'INTÉRIEUR d'AntdRegistry (styles extraits côté serveur).
 */
export function AntdProvider({ children }: { children: ReactNode }) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // Sombre par défaut (defaultTheme: "dark") : avant montage, on
  // suppose le thème par défaut pour éviter un flash de composants
  // clairs sur fond sombre. Les utilisateurs en thème clair basculent
  // après montage (une seule frame).
  const dark = mounted ? resolvedTheme === "dark" : resolvedTheme !== "light";

  return (
    <ConfigProvider
      locale={frFR}
      theme={{
        algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: "#f97316",
          colorInfo: "#f97316",
          colorLink: "#f97316",
          fontFamily: "var(--font-fira-sans), system-ui, -apple-system, sans-serif",
        },
      }}
    >
      {/* App fournit les contextes message / modal / notification */}
      <AntApp>{children}</AntApp>
    </ConfigProvider>
  );
}
