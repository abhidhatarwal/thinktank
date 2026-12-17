export function sanitizeInternalRedirectPath(target: string | null | undefined, fallback = "/admin"): string {
  if (!target) return fallback;
  const trimmed = target.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\") || /[\r\n\0]/.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}

export function isSafeHttpOrRelativeUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.startsWith("/\\")) {
    return !/[\r\n\0]/.test(trimmed);
  }
  try {
    const u = new URL(trimmed);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}
