"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail } from "lucide-react";

const DEFAULT_TOPICS = [
  "Geopolitics & International Relations",
  "National Security & Strategic Studies",
  "Defence & Military Affairs",
  "Intelligence Studies & OSINT",
  "Global Economics & Trade",
  "Technology & Cyber Policy",
];

export function NewsletterForm({ dark = false }: { dark?: boolean }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [consentGiven, setConsentGiven] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string; verifyUrl?: string } | null>(null);

  const toggleInterest = (topic: string) => {
    setInterests((prev) => (prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!consentGiven) {
      setFeedback({ type: "error", message: "Please confirm your consent to receive institutional briefings." });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          fullName,
          researchInterests: interests,
          consentGiven: true,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string; verificationUrl?: string };
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Unable to complete subscription." });
        return;
      }
      setFeedback({
        type: "success",
        message: data.message || "Subscription recorded.",
        verifyUrl: data.verificationUrl,
      });
      setEmail("");
      setFullName("");
      setInterests([]);
      setConsentGiven(false);
    } catch {
      setFeedback({ type: "error", message: "Network error while subscribing. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  const labelCls = dark ? "text-[#E7E2D8]" : "text-[#17191D]";
  const inputCls = dark
    ? "border-[#2D3E5E] bg-[#17191D] text-white placeholder-[#747D89]"
    : "border-[#C9C1B2] bg-white text-[#17191D] placeholder-[#747D89]";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="nl-name" className={`block text-xs font-medium tracking-wider uppercase ${labelCls}`}>
            Name (Optional)
          </label>
          <input
            id="nl-name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className={`mt-1.5 w-full border px-3.5 py-2.5 text-sm focus:border-[#B69A62] focus:outline-none ${inputCls}`}
          />
        </div>
        <div>
          <label htmlFor="nl-email" className={`block text-xs font-medium tracking-wider uppercase ${labelCls}`}>
            Email Address *
          </label>
          <input
            id="nl-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@institution.org"
            className={`mt-1.5 w-full border px-3.5 py-2.5 text-sm focus:border-[#B69A62] focus:outline-none ${inputCls}`}
          />
        </div>
      </div>

      <div>
        <span className={`block text-xs font-medium tracking-wider uppercase ${labelCls}`}>
          Research Interests (Optional)
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {DEFAULT_TOPICS.map((topic) => {
            const active = interests.includes(topic);
            return (
              <button
                key={topic}
                type="button"
                onClick={() => toggleInterest(topic)}
                className={`border px-2.5 py-1 text-xs transition-colors ${
                  active
                    ? "border-[#B69A62] bg-[#B69A62] text-[#101A2C] font-semibold"
                    : dark
                    ? "border-[#2D3E5E] text-[#D8D3C8] hover:border-[#B69A62]"
                    : "border-[#D8D1C5] bg-white text-[#17191D] hover:border-[#B69A62]"
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </div>

      <label className={`flex items-start gap-2.5 text-xs ${labelCls}`}>
        <input
          type="checkbox"
          checked={consentGiven}
          onChange={(e) => setConsentGiven(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-[#B69A62]"
        />
        <span>
          I consent to receive research briefings from the Thuggee and Dacoity Department (TDD) and acknowledge the Privacy Policy.
        </span>
      </label>

      {feedback && (
        <div
          role="status"
          className={`flex items-start gap-2 border p-3 text-xs ${
            feedback.type === "success"
              ? "border-[#B69A62] bg-[#F4F0E7] text-[#101A2C]"
              : "border-red-400 bg-red-50 text-red-900"
          }`}
        >
          {feedback.type === "success" && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B69A62]" />}
          <div>
            <p>{feedback.message}</p>
            {feedback.verifyUrl && (
              <a href={feedback.verifyUrl} className="mt-1 inline-block font-semibold underline">
                Complete Local Verification Link →
              </a>
            )}
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 bg-[#B69A62] px-6 py-3 text-xs font-semibold tracking-[0.16em] text-[#101A2C] uppercase hover:bg-[#C8AE76] disabled:opacity-60 transition-colors"
      >
        <Mail className="h-4 w-4" />
        {submitting ? "Subscribing..." : "Subscribe"}
      </button>
    </form>
  );
}
