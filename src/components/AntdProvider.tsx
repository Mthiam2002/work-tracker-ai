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
          // Liens antd (« Voir », etc.) : #f97316 sur blanc = 2,8:1
          // (sous le minimum AA 4,5:1). En clair on assombrit vers
          // orange-700 (≈5,2:1) ; en sombre #f97316 garde ≈7:1.
          colorLink: dark ? "#f97316" : "#c2410c",
          fontFamily: "var(--font-fira-sans), system-ui, -apple-system, sans-serif",
        },
        components: {
          Pagination: {
            // Page active du Table : même contraste que colorLink.
            itemActiveColor: dark ? "#f97316" : "#c2410c",
          },
        },
      }}
    >
      {/* App fournit les contextes message / modal / notification */}
      <AntApp>{children}</AntApp>
    </ConfigProvider>
  );
}
