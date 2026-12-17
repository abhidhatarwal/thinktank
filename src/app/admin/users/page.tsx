import React from "react";
import { redirect } from "next/navigation";
import { UsersAdminClient } from "@/components/admin/UsersAdminClient";
import { canManageEditorialMembers } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { listUsersAdmin } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const session = await getCurrentSession();
  if (!session || !canManageEditorialMembers(session.user.roleSlug)) redirect("/admin");
  const users = await listUsersAdmin();
  return <UsersAdminClient users={users} actorRole={session.user.roleSlug} />;
}
