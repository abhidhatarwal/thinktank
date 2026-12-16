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
          ? "border-[#2D3E5E] text-[#ECE2CC] hover:border-[#4A3522]"
          : "border-[#8A7359] text-[#2C1E12] hover:border-[#2C1E12]"
      }`}
    >
      <LogOut className="h-3.5 w-3.5" /> Sign Out
    </button>
  );
}
