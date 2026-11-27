"use client";

import { useEffect, useState, type ReactNode } from "react";
import { App as AntApp, ConfigProvider, theme } from "antd";
import frFR from "antd/locale/fr_FR";
import { useTheme } from "next-themes";

/**
 * Fournisseur Ant Design — thème officiel (#1677FF).
 * Clair par défaut ; bascule en darkAlgorithm si l'utilisateur
 * active le mode sombre via le bouton de thème.
 * À placer À L'INTÉRIEUR d'AntdRegistry (styles extraits côté serveur).
 */
export function AntdProvider({ children }: { children: ReactNode }) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const dark = mounted && resolvedTheme === "dark";

  return (
    <ConfigProvider
      locale={frFR}
      theme={{
        algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: "#1677ff",
          fontFamily: "var(--font-fira-sans), system-ui, -apple-system, sans-serif",
        },
      }}
    >
      {/* App fournit les contextes message / modal / notification */}
      <AntApp>{children}</AntApp>
    </ConfigProvider>
  );
}
