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

  const labelCls = dark ? "text-[#F6F1E3]" : "text-[#111111]";
  const inputCls = dark
    ? "border-[#6E5A46] bg-[#21160D] text-[#F6F1E3] placeholder-[#B8A78D]"
    : "border-[#4A3522] bg-[#F6F1E3] text-[#111111] placeholder-[#6E5A46]";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="nl-name" className={`block text-xs font-bold tracking-wider uppercase ${labelCls}`}>
            Name (Optional)
          </label>
          <input
            id="nl-name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className={`mt-1.5 w-full border px-3 py-2 text-sm focus:border-[#111111] focus:outline-none ${inputCls}`}
          />
        </div>
        <div>
          <label htmlFor="nl-email" className={`block text-xs font-bold tracking-wider uppercase ${labelCls}`}>
            Email Address *
          </label>
          <input
            id="nl-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@institution.org"
            className={`mt-1.5 w-full border px-3 py-2 text-sm focus:border-[#111111] focus:outline-none ${inputCls}`}
          />
        </div>
      </div>

      <div>
        <span className={`block text-xs font-bold tracking-wider uppercase ${labelCls}`}>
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
                    ? "border-[#2C1E12] bg-[#2C1E12] text-[#F6F1E3] font-bold"
                    : dark
                    ? "border-[#6E5A46] text-[#E5D9BF] hover:border-[#F6F1E3]"
                    : "border-[#4A3522] bg-[#F6F1E3] text-[#111111] hover:bg-[#E5D9BF]"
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
          className="mt-0.5 h-4 w-4 accent-[#2C1E12]"
        />
        <span>
          I consent to receive archival briefings from the Thuggee and Dacoity Department (TDD) and acknowledge the Privacy Policy.
        </span>
      </label>

      {feedback && (
        <div
          role="status"
          className={`flex items-start gap-2 border p-3 text-xs ${
            feedback.type === "success"
              ? "border-[#2C1E12] bg-[#F6F1E3] text-[#111111]"
              : "border-red-700 bg-red-50 text-red-900"
          }`}
        >
          {feedback.type === "success" && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2C1E12]" />}
          <div>
            <p>{feedback.message}</p>
            {feedback.verifyUrl && (
              <a href={feedback.verifyUrl} className="mt-1 inline-block font-bold underline">
                Complete Local Verification Link →
              </a>
            )}
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 border border-[#2C1E12] bg-[#2C1E12] px-5 py-2.5 text-xs font-bold tracking-[0.14em] text-[#F6F1E3] uppercase hover:bg-[#111111] disabled:opacity-60 transition-colors"
      >
        <Mail className="h-4 w-4" />
        {submitting ? "Subscribing..." : "Subscribe"}
      </button>
    </form>
  );
}
