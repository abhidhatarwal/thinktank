"use client";

import React from "react";
import { useRouter } from "next/navigation";
import type { ContactEnquiry } from "@/lib/types";
import { formatInstitutionalDate } from "@/lib/utils";

export function EnquiriesAdminClient({ enquiries }: { enquiries: ContactEnquiry[] }) {
  const router = useRouter();

  const updateStatus = async (id: string, status: ContactEnquiry["status"]) => {
    await fetch(`/api/contact/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#4A3522] pb-4">
        <h1 className="font-serif-display text-2xl font-bold text-[#111111]">Contact Enquiries</h1>
        <p className="text-xs text-[#4A3522]">Private administrative inbox for submitted institutional enquiries.</p>
      </div>

      <div className="space-y-4">
        {enquiries.length === 0 ? (
          <div className="border border-[#4A3522] bg-[#E4DDD0] p-6 text-xs text-[#4A3522]">
            No contact enquiries received yet.
          </div>
        ) : (
          enquiries.map((e) => (
            <div key={e.id} className="border border-[#4A3522] bg-[#E4DDD0] p-5 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="bg-[#2C1E12] px-2 py-0.5 text-[10px] font-semibold text-[#EDE7DB] uppercase">
                    {e.category}
                  </span>
                  <h2 className="font-serif-display mt-1 text-lg font-bold text-[#111111]">{e.subject}</h2>
                  <p className="text-[#4A3522]">
                    {e.fullName} ({e.email}){e.organisation ? ` · ${e.organisation}` : ""} · {formatInstitutionalDate(e.createdAt)}
                  </p>
                </div>
                <select
                  value={e.status}
                  onChange={(ev) => updateStatus(e.id, ev.target.value as ContactEnquiry["status"])}
                  className="border border-[#4A3522] px-2.5 py-1.5 text-xs font-semibold uppercase"
                >
                  <option value="new">New</option>
                  <option value="in_review">In Review</option>
                  <option value="responded">Responded</option>
                  <option value="archived">Archived</option>
                  <option value="spam">Spam</option>
                </select>
              </div>
              <p className="border-t border-[#4A3522]/30 pt-3 text-sm text-[#111111]">{e.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
