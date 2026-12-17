"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { canActorAssignRole, getRoleDisplayName } from "@/lib/rbac";
import type { RoleSlug, UserProfile } from "@/lib/types";

export function UsersAdminClient({ users, actorRole }: { users: UserProfile[]; actorRole: RoleSlug }) {
  const router = useRouter();
  const isSuperAdmin = actorRole === "super_admin";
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
    setMsg("User account saved.");
    setEmail("");
    setFullName("");
    setTitle("");
    setPassword("");
    router.refresh();
  };

  const changeRole = async (u: UserProfile, nextRole: RoleSlug) => {
    setMsg(null);
    const res = await fetch("/api/admin/users", {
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
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsg(data.error || "Permission denied.");
      return;
    }
    setMsg(`Updated ${u.fullName} to ${getRoleDisplayName(nextRole)}.`);
    router.refresh();
  };

  const toggleActive = async (u: UserProfile) => {
    setMsg(null);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        roleSlug: u.roleSlug,
        title: u.title,
        isActive: !u.isActive,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsg(data.error || "Permission denied.");
      return;
    }
    setMsg(`${u.fullName} marked ${!u.isActive ? "Active" : "Inactive"}.`);
    router.refresh();
  };

  return (
    <div className="space-y-8 text-[#111111]">
      <div className="border-b border-[#2C1E12] pb-4">
        <h1 className="text-2xl font-bold tracking-wider text-[#111111] uppercase">Users &amp; Permissions</h1>
        <p className="mt-1 text-xs text-[#4A3522]">
          {isSuperAdmin
            ? "Super Admin governance: manage all institutional accounts, including Administrators and Super Admins."
            : "Administrator access: add or manage Editor, Author, and Subscriber accounts."}
        </p>
      </div>

      <form onSubmit={handleSave} className="border border-[#4A3522] bg-[#ECE2CC] p-6 grid gap-3 sm:grid-cols-3">
        <input required type="email" placeholder="Email *" value={email} onChange={(e) => setEmail(e.target.value)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
        <input required placeholder="Full Name *" value={fullName} onChange={(e) => setFullName(e.target.value)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
        <select value={roleSlug} onChange={(e) => setRoleSlug(e.target.value as RoleSlug)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs">
          {isSuperAdmin && <option value="super_admin">Super Admin</option>}
          {isSuperAdmin && <option value="admin">Administrator</option>}
          <option value="editor">Editor</option>
          <option value="researcher">Author</option>
          <option value="subscriber">Subscriber</option>
        </select>
        <input placeholder="Title / Desk" value={title} onChange={(e) => setTitle(e.target.value)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
        <input type="password" minLength={10} placeholder="Initial Password (10+ chars)" value={password} onChange={(e) => setPassword(e.target.value)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
        <button type="submit" className="border border-[#2C1E12] bg-[#2C1E12] px-4 py-2 text-xs font-bold text-[#F6F1E3] uppercase hover:bg-[#111111]">
          Create / Update User
        </button>
        {msg && <p role="status" className="sm:col-span-3 text-xs font-bold text-[#111111]">{msg}</p>}
      </form>

      <div className="border border-[#4A3522] bg-[#ECE2CC] divide-y divide-[#4A3522]/25">
        {users.map((u) => {
          const canManageRow = canActorAssignRole(actorRole, u.roleSlug);
          return (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
              <div>
                <p className="font-bold text-[#111111]">
                  {u.fullName}{" "}
                  {!u.isActive && <span className="ml-1 border border-[#7A1F1F] bg-[#F2DFDB] px-1.5 py-0.5 text-[10px] text-[#4A1212] uppercase">Inactive</span>}
                </p>
                <p className="text-[#4A3522]">{u.email} {u.title ? `· ${u.title}` : ""}</p>
              </div>
              {canManageRow ? (
                <div className="flex items-center gap-2">
                  <select
                    value={u.roleSlug}
                    onChange={(e) => changeRole(u, e.target.value as RoleSlug)}
                    className="border border-[#4A3522] bg-[#F6F1E3] px-2.5 py-1 text-xs font-bold uppercase"
                  >
                    {isSuperAdmin && <option value="super_admin">Super Admin</option>}
                    {isSuperAdmin && <option value="admin">Administrator</option>}
                    <option value="editor">Editor</option>
                    <option value="researcher">Author</option>
                    <option value="subscriber">Subscriber</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => toggleActive(u)}
                    className="border border-[#4A3522] bg-[#F6F1E3] px-2.5 py-1 text-[11px] font-bold text-[#111111] uppercase hover:bg-[#2C1E12] hover:text-[#F6F1E3]"
                  >
                    {u.isActive ? "Deactivate" : "Activate"}
                  </button>
                </div>
              ) : (
                <span className="border border-[#4A3522] bg-[#F6F1E3] px-2.5 py-1 text-[11px] font-bold text-[#4A3522] uppercase">
                  {getRoleDisplayName(u.roleSlug)} (Super Admin Only)
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
