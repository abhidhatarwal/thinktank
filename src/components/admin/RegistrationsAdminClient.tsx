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
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#4A3522] pb-4">
        <div>
          <h1 className="font-serif-display text-2xl font-bold text-[#111111]">Event Registrations</h1>
          <p className="text-xs text-[#4A3522]">Approve attendees to issue private meeting links or export CSV rosters.</p>
        </div>
        <a
          href="/api/events/registrations/export"
          download="tdd-event-registrations.csv"
          className="bg-[#2C1E12] px-4 py-2 text-xs font-semibold text-[#F6F1E3] uppercase"
        >
          Export Attendees CSV
        </a>
      </div>

      <div className="overflow-x-auto border border-[#4A3522] bg-[#ECE2CC]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#2C1E12] text-[#F6F1E3] uppercase">
            <tr>
              <th className="px-4 py-3">Attendee</th>
              <th className="px-4 py-3">Event</th>
              <th className="px-4 py-3">Organisation</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A3522]/25">
            {registrations.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-[#4A3522]">
                  No event registrations recorded yet.
                </td>
              </tr>
            ) : (
              registrations.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#111111]">{r.fullName}</p>
                    <p className="text-[#4A3522]">{r.email}</p>
                  </td>
                  <td className="px-4 py-3">{r.eventTitle}</td>
                  <td className="px-4 py-3">{r.organisation || "—"}</td>
                  <td className="px-4 py-3 uppercase font-semibold">{r.approvalStatus}</td>
                  <td className="px-4 py-3 text-[#4A3522]">{formatInstitutionalDate(r.registeredAt)}</td>
                  <td className="px-4 py-3 space-x-2">
                    <button type="button" onClick={() => updateStatus(r.id, "approved")} className="border border-[#2C1E12] bg-[#2C1E12] px-2.5 py-1 font-bold text-[#F6F1E3] hover:bg-[#111111]">
                      Approve
                    </button>
                    <button type="button" onClick={() => updateStatus(r.id, "declined")} className="border border-[#7A1F1F] bg-[#F2DFDB] px-2.5 py-1 text-[#4A1212]">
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
