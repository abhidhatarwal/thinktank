"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { RoleSlug, UserProfile } from "@/lib/types";

export function UsersAdminClient({ users }: { users: UserProfile[] }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [roleSlug, setRoleSlug] = useState<RoleSlug>("researcher");
  const [title, setTitle] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, fullName, roleSlug, title, isActive: true, password }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsg(data.error || "Unable to save user.");
      return;
    }
    setMsg("User account updated.");
    setEmail("");
    setFullName("");
    setPassword("");
    router.refresh();
  };

  const changeRole = async (u: UserProfile, nextRole: RoleSlug) => {
    await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        roleSlug: nextRole,
        title: u.title,
        isActive: u.isActive,
      }),
    });
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#4A3522] pb-4">
        <h1 className="font-serif-display text-2xl font-bold text-[#111111]">Users &amp; Permissions</h1>
        <p className="text-xs text-[#4A3522]">Super Admin governance for role-based access control.</p>
      </div>

      <form onSubmit={handleSave} className="border border-[#4A3522] bg-[#ECE2CC] p-6 grid gap-3 sm:grid-cols-3">
        <input required type="email" placeholder="Email *" value={email} onChange={(e) => setEmail(e.target.value)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
        <input required placeholder="Full Name *" value={fullName} onChange={(e) => setFullName(e.target.value)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
        <select value={roleSlug} onChange={(e) => setRoleSlug(e.target.value as RoleSlug)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs">
          <option value="super_admin">Super Admin</option>
          <option value="admin">Administrator</option>
          <option value="editor">Editor</option>
          <option value="researcher">Researcher / Author</option>
          <option value="subscriber">Subscriber</option>
        </select>
        <input placeholder="Title / Desk" value={title} onChange={(e) => setTitle(e.target.value)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
        <input type="password" minLength={10} placeholder="Initial Password (10+ chars)" value={password} onChange={(e) => setPassword(e.target.value)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
        <button type="submit" className="bg-[#2C1E12] px-4 py-2 text-xs font-semibold text-[#F6F1E3] uppercase">Create / Update User</button>
        {msg && <p className="sm:col-span-3 text-xs font-semibold">{msg}</p>}
      </form>

      <div className="border border-[#4A3522] bg-[#ECE2CC] divide-y divide-[#4A3522]/25">
        {users.map((u) => (
          <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
            <div>
              <p className="font-semibold text-[#111111]">{u.fullName}</p>
              <p className="text-[#4A3522]">{u.email} {u.title ? `· ${u.title}` : ""}</p>
            </div>
            <select
              value={u.roleSlug}
              onChange={(e) => changeRole(u, e.target.value as RoleSlug)}
              className="border border-[#4A3522] px-2.5 py-1 text-xs font-semibold uppercase"
            >
              <option value="super_admin">Super Admin</option>
              <option value="admin">Administrator</option>
              <option value="editor">Editor</option>
              <option value="researcher">Researcher</option>
              <option value="subscriber">Subscriber</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
