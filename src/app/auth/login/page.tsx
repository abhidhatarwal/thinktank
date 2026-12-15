"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";

function LoginFormInner() {
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { user?: { roleSlug: string }; error?: string };
      if (!res.ok || !data.user) {
        setError(data.error || "Invalid credentials.");
        return;
      }

      const destination =
        redirectTarget && redirectTarget.startsWith("/")
          ? redirectTarget
          : data.user.roleSlug === "subscriber"
          ? "/account"
          : "/admin";
      window.location.assign(destination);
    } catch {
      setError("Network error during authentication.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#FAF8F3] py-16">
      <div className="mx-auto max-w-md border border-[#DFD8CA] bg-white p-8">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-widest text-[#B69A62] uppercase">
          <Lock className="h-4 w-4" /> Institutional Access
        </div>
        <h1 className="font-serif-display mt-2 text-2xl font-bold text-[#101A2C]">
          Sign In to TDD
        </h1>
        <p className="mt-1.5 text-xs text-[#747D89]">
          Access editorial workflows, administrative tools, or your saved reader archive.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold uppercase tracking-wider text-[#101A2C]">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full border border-[#C9C1B2] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold uppercase tracking-wider text-[#101A2C]">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full border border-[#C9C1B2] px-3.5 py-2.5 text-sm"
            />
          </div>

          {error && (
            <div role="alert" className="border border-red-300 bg-red-50 p-3 text-xs text-red-900">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#101A2C] py-3 text-xs font-semibold tracking-widest text-white uppercase hover:bg-[#1E2E4A] disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-[#ECE7DC] pt-4 text-xs text-[#747D89]">
          <Link href="/auth/forgot-password" className="hover:text-[#101A2C] underline">
            Forgot Password?
          </Link>
          <Link href="/auth/register" className="font-semibold text-[#101A2C] hover:text-[#B69A62]">
            Create Reader Account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-[#747D89]">Loading sign-in...</div>}>
      <LoginFormInner />
    </Suspense>
  );
}
