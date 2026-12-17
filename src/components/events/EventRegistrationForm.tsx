"use client";

import React, { useState } from "react";
import { CalendarCheck, CheckCircle2 } from "lucide-react";

export function EventRegistrationForm({ eventId, disabled }: { eventId: string; disabled?: boolean }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/events/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId, fullName, email, organisation, roleTitle, notes }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Registration failed." });
        return;
      }
      setFeedback({ type: "success", message: data.message || "Registration submitted." });
      setFullName("");
      setEmail("");
      setOrganisation("");
      setRoleTitle("");
      setNotes("");
    } catch {
      setFeedback({ type: "error", message: "Network error submitting registration." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="ev-name" className="block text-xs font-semibold uppercase tracking-wider text-[#2C1E12]">
          Full Name *
        </label>
        <input
          id="ev-name"
          type="text"
          required
          disabled={disabled}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="mt-1 w-full border border-[#4A3522] bg-[#E4DDD0] px-3 py-2 text-sm"
        />
      </div>
      <div>
        <label htmlFor="ev-email" className="block text-xs font-semibold uppercase tracking-wider text-[#2C1E12]">
          Email Address *
        </label>
        <input
          id="ev-email"
          type="email"
          required
          disabled={disabled}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full border border-[#4A3522] bg-[#E4DDD0] px-3 py-2 text-sm"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="ev-org" className="block text-xs font-semibold uppercase tracking-wider text-[#2C1E12]">
            Organisation
          </label>
          <input
            id="ev-org"
            type="text"
            disabled={disabled}
            value={organisation}
            onChange={(e) => setOrganisation(e.target.value)}
            className="mt-1 w-full border border-[#4A3522] bg-[#E4DDD0] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="ev-role" className="block text-xs font-semibold uppercase tracking-wider text-[#2C1E12]">
            Position / Role
          </label>
          <input
            id="ev-role"
            type="text"
            disabled={disabled}
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
            className="mt-1 w-full border border-[#4A3522] bg-[#E4DDD0] px-3 py-2 text-sm"
          />
        </div>
      </div>
      <div>
        <label htmlFor="ev-notes" className="block text-xs font-semibold uppercase tracking-wider text-[#2C1E12]">
          Brief Research Interest (Optional)
        </label>
        <textarea
          id="ev-notes"
          rows={2}
          disabled={disabled}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="mt-1 w-full border border-[#4A3522] bg-[#E4DDD0] px-3 py-2 text-sm"
        />
      </div>

      {feedback && (
        <div
          role="status"
          className={`flex items-start gap-2 border p-3 text-xs ${
            feedback.type === "success"
              ? "border-[#4A3522] bg-[#E4DDD0] text-[#2C1E12]"
              : "border-red-400 bg-red-50 text-red-900"
          }`}
        >
          {feedback.type === "success" && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4A3522]" />}
          <span>{feedback.message}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={disabled || submitting}
        className="inline-flex w-full items-center justify-center gap-2 bg-[#2C1E12] px-5 py-3 text-xs font-semibold tracking-widest text-white uppercase hover:bg-[#111111] disabled:opacity-50"
      >
        <CalendarCheck className="h-4 w-4 text-[#4A3522]" />
        {disabled ? "Registration Unavailable" : submitting ? "Submitting..." : "Submit Registration"}
      </button>
    </form>
  );
}
