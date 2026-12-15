"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setStatus({ ok: false, text: data.error || "Reset failed." });
    } else {
      setStatus({ ok: true, text: "Password updated. You may now sign in." });
    }
  };

  return (
    <div className="bg-[#FAF8F3] py-16">
      <div className="mx-auto max-w-md border border-[#DFD8CA] bg-white p-8">
        <h1 className="font-serif-display text-2xl font-bold text-[#101A2C]">Set New Password</h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="password"
            required
            minLength={10}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password (minimum 10 characters)"
            className="w-full border border-[#C9C1B2] px-3.5 py-2.5 text-sm"
          />
          {status && (
            <div className={`border p-3 text-xs ${status.ok ? "border-[#B69A62] bg-[#F4F0E7]" : "border-red-300 bg-red-50"}`}>
              {status.text}
            </div>
          )}
          <button type="submit" className="w-full bg-[#101A2C] py-3 text-xs font-semibold tracking-widest text-white uppercase">
            Update Password
          </button>
        </form>
        <p className="mt-4 text-center text-xs">
          <Link href="/auth/login" className="underline text-[#101A2C]">Return to Sign In</Link>
        </p>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm">Loading...</div>}>
      <ResetPasswordInner />
    </Suspense>
  );
}
