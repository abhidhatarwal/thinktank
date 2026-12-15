import React from "react";
import { redirect } from "next/navigation";
import { UsersAdminClient } from "@/components/admin/UsersAdminClient";
import { canManageUsersAndAudit } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { listUsersAdmin } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const session = await getCurrentSession();
  if (!session || !canManageUsersAndAudit(session.user.roleSlug)) redirect("/admin");
  const users = await listUsersAdmin();
  return <UsersAdminClient users={users} />;
}
