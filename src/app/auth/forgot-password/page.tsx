"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { message?: string };
      setMessage(data.message || "Reset instructions issued if account exists.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F6F1E3] py-16">
      <div className="mx-auto max-w-md border border-[#8A7359] bg-white p-8">
        <h1 className="font-serif-display text-2xl font-bold text-[#2C1E12]">Reset Password</h1>
        <p className="mt-1.5 text-xs text-[#3B2E22]">
          Enter your registered email address to receive password recovery instructions.
        </p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@institution.org"
            className="w-full border border-[#C9C1B2] px-3.5 py-2.5 text-sm"
          />
          {message && <div className="border border-[#4A3522] bg-[#ECE2CC] p-3 text-xs text-[#2C1E12]">{message}</div>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#2C1E12] py-3 text-xs font-semibold tracking-widest text-white uppercase"
          >
            {loading ? "Sending..." : "Request Password Reset"}
          </button>
        </form>
        <p className="mt-5 text-center text-xs">
          <Link href="/auth/login" className="text-[#2C1E12] underline">Back to Sign In</Link>
        </p>
      </div>
    </div>
  );
}
