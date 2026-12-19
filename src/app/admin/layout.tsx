import React from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { canAccessAdminDashboard } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { getSiteSettings } from "@/lib/services/repository";

export const metadata: Metadata = {
  title: "Institutional Portal",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/auth/login?redirect=/admin");
  }
  if (!canAccessAdminDashboard(session.user.roleSlug)) {
    redirect("/account");
  }

  const settings = await getSiteSettings();

  return (
    <AdminShell
      user={session.user}
      mode={session.mode}
      portalVisibility={settings.portalVisibility}
    >
      {children}
    </AdminShell>
  );
}
