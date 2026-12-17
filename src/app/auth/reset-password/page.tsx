"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const code = searchParams.get("code") || "";
  const tokenHash = searchParams.get("token_hash") || "";
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: token || undefined, code: code || undefined, tokenHash: tokenHash || undefined, password }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setStatus({ ok: false, text: data.error || "Reset failed." });
    } else {
      setStatus({ ok: true, text: "Password updated. You may now sign in." });
    }
  };

  return (
    <div className="bg-[#F6F1E3] py-16 text-[#111111]">
      <div className="mx-auto max-w-md border border-[#2C1E12] bg-[#ECE2CC] p-8">
        <h1 className="text-2xl font-bold text-[#111111] uppercase tracking-wider">Set New Password</h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="password"
            required
            minLength={10}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password (minimum 10 characters)"
            className="w-full border border-[#4A3522] bg-[#F6F1E3] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2C1E12] focus:outline-none"
          />
          {status && (
            <div className={`border p-3 text-xs ${status.ok ? "border-[#4A3522] bg-[#F6F1E3] text-[#111111]" : "border-[#7A1F1F] bg-[#F2DFDB] text-[#4A1212]"}`}>
              {status.text}
            </div>
          )}
          <button type="submit" className="w-full border border-[#2C1E12] bg-[#2C1E12] py-3 text-xs font-bold tracking-widest text-[#F6F1E3] uppercase hover:bg-[#111111]">
            Update Password
          </button>
        </form>
        <p className="mt-4 text-center text-xs">
          <Link href="/auth/login" className="underline font-bold text-[#111111]">Return to Sign In</Link>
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
