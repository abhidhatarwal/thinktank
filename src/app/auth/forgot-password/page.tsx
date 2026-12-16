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
    <div className="bg-[#F6F1E3] py-16 text-[#111111]">
      <div className="mx-auto max-w-md border border-[#2C1E12] bg-[#ECE2CC] p-8">
        <h1 className="text-2xl font-bold text-[#111111] uppercase tracking-wider">Reset Password</h1>
        <p className="mt-1.5 text-xs text-[#2C1E12]">
          Enter your registered email address to receive password recovery instructions.
        </p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@thetdd.online"
            className="w-full border border-[#4A3522] bg-[#F6F1E3] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2C1E12] focus:outline-none"
          />
          {message && <div className="border border-[#4A3522] bg-[#F6F1E3] p-3 text-xs text-[#111111]">{message}</div>}
          <button
            type="submit"
            disabled={loading}
            className="w-full border border-[#2C1E12] bg-[#2C1E12] py-3 text-xs font-bold tracking-widest text-[#F6F1E3] uppercase hover:bg-[#111111]"
          >
            {loading ? "Sending..." : "Request Password Reset"}
          </button>
        </form>
        <p className="mt-5 text-center text-xs">
          <Link href="/auth/login" className="text-[#111111] font-bold underline">Back to Sign In</Link>
        </p>
      </div>
    </div>
  );
}
