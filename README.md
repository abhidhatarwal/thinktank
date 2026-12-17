# Thuggee and Dacoity Department (TDD) — Insight Unveiled.

An independent research and strategic analysis institutional platform built with Next.js App Router, TypeScript, Tailwind CSS, Supabase (PostgreSQL, Auth, Storage, Row Level Security), Resend + React Email, and Chart.js.

## 1. Architecture Overview

- **Public Institutional Platform**: Homepage, About TDD, Research & Analysis Archive, 10 Research Area programmes, Geopolitics, Strategic Affairs, Publication Library (with PDF downloads and APA/Chicago/MLA citations), TDD Intelligence Desk (Global Situation Monitor, Country Profiles, 9 Regional Hubs, Timelines, Data Visualisations, OSINT Research), Contributors Directory, Events & Registration, Contact Desk, Global Search, RSS (`/rss.xml`), and Sitemap (`/sitemap.xml`).
- **Editorial & Administrative Console (`/admin`)**: Role-protected CMS with 22 modules covering Overview, Articles & Markdown/Rich-Text Editor, 8-stage Editorial Review Workflow, Publications, Categories, Tags, Contributors, Intelligence Desk, Country Profiles, Datasets, Events, Registrations & CSV Export, Newsletter Campaigns & Subscriber Export, Contact Enquiries, Media Library, Users & Permissions, Website Pages, Navigation Management, SEO Management, Privacy-Conscious Analytics, Audit Logs, and General Settings.
- **Database & Storage Modes**:
  - **Production / Supabase Mode**: Activated automatically when `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are configured. Uses Supabase PostgreSQL (`supabase/migrations/001_initial_schema.sql`), Row Level Security (`supabase/migrations/002_rls_policies.sql`), Supabase Auth, and Supabase Storage buckets.
  - **Local Development Mode (No External Credentials Yet)**: When Supabase environment variables are absent, the server repository persists data cleanly in `.tdd-data/store.json` and uploads in `.tdd-data/uploads/` with HMAC-SHA256 signed `HttpOnly` session cookies and `scrypt` password hashing. External integrations (Supabase, Resend, OpenAI) report as **Awaiting Credentials** in `/admin` and `/api/health`.

## 2. Installation & Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Verification & Testing Accounts by Role

In **Production / Supabase Mode**, initial confirmed accounts for all five RBAC roles are seeded in Supabase Auth (`auth.users` & `public.profiles`) on `nuexzzesbyxkiwuzdthq`:

| Role | Production Email (Supabase) | Local Fallback Email | Password | Portal / Access Scope |
| --- | --- | --- | --- | --- |
| **Super Admin** (`super_admin`) | `superadmin@thetdd.online` | `superadmin@thetdd.online` *(or `LOCAL_ADMIN_EMAIL`)* | `TDD-Admin-Local-2026!` *(or `LOCAL_ADMIN_PASSWORD`)* | `Super Admin Portal` (`/admin`) — Full platform governance, manages Administrators & Super Admins, security audit logs, all CMS & settings |
| **Administrator** (`admin`) | `admin@thetdd.online` | `admin@thetdd.online` | `TDD-Administrator-2026!` | `Admin Portal` (`/admin`) — Adds/manages Editors, Authors & Subscribers; manages publications, contributors, events, registrations, newsletter, enquiries, settings |
| **Editor** (`editor`) | `editor@thetdd.online` | `editor@thetdd.online` | `TDD-Editor-Local-2026!` | `Editor Portal` (`/admin`) — Review submissions, approve/schedule/publish articles, taxonomy, intelligence desk, SEO |
| **Author** (`researcher`) | `author@thetdd.online` | `author@thetdd.online` | `TDD-Researcher-Local-2026!` | `Author Portal` (`/admin`) — Create/edit own drafts, submit for review (blocked from direct publishing) |
| **Subscriber** (`subscriber`) | `subscriber@thetdd.online` | `subscriber@thetdd.online` | `TDD-Subscriber-2026!` | `Reader Account` (`/account`) — Bookmark articles and manage reader preferences (blocked from `/admin`) |

> **Important Security Note**: Change these default verification passwords in Supabase Dashboard (`Authentication -> Users`) and `/auth/reset-password` prior to opening staff accounts externally.

## 3. Environment Variables

See [`.env.example`](.env.example) for the complete annotated list:
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server-only)
- `SESSION_SECRET`, `CSRF_SECRET`
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONTACT_NOTIFICATION_EMAIL`
- `OPENAI_API_KEY` (optional; platform operates fully without it)
- `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` (optional)

## 4. Supabase Setup, Migrations & Seed Data

1. Create a new Supabase project and copy your Project URL, `anon` key, and `service_role` key into `.env.local` (and Vercel Environment Variables).
2. Run the SQL migrations in order via the Supabase SQL Editor or Supabase CLI (`supabase db push`):
   - `supabase/migrations/001_initial_schema.sql` (37+ tables, UUID PKs, FKs, GIN full-text search indexes, triggers)
   - `supabase/migrations/002_rls_policies.sql` (Row Level Security on every table and storage bucket policies)
3. Load initial demonstration records:
   - Execute `supabase/seed.sql` in the Supabase SQL Editor.
4. Validate local migration files anytime with:
   ```bash
   npm run db:validate
   ```

## 5. Creating the Production Super Admin Account (Supabase)

1. Create the administrator user in **Supabase Dashboard -> Authentication -> Users**.
2. Copy the user's UUID and insert/update their profile role to `super_admin`:
   ```sql
   INSERT INTO public.profiles (id, email, full_name, role_slug, is_active, email_verified)
   VALUES ('<AUTH_USER_UUID>', 'admin@yourdomain.org', 'TDD Super Admin', 'super_admin', TRUE, TRUE)
   ON CONFLICT (id) DO UPDATE SET role_slug = 'super_admin', is_active = TRUE;
   ```

## 6. Email Provider Setup (Resend + React Email)

1. Verify your sending domain in Resend (SPF, DKIM, DMARC).
2. Set `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `CONTACT_NOTIFICATION_EMAIL`.
3. Templates in `src/emails/TddEmailTemplates.tsx` power all 12 transactional email flows (newsletter confirmation/welcome/campaigns, password reset, email verification, contact notifications, editorial workflow updates, event registration/cancellation, contributor invitations).

## 7. Deployment (Vercel)

1. Push the repository to GitHub/GitLab/Bitbucket and import into Vercel.
2. Add all production environment variables from `.env.example` in Vercel Project Settings.
3. Configure your custom domain and DNS (`A` / `CNAME`) in Vercel Domains; HTTPS is provisioned automatically.
4. Deploy and verify `/api/health`, `/sitemap.xml`, `/robots.txt`, `/rss.xml`, and `/admin`.

## 8. Testing & Verification

```bash
npm run typecheck
npm run lint
npm run db:validate
npm test
npm run test:e2e
npm run build
```

For Backup & Recovery, Security Architecture, and Ongoing Maintenance procedures, see [`docs/OPERATIONS_AND_SECURITY.md`](docs/OPERATIONS_AND_SECURITY.md).
