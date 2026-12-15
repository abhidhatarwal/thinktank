# Operations, Security, Backup & Maintenance Guide

## 1. Security Architecture

- **Authentication & Sessions**: Supabase Auth (production) or HMAC-SHA256 signed `HttpOnly`, `SameSite=Lax` cookies with `scrypt` salted password hashing (local store mode).
- **Role-Based Access Control (RBAC)**:
  - `super_admin`: Full platform governance, user/role assignment, settings, audit logs.
  - `admin`: Content, publications, contributors, events, registrations, enquiries, newsletter, navigation, settings.
  - `editor`: Article review, approval, scheduling, publishing, intelligence desk, taxonomy, SEO.
  - `researcher`: Draft creation, editing own drafts/revisions, submitting for review. Cannot publish directly.
  - `subscriber`: Bookmarking and newsletter preferences.
- **Enforcement Boundaries**:
  - `src/middleware.ts` protects `/admin/*`.
  - `src/app/admin/layout.tsx` validates cryptographic session + role on every render.
  - Every `/api/*` route validates inputs via Zod, checks sliding-window rate limits, and enforces `requireRole()`.
  - `SUPABASE_SERVICE_ROLE_KEY` is never exposed to browser components (`src/lib/supabase/server.ts` only).
- **HTTP Security Headers**: Configured in `next.config.ts` (`HSTS`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`).
- **Legal Policies**: Replace draft templates in `/admin/pages` (`/privacy-policy`, `/terms-of-use`, `/cookie-policy`, `/editorial-policy`, `/disclaimer`) after review by legal counsel prior to launch.

## 2. Backup & Recovery

- **Supabase PostgreSQL**:
  - Enable Daily Automated Backups and Point-in-Time Recovery (PITR) in Supabase Project Settings.
  - Periodic manual logical snapshot:
    ```bash
    pg_dump "$SUPABASE_DB_URL" --format=custom --no-owner --file="tdd-backup-$(date +%F).dump"
    ```
  - Recovery:
    ```bash
    pg_restore --clean --if-exists --no-owner --dbname="$SUPABASE_DB_URL" tdd-backup-YYYY-MM-DD.dump
    ```
- **Storage Buckets**: Replicate `public-media`, `publications-public`, and `publications-private` objects on a scheduled basis to cold object storage.
- **Local Store Mode**: Back up `.tdd-data/store.json` and `.tdd-data/uploads/`.

## 3. Maintenance & Monitoring Checklist

- **Weekly**: Review `/admin/reviews`, `/admin/enquiries`, and `/admin/audit-logs` for pending submissions and anomalous activity.
- **Monthly**: Run `npm audit`, rotate `SESSION_SECRET` / API keys if required, and verify backup restoration on a staging database.
- **Before Replacing Demonstration Content**: Remove or edit records marked `[Demonstration Profile]`, `[Demonstration Event]`, and demonstration datasets/country dossiers via `/admin`.
