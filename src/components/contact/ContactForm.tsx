"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

const CATEGORIES = [
  "General Enquiries",
  "Research Collaboration",
  "Media Enquiries",
  "Academic Partnerships",
  "Guest Contributions",
  "Internship Applications",
  "Event Invitations",
  "Other",
] as const;

export function ContactForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("General Enquiries");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          organisation,
          subject,
          category,
          message,
          honeypot,
        }),
      });
      const data = (await res.json()) as { id?: string; error?: string };
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Unable to submit enquiry." });
        return;
      }
      setFeedback({
        type: "success",
        message: "Your enquiry has been recorded and a confirmation notice has been prepared.",
      });
      setFullName("");
      setEmail("");
      setOrganisation("");
      setSubject("");
      setMessage("");
    } catch {
      setFeedback({ type: "error", message: "Network error while sending enquiry." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Honeypot spam protection */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-hp">Leave blank</label>
        <input id="contact-hp" type="text" tabIndex={-1} value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="block text-xs font-semibold uppercase tracking-wider text-[#2C1E12]">
            Full Name *
          </label>
          <input
            id="c-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1.5 w-full border border-[#4A3522] bg-[#ECE2CC] px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="c-email" className="block text-xs font-semibold uppercase tracking-wider text-[#2C1E12]">
            Email Address *
          </label>
          <input
            id="c-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 w-full border border-[#4A3522] bg-[#ECE2CC] px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-org" className="block text-xs font-semibold uppercase tracking-wider text-[#2C1E12]">
            Organisation (Optional)
          </label>
          <input
            id="c-org"
            type="text"
            value={organisation}
            onChange={(e) => setOrganisation(e.target.value)}
            className="mt-1.5 w-full border border-[#4A3522] bg-[#ECE2CC] px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="c-cat" className="block text-xs font-semibold uppercase tracking-wider text-[#2C1E12]">
            Enquiry Category *
          </label>
          <select
            id="c-cat"
            value={category}
            onChange={(e) => setCategory(e.target.value as (typeof CATEGORIES)[number])}
            className="mt-1.5 w-full border border-[#4A3522] bg-[#ECE2CC] px-3.5 py-2.5 text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="c-subject" className="block text-xs font-semibold uppercase tracking-wider text-[#2C1E12]">
          Subject *
        </label>
        <input
          id="c-subject"
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="mt-1.5 w-full border border-[#4A3522] bg-[#ECE2CC] px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label htmlFor="c-msg" className="block text-xs font-semibold uppercase tracking-wider text-[#2C1E12]">
          Message * (minimum 20 characters)
        </label>
        <textarea
          id="c-msg"
          rows={5}
          required
          minLength={20}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-1.5 w-full border border-[#4A3522] bg-[#ECE2CC] px-3.5 py-2.5 text-sm"
        />
      </div>

      {feedback && (
        <div
          role="status"
          className={`flex items-start gap-2 border p-3.5 text-xs ${
            feedback.type === "success"
              ? "border-[#4A3522] bg-[#ECE2CC] text-[#2C1E12]"
              : "border-red-400 bg-red-50 text-red-900"
          }`}
        >
          {feedback.type === "success" && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4A3522]" />}
          <span>{feedback.message}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 bg-[#2C1E12] px-6 py-3 text-xs font-semibold tracking-widest text-white uppercase hover:bg-[#111111] disabled:opacity-60"
      >
        <Send className="h-3.5 w-3.5 text-[#4A3522]" />
        {submitting ? "Submitting..." : "Submit Enquiry"}
      </button>
    </form>
  );
}
