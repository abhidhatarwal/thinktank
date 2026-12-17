"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import { sanitizeInternalRedirectPath } from "@/lib/url-safety";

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

      const fallback = data.user.roleSlug === "subscriber" ? "/account" : "/admin";
      const destination = redirectTarget
        ? sanitizeInternalRedirectPath(redirectTarget, fallback)
        : fallback;
      window.location.assign(destination);
    } catch {
      setError("Network error during authentication.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F6F1E3] py-16">
      <div className="mx-auto max-w-md border border-[#2C1E12] bg-[#ECE2CC] p-8">
        <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-[#4A3522] uppercase">
          <Lock className="h-4 w-4" /> Institutional Access
        </div>
        <h1 className="mt-2 text-2xl font-bold text-[#111111] uppercase tracking-wider">
          Sign In to TDD
        </h1>
        <p className="mt-1.5 text-xs text-[#2C1E12]">
          Access editorial workflows, administrative tools, or your saved reader archive.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-bold uppercase tracking-wider text-[#111111]">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full border border-[#4A3522] bg-[#F6F1E3] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2C1E12] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="block text-xs font-bold uppercase tracking-wider text-[#111111]">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full border border-[#4A3522] bg-[#F6F1E3] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2C1E12] focus:outline-none"
            />
          </div>

          {error && (
            <div role="alert" className="border border-[#7A1F1F] bg-[#F2DFDB] p-3 text-xs text-[#4A1212]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full border border-[#2C1E12] bg-[#2C1E12] py-3 text-xs font-bold tracking-widest text-[#F6F1E3] uppercase hover:bg-[#111111] disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-[#4A3522]/45 pt-4 text-xs text-[#2C1E12]">
          <Link href="/auth/forgot-password" className="hover:text-[#111111] underline">
            Forgot Password?
          </Link>
          <Link href="/auth/register" className="font-bold text-[#111111] underline">
            Create Reader Account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-[#3B2E22]">Loading sign-in...</div>}>
      <LoginFormInner />
    </Suspense>
  );
}
