import type { ArticleStatus, RoleSlug } from "./types";

export const ROLE_HIERARCHY: Record<RoleSlug, number> = {
  super_admin: 100,
  admin: 80,
  editor: 60,
  researcher: 40,
  subscriber: 10,
};

export function getRoleDisplayName(role: RoleSlug | null | undefined): string {
  switch (role) {
    case "super_admin":
      return "Super Admin";
    case "admin":
      return "Administrator";
    case "editor":
      return "Editor";
    case "researcher":
      return "Author";
    case "subscriber":
      return "Subscriber";
    default:
      return "Reader";
  }
}

export function getRolePortalLabel(role: RoleSlug | null | undefined): string {
  switch (role) {
    case "super_admin":
      return "Super Admin Portal";
    case "admin":
      return "Admin Portal";
    case "editor":
      return "Editor Portal";
    case "researcher":
      return "Author Portal";
    default:
      return "Reader Account";
  }
}

export function hasMinimumRole(userRole: RoleSlug | null | undefined, requiredRole: RoleSlug): boolean {
  if (!userRole) return false;
  return (ROLE_HIERARCHY[userRole] ?? 0) >= ROLE_HIERARCHY[requiredRole];
}

export function isStaffRole(role: RoleSlug | null | undefined): boolean {
  return hasMinimumRole(role, "researcher");
}

export function canAccessAdminDashboard(role: RoleSlug | null | undefined): boolean {
  return hasMinimumRole(role, "researcher");
}

export function canApproveOrPublishArticle(role: RoleSlug | null | undefined): boolean {
  return hasMinimumRole(role, "editor");
}

export function canManageSiteAdministration(role: RoleSlug | null | undefined): boolean {
  return hasMinimumRole(role, "admin");
}

export function canManageEditorialMembers(role: RoleSlug | null | undefined): boolean {
  return hasMinimumRole(role, "admin");
}

export function canActorAssignRole(actorRole: RoleSlug, targetRole: RoleSlug): boolean {
  if (actorRole === "super_admin") return true;
  if (actorRole === "admin") {
    return targetRole === "editor" || targetRole === "researcher" || targetRole === "subscriber";
  }
  return false;
}

export function canManageUsersAndAudit(role: RoleSlug | null | undefined): boolean {
  return role === "super_admin";
}

export function canTransitionArticleStatus(
  role: RoleSlug,
  fromStatus: ArticleStatus,
  toStatus: ArticleStatus
): { allowed: boolean; reason?: string } {
  if (fromStatus === toStatus) return { allowed: true };

  if (role === "subscriber") {
    return { allowed: false, reason: "Subscribers cannot modify editorial articles." };
  }

  if (role === "researcher") {
    const allowedFrom: ArticleStatus[] = ["draft", "revision_required"];
    const allowedTo: ArticleStatus[] = ["draft", "submitted_for_review"];
    if (!allowedFrom.includes(fromStatus) || !allowedTo.includes(toStatus)) {
      return {
        allowed: false,
        reason: "Researchers may only edit drafts/revisions and submit them for editorial review.",
      };
    }
    return { allowed: true };
  }

  if (hasMinimumRole(role, "editor")) {
    return { allowed: true };
  }

  return { allowed: false, reason: "Insufficient permissions for workflow transition." };
}
