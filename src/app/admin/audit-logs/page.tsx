import React from "react";
import { redirect } from "next/navigation";
import { canManageSiteAdministration } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { listAuditLogsAdmin } from "@/lib/services/repository";
import { formatInstitutionalDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  const session = await getCurrentSession();
  if (!session || !canManageSiteAdministration(session.user.roleSlug)) redirect("/admin");

  const logs = await listAuditLogsAdmin(100);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DFD8CA] pb-4">
        <h1 className="font-serif-display text-2xl font-bold text-[#101A2C]">Security &amp; Editorial Audit Logs</h1>
        <p className="text-xs text-[#747D89]">Immutable log of administrative mutations, logins, and workflow decisions.</p>
      </div>

      <div className="overflow-x-auto border border-[#DFD8CA] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#101A2C] text-white uppercase">
            <tr>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Resource</th>
              <th className="px-4 py-3">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECE7DC]">
            {logs.map((log) => (
              <tr key={log.id}>
                <td className="px-4 py-3 font-mono font-semibold text-[#101A2C]">{log.action}</td>
                <td className="px-4 py-3">{log.actorEmail || "System"}</td>
                <td className="px-4 py-3 uppercase text-[#B69A62]">{log.actorRole || "—"}</td>
                <td className="px-4 py-3 text-[#4A515B]">{log.resourceType}</td>
                <td className="px-4 py-3 text-[#747D89]">{formatInstitutionalDate(log.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
