import crypto from "node:crypto";
import { cookies } from "next/headers";
import { mutateLocalStore, readLocalStore } from "../data/local-store";
import { hashPassword, hasMinimumRole, signSessionToken, verifyPassword, verifySessionToken } from "../security";
import { isSupabaseConfigured } from "../supabase/config";
import { createSupabaseAdminClient, createSupabaseServerClient } from "../supabase/server";
import type { RoleSlug, UserProfile } from "../types";

export const SESSION_COOKIE_NAME = "tdd_session";

export interface AuthSession {
  user: UserProfile;
  mode: "supabase" | "local_store";
}

export async function getCurrentSession(): Promise<AuthSession | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, email, full_name, role_slug, title, bio, avatar_url, is_active, email_verified, last_login_at, created_at")
      .eq("id", user.id)
      .single();

    if (!profile || !profile.is_active) return null;

    return {
      mode: "supabase",
      user: {
        id: profile.id,
        email: profile.email,
        fullName: profile.full_name,
        roleSlug: profile.role_slug as RoleSlug,
        title: profile.title ?? undefined,
        bio: profile.bio ?? undefined,
        avatarUrl: profile.avatar_url ?? undefined,
        isActive: profile.is_active,
        emailVerified: profile.email_verified,
        lastLoginAt: profile.last_login_at,
        createdAt: profile.created_at,
      },
    };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const payload = verifySessionToken(token);
  if (!payload) return null;

  const store = readLocalStore();
  const user = store.users.find((u) => u.id === payload.userId && u.isActive);
  if (!user) return null;

  const { passwordHash: _omit, ...safeProfile } = user;
  void _omit;
  return { user: safeProfile, mode: "local_store" };
}

export async function requireRole(minimumRole: RoleSlug): Promise<AuthSession> {
  const session = await getCurrentSession();
  if (!session) {
    throw new AuthError("Authentication required.", 401);
  }
  if (!hasMinimumRole(session.user.roleSlug, minimumRole)) {
    throw new AuthError("Forbidden: insufficient role permissions.", 403);
  }
  return session;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export async function authenticateWithPassword(
  email: string,
  password: string
): Promise<{ success: true; user: UserProfile; token?: string } | { success: false; error: string }> {
  const cleanEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return { success: false, error: "Authentication service unavailable." };
    const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
    if (error || !data.user) {
      return { success: false, error: error?.message || "Invalid credentials." };
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("id, email, full_name, role_slug, title, bio, avatar_url, is_active, email_verified, last_login_at, created_at")
      .eq("id", data.user.id)
      .single();

    if (!profile || !profile.is_active) {
      return { success: false, error: "Account is inactive or missing profile record." };
    }
    return {
      success: true,
      user: {
        id: profile.id,
        email: profile.email,
        fullName: profile.full_name,
        roleSlug: profile.role_slug as RoleSlug,
        title: profile.title ?? undefined,
        bio: profile.bio ?? undefined,
        avatarUrl: profile.avatar_url ?? undefined,
        isActive: profile.is_active,
        emailVerified: profile.email_verified,
        lastLoginAt: profile.last_login_at,
        createdAt: profile.created_at,
      },
    };
  }

  const store = readLocalStore();
  const found = store.users.find((u) => u.email.toLowerCase() === cleanEmail && u.isActive);
  if (!found || !verifyPassword(password, found.passwordHash)) {
    return { success: false, error: "Invalid email or password." };
  }

  mutateLocalStore((draft) => {
    const u = draft.users.find((x) => x.id === found.id);
    if (u) u.lastLoginAt = new Date().toISOString();
    draft.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: found.id,
      actorEmail: found.email,
      actorRole: found.roleSlug,
      action: "auth.login",
      resourceType: "profiles",
      resourceId: found.id,
      metadata: { mode: "local_store" },
      createdAt: new Date().toISOString(),
    });
  });

  const token = signSessionToken({ userId: found.id, email: found.email, roleSlug: found.roleSlug });
  const { passwordHash: _omit, ...safeProfile } = found;
  void _omit;
  return { success: true, user: safeProfile, token };
}

export async function registerSubscriberAccount(params: {
  fullName: string;
  email: string;
  password: string;
}): Promise<{ success: true; user: UserProfile; token?: string } | { success: false; error: string }> {
  const cleanEmail = params.email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const admin = createSupabaseAdminClient();
    if (!supabase) return { success: false, error: "Authentication service unavailable." };
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password: params.password,
      options: { data: { full_name: params.fullName } },
    });
    if (error || !data.user || (Array.isArray(data.user.identities) && data.user.identities.length === 0)) {
      return { success: false, error: "Unable to complete registration." };
    }
    if (admin) {
      await admin.from("profiles").upsert(
        {
          id: data.user.id,
          email: cleanEmail,
          full_name: params.fullName,
          role_slug: "subscriber",
          is_active: true,
          email_verified: false,
        },
        { onConflict: "id", ignoreDuplicates: true }
      );
    }
    return {
      success: true,
      user: {
        id: data.user.id,
        email: cleanEmail,
        fullName: params.fullName,
        roleSlug: "subscriber",
        isActive: true,
        emailVerified: false,
        createdAt: new Date().toISOString(),
      },
    };
  }

  const existing = readLocalStore().users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (existing) {
    return { success: false, error: "An account with this email address already exists." };
  }

  const created = mutateLocalStore((draft) => {
    const userRecord = {
      id: crypto.randomUUID(),
      email: cleanEmail,
      fullName: params.fullName.trim(),
      roleSlug: "subscriber" as const,
      isActive: true,
      emailVerified: false,
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword(params.password),
    };
    draft.users.push(userRecord);
    return userRecord;
  });

  const token = signSessionToken({ userId: created.id, email: created.email, roleSlug: created.roleSlug });
  const { passwordHash: _omit, ...safeProfile } = created;
  void _omit;
  return { success: true, user: safeProfile, token };
}

export async function clearSessionCookies(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) await supabase.auth.signOut();
  }
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function createPasswordResetToken(email: string): Promise<{ token: string | null }> {
  const cleanEmail = email.trim().toLowerCase();
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const redirectTo = `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/auth/reset-password`;
      await supabase.auth.resetPasswordForEmail(cleanEmail, { redirectTo });
    }
    return { token: null };
  }

  const store = readLocalStore();
  const user = store.users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (!user) return { token: null };

  const token = crypto.randomBytes(24).toString("hex");
  mutateLocalStore((draft) => {
    draft.passwordResetTokens = draft.passwordResetTokens.filter((t) => t.email !== cleanEmail);
    draft.passwordResetTokens.push({
      email: cleanEmail,
      token,
      expiresAt: new Date(Date.now() + 3600_000).toISOString(),
    });
  });
  return { token };
}

export async function resetPasswordWithToken(
  input: string | { token?: string; code?: string; tokenHash?: string },
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  const params = typeof input === "string" ? { token: input } : input;

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return { success: false, error: "Auth unavailable." };

    if (params.code) {
      const { error: exchErr } = await supabase.auth.exchangeCodeForSession(params.code);
      if (exchErr) return { success: false, error: exchErr.message };
    } else if (params.tokenHash) {
      const { error: otpErr } = await supabase.auth.verifyOtp({
        type: "recovery",
        token_hash: params.tokenHash,
      });
      if (otpErr) return { success: false, error: otpErr.message };
    } else if (!params.token) {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        return { success: false, error: "Valid recovery link or authenticated session required." };
      }
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { success: false, error: error.message };
    return { success: true };
  }

  if (!params.token || params.token.length < 6) {
    return { success: false, error: "Invalid or expired password reset token." };
  }

  const result = mutateLocalStore((draft) => {
    const entry = draft.passwordResetTokens.find(
      (t) => t.token === params.token && new Date(t.expiresAt).getTime() > Date.now()
    );
    if (!entry) return { success: false, error: "Invalid or expired password reset token." };
    const user = draft.users.find((u) => u.email.toLowerCase() === entry.email);
    if (!user) return { success: false, error: "Account not found." };
    user.passwordHash = hashPassword(newPassword);
    draft.passwordResetTokens = draft.passwordResetTokens.filter((t) => t.token !== params.token);
    return { success: true };
  });

  return result;
}
