"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, Trash2 } from "lucide-react";

export function DemoContentControl({
  demoContentRemoved,
  storageMode,
}: {
  demoContentRemoved: boolean;
  storageMode: "supabase" | "local_store";
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [removed, setRemoved] = useState(demoContentRemoved);
  const [message, setMessage] = useState<string | null>(null);

  const runAction = async (action: "remove_demo" | "restore_demo") => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/demo-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        demoContentRemoved?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setMessage(data.error || "Action failed.");
        return;
      }
      setRemoved(Boolean(data.demoContentRemoved));
      setMessage(data.message || "Updated.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border border-[#2C1E12] bg-[#ECE2CC] p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[10px] font-bold tracking-[0.18em] text-[#4A3522] uppercase">
            Super Admin Governance Control
          </p>
          <h2 className="mt-1 text-base font-bold text-[#111111] uppercase tracking-wider">
            Sample Demonstration Content &amp; &ldquo;Coming Soon&rdquo; State
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#2C1E12]">
            {removed
              ? "Sample demonstration articles, news, profiles, and events have been removed. Public pages display institutional Coming Soon notices until real research is published."
              : "Remove all sample demonstration articles, Intelligence Desk news, demonstration profiles, and sample events so the public site displays Coming Soon until real research is published."}
          </p>
          {storageMode === "local_store" && (
            <p className="mt-1.5 text-[11px] text-[#4A3522]">
              Running in Local Store Mode: connect Supabase credentials to persist changes permanently across serverless restarts.
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          {!removed ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => runAction("remove_demo")}
              className="inline-flex items-center gap-2 border border-[#2C1E12] bg-[#2C1E12] px-4 py-2.5 text-xs font-bold tracking-wider text-[#F6F1E3] uppercase hover:bg-[#111111] disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {busy ? "Removing Demo Content..." : "Remove Sample Demo Content"}
            </button>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => runAction("restore_demo")}
              className="inline-flex items-center gap-2 border border-[#4A3522] bg-[#F6F1E3] px-4 py-2.5 text-xs font-bold tracking-wider text-[#111111] uppercase hover:bg-[#2C1E12] hover:text-[#F6F1E3] disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {busy ? "Restoring..." : "Restore Sample Demo Content"}
            </button>
          )}
        </div>
      </div>

      {message && (
        <p role="status" className="mt-3 border-t border-[#4A3522]/35 pt-2.5 text-xs font-bold text-[#111111]">
          {message}
        </p>
      )}
    </div>
  );
}
