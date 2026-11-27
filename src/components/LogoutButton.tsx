"use client";

import { SignOutButton } from "@clerk/nextjs";
import { Button } from "antd";
import { LogoutOutlined } from "@ant-design/icons";

/**
 * Bouton de déconnexion (Clerk) pour la topbar des pages protégées.
 * Déconnecte puis redirige vers l'accueil.
 */
export function LogoutButton() {
  return (
    <SignOutButton redirectUrl="/">
      <Button
        type="text"
        shape="circle"
        danger
        title="Se déconnecter"
        aria-label="Se déconnecter"
        icon={<LogoutOutlined style={{ fontSize: 16 }} />}
      />
    </SignOutButton>
  );
}
