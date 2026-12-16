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
    <div className="space-y-6 text-[#111111]">
      <div className="border-b border-[#2C1E12] pb-4">
        <h1 className="text-2xl font-bold tracking-wider text-[#111111] uppercase">Security &amp; Editorial Audit Logs</h1>
        <p className="text-xs text-[#4A3522]">Immutable log of administrative mutations, logins, and workflow decisions.</p>
      </div>

      <div className="overflow-x-auto border border-[#4A3522] bg-[#F6F1E3]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#2C1E12] text-[#F6F1E3] uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Resource</th>
              <th className="px-4 py-3">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A3522]/25">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-[#ECE2CC]">
                <td className="px-4 py-3 font-bold text-[#111111]">{log.action}</td>
                <td className="px-4 py-3">{log.actorEmail || "System"}</td>
                <td className="px-4 py-3 uppercase text-[#4A3522]">{log.actorRole || "—"}</td>
                <td className="px-4 py-3 text-[#2C1E12]">{log.resourceType}</td>
                <td className="px-4 py-3 text-[#4A3522]">{formatInstitutionalDate(log.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
