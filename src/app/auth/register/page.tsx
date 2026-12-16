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
    <div className="bg-[#F6F1E3] py-16 text-[#111111]">
      <div className="mx-auto max-w-md border border-[#2C1E12] bg-[#ECE2CC] p-8">
        <p className="text-xs font-bold tracking-widest text-[#4A3522] uppercase">Reader Membership</p>
        <h1 className="mt-2 text-2xl font-bold text-[#111111] uppercase tracking-wider">Create Reader Account</h1>
        <p className="mt-1.5 text-xs text-[#2C1E12]">
          Bookmark research papers and articles for ongoing study.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-bold uppercase text-[#111111]">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full border border-[#4A3522] bg-[#F6F1E3] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2C1E12] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="reg-email" className="block text-xs font-bold uppercase text-[#111111]">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full border border-[#4A3522] bg-[#F6F1E3] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2C1E12] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="reg-pass" className="block text-xs font-bold uppercase text-[#111111]">
              Password (10+ chars, uppercase &amp; number)
            </label>
            <input
              id="reg-pass"
              type="password"
              required
              minLength={10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full border border-[#4A3522] bg-[#F6F1E3] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#2C1E12] focus:outline-none"
            />
          </div>

          {error && <div className="border border-[#7A1F1F] bg-[#F2DFDB] p-3 text-xs text-[#4A1212]">{error}</div>}

          <button
            type="submit"
            disabled={loading}
            className="w-full border border-[#2C1E12] bg-[#2C1E12] py-3 text-xs font-bold tracking-widest text-[#F6F1E3] uppercase hover:bg-[#111111]"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[#2C1E12]">
          Already registered?{" "}
          <Link href="/auth/login" className="font-bold text-[#111111] underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
