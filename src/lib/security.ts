import crypto from "node:crypto";
import { marked } from "marked";
import sanitizeHtml from "sanitize-html";
export {
  ROLE_HIERARCHY,
  hasMinimumRole,
  isStaffRole,
  canAccessAdminDashboard,
  canApproveOrPublishArticle,
  canManageSiteAdministration,
  canManageEditorialMembers,
  canActorAssignRole,
  canManageUsersAndAudit,
  canTransitionArticleStatus,
} from "./rbac";
import type { RoleSlug } from "./types";

// ----------------------------------------------------------------------------
// Cryptographic Password Hashing (scrypt) & HMAC Session Tokens
// ----------------------------------------------------------------------------
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function getSessionSecret(): string {
  return process.env.SESSION_SECRET || "tdd-local-dev-session-secret-change-in-production-2026";
}

export interface SignedSessionPayload {
  userId: string;
  email: string;
  roleSlug: RoleSlug;
  exp: number;
}

export function signSessionToken(payload: Omit<SignedSessionPayload, "exp">, ttlSeconds = 60 * 60 * 24 * 7): string {
  const fullPayload: SignedSessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto.createHmac("sha256", getSessionSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): SignedSessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;
  const expectedSig = crypto.createHmac("sha256", getSessionSecret()).update(encoded).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SignedSessionPayload;
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function hashIpAddress(ip: string): string {
  return crypto.createHash("sha256").update(`${ip}:${getSessionSecret()}`).digest("hex").slice(0, 24);
}

// ----------------------------------------------------------------------------
// Sliding-Window In-Memory Rate Limiter
// ----------------------------------------------------------------------------
const rateStore = new Map<string, number[]>();

export function checkRateLimit(key: string, limit: number, windowMs: number): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const timestamps = (rateStore.get(key) ?? []).filter((ts) => now - ts < windowMs);
  if (timestamps.length >= limit) {
    rateStore.set(key, timestamps);
    return { allowed: false, remaining: 0 };
  }
  timestamps.push(now);
  rateStore.set(key, timestamps);
  return { allowed: true, remaining: limit - timestamps.length };
}

// ----------------------------------------------------------------------------
// Markdown Rendering, Sanitization & Table of Contents Extraction
// ----------------------------------------------------------------------------
export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function extractTocFromMarkdown(markdown: string): TocHeading[] {
  const headings: TocHeading[] = [];
  const lines = markdown.split(/\r?\n/);
  for (const line of lines) {
    const h2 = line.match(/^##\s+(.+)$/);
    if (h2) {
      const text = h2[1].trim();
      headings.push({ id: slugifyHeading(text), text, level: 2 });
      continue;
    }
    const h3 = line.match(/^###\s+(.+)$/);
    if (h3) {
      const text = h3[1].trim();
      headings.push({ id: slugifyHeading(text), text, level: 3 });
    }
  }
  return headings;
}

export function renderSafeMarkdownHtml(markdown: string): string {
  const rawHtml = marked.parse(markdown, { gfm: true, breaks: false }) as string;

  // Inject deterministic IDs onto h2 and h3 for TOC anchor links
  const withIds = rawHtml.replace(/<(h[23])>([\s\S]*?)<\/\1>/gi, (_, tag: string, inner: string) => {
    const plain = inner.replace(/<[^>]+>/g, "").trim();
    const id = slugifyHeading(plain);
    return `<${tag} id="${id}">${inner}</${tag}>`;
  });

  return sanitizeHtml(withIds, {
    allowedTags: [
      "h1", "h2", "h3", "h4", "p", "br", "hr", "ul", "ol", "li",
      "blockquote", "strong", "em", "code", "pre", "a", "img",
      "table", "thead", "tbody", "tr", "th", "td", "sup", "sub", "figure", "figcaption",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
      h2: ["id"],
      h3: ["id"],
      th: ["align"],
      td: ["align"],
    },
    allowedSchemes: ["http", "https", "mailto"],
  });
}

export function estimateReadingTimeMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

// ----------------------------------------------------------------------------
// Citation Generators (APA, Chicago, MLA)
// ----------------------------------------------------------------------------
export function buildCitations(params: {
  authorName: string;
  title: string;
  year: number;
  publisher?: string;
  doi?: string | null;
}) {
  const cleanAuthor = params.authorName.replace(/\s*\[Demonstration Profile\]/gi, "").trim();
  const org = params.publisher || "Thuggee and Dacoity Department";
  const doiSuffix = params.doi ? ` https://doi.org/${params.doi}` : "";
  return {
    apa: `${cleanAuthor} (${params.year}). ${params.title}. ${org}.${doiSuffix}`,
    chicago: `${cleanAuthor}. "${params.title}." ${org} (${params.year}).${doiSuffix}`,
    mla: `${cleanAuthor}. "${params.title}." ${org}, ${params.year}.`,
  };
}
