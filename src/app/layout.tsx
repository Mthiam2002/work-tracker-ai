import type { Metadata, Viewport } from "next";
import { Fira_Sans, Fira_Code } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AntdProvider } from "@/components/AntdProvider";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";

const firaSans = Fira_Sans({
  variable: "--font-fira-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const firaCode = Fira_Code({
  variable: "--font-fira-code",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Work Tracker — heures & salaire",
  description: "Pointe tes vacations 12h, estime ton salaire, visualise ton calendrier et archive tes bulletins.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Work Tracker" },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#f97316",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={`${firaSans.variable} ${firaCode.variable}`}>
        <ServiceWorkerRegister />
        <ThemeProvider>
          <ClerkProvider>
            {/* `layer` : enveloppe les styles Ant Design dans @layer antd,
                pour qu'ils n'écrasent plus les utilitaires Tailwind (text-*). */}
            <AntdRegistry layer>
              <AntdProvider>{children}</AntdProvider>
            </AntdRegistry>
          </ClerkProvider>
        </ThemeProvider>
      </body>
    </html>
  )
  
}
