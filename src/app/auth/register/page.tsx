"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to create account.");
        return;
      }
      window.location.assign("/account");
    } catch {
      setError("Network error while registering.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F6F1E3] py-16">
      <div className="mx-auto max-w-md border border-[#8A7359] bg-white p-8">
        <p className="text-xs font-semibold tracking-widest text-[#4A3522] uppercase">Reader Membership</p>
        <h1 className="font-serif-display mt-2 text-2xl font-bold text-[#2C1E12]">Create Reader Account</h1>
        <p className="mt-1.5 text-xs text-[#3B2E22]">
          Bookmark research papers and articles for ongoing study.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold uppercase text-[#2C1E12]">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full border border-[#C9C1B2] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold uppercase text-[#2C1E12]">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full border border-[#C9C1B2] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="reg-pass" className="block text-xs font-semibold uppercase text-[#2C1E12]">
              Password (10+ chars, uppercase &amp; number)
            </label>
            <input
              id="reg-pass"
              type="password"
              required
              minLength={10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full border border-[#C9C1B2] px-3.5 py-2.5 text-sm"
            />
          </div>

          {error && <div className="border border-red-300 bg-red-50 p-3 text-xs text-red-900">{error}</div>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#2C1E12] py-3 text-xs font-semibold tracking-widest text-white uppercase hover:bg-[#111111]"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[#3B2E22]">
          Already registered?{" "}
          <Link href="/auth/login" className="font-semibold text-[#2C1E12] underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
