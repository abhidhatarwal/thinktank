import fs from "node:fs";
import path from "node:path";

const migrationsDir = path.join(process.cwd(), "supabase", "migrations");
const seedPath = path.join(process.cwd(), "supabase", "seed.sql");

const requiredTables = [
  "profiles",
  "roles",
  "permissions",
  "articles",
  "article_versions",
  "article_categories",
  "article_tags",
  "article_tag_relations",
  "authors",
  "publications",
  "publication_categories",
  "publication_downloads",
  "contributors",
  "contributor_expertise",
  "research_areas",
  "country_profiles",
  "regions",
  "intelligence_entries",
  "intelligence_sources",
  "datasets",
  "dataset_sources",
  "events",
  "event_speakers",
  "event_registrations",
  "newsletter_subscribers",
  "newsletter_campaigns",
  "newsletter_deliveries",
  "contact_enquiries",
  "media_assets",
  "website_pages",
  "navigation_items",
  "site_settings",
  "editorial_reviews",
  "audit_logs",
  "saved_articles",
  "consent_records",
];

const schemaSql = fs.readFileSync(path.join(migrationsDir, "001_initial_schema.sql"), "utf8");
const rlsSql = fs.readFileSync(path.join(migrationsDir, "002_rls_policies.sql"), "utf8");
const seedSql = fs.readFileSync(seedPath, "utf8");

let failed = false;

for (const table of requiredTables) {
  const createRegex = new RegExp(`CREATE TABLE IF NOT EXISTS public\\.${table}\\b`, "i");
  const rlsRegex = new RegExp(`ALTER TABLE public\\.${table} ENABLE ROW LEVEL SECURITY`, "i");
  if (!createRegex.test(schemaSql)) {
    console.error(`Missing CREATE TABLE for: ${table}`);
    failed = true;
  }
  if (!rlsRegex.test(rlsSql)) {
    console.error(`Missing RLS enablement for: ${table}`);
    failed = true;
  }
}

if (!seedSql.includes("INSERT INTO public.articles") || !seedSql.includes("INSERT INTO public.publications")) {
  console.error("Seed file missing core inserts.");
  failed = true;
}

if (failed) {
  process.exit(1);
}

console.log(`Validated ${requiredTables.length} core tables, RLS policies, and seed.sql successfully.`);
