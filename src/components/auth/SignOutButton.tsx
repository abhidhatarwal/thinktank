"use client";

import React from "react";
import { LogOut } from "lucide-react";

export function SignOutButton({ dark = false }: { dark?: boolean }) {
  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/auth/login");
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      className={`inline-flex items-center gap-1.5 border px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
        dark
          ? "border-[#2D3E5E] text-[#F4F0E7] hover:border-[#B69A62]"
          : "border-[#D8D1C5] text-[#101A2C] hover:border-[#101A2C]"
      }`}
    >
      <LogOut className="h-3.5 w-3.5" /> Sign Out
    </button>
  );
}
