"use client";

import React from "react";
import { useRouter } from "next/navigation";
import type { EventRegistration } from "@/lib/types";
import { formatInstitutionalDate } from "@/lib/utils";

export function RegistrationsAdminClient({ registrations }: { registrations: EventRegistration[] }) {
  const router = useRouter();

  const updateStatus = async (id: string, approvalStatus: EventRegistration["approvalStatus"]) => {
    await fetch(`/api/events/registrations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approvalStatus }),
    });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DFD8CA] pb-4">
        <div>
          <h1 className="font-serif-display text-2xl font-bold text-[#101A2C]">Event Registrations</h1>
          <p className="text-xs text-[#747D89]">Approve attendees to issue private meeting links or export CSV rosters.</p>
        </div>
        <a
          href="/api/events/registrations/export"
          download="tdd-event-registrations.csv"
          className="bg-[#101A2C] px-4 py-2 text-xs font-semibold text-white uppercase"
        >
          Export Attendees CSV
        </a>
      </div>

      <div className="overflow-x-auto border border-[#DFD8CA] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#101A2C] text-white uppercase">
            <tr>
              <th className="px-4 py-3">Attendee</th>
              <th className="px-4 py-3">Event</th>
              <th className="px-4 py-3">Organisation</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECE7DC]">
            {registrations.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-[#747D89]">
                  No event registrations recorded yet.
                </td>
              </tr>
            ) : (
              registrations.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#101A2C]">{r.fullName}</p>
                    <p className="text-[#747D89]">{r.email}</p>
                  </td>
                  <td className="px-4 py-3">{r.eventTitle}</td>
                  <td className="px-4 py-3">{r.organisation || "—"}</td>
                  <td className="px-4 py-3 uppercase font-semibold">{r.approvalStatus}</td>
                  <td className="px-4 py-3 text-[#747D89]">{formatInstitutionalDate(r.registeredAt)}</td>
                  <td className="px-4 py-3 space-x-2">
                    <button type="button" onClick={() => updateStatus(r.id, "approved")} className="border border-emerald-500 bg-emerald-50 px-2.5 py-1 text-emerald-900">
                      Approve
                    </button>
                    <button type="button" onClick={() => updateStatus(r.id, "declined")} className="border border-red-300 bg-red-50 px-2.5 py-1 text-red-900">
                      Decline
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
