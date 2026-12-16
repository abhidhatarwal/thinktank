-- ============================================================================
-- THUGGEE AND DACOITY DEPARTMENT (TDD)
-- Migration 001: Complete Relational Database Schema
-- PostgreSQL / Supabase compatible
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ----------------------------------------------------------------------------
-- Trigger utility: automatic updated_at maintenance
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ----------------------------------------------------------------------------
-- 1. roles
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE CHECK (slug IN ('super_admin', 'admin', 'editor', 'researcher', 'subscriber')),
  name TEXT NOT NULL,
  description TEXT,
  hierarchy_level INTEGER NOT NULL DEFAULT 10,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. permissions & role_permissions
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  resource TEXT NOT NULL,
  action TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.role_permissions (
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (role_id, permission_id)
);

-- ----------------------------------------------------------------------------
-- 3. profiles (linked to auth.users in Supabase)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role_id UUID REFERENCES public.roles(id) ON DELETE SET NULL,
  role_slug TEXT NOT NULL DEFAULT 'subscriber' CHECK (role_slug IN ('super_admin', 'admin', 'editor', 'researcher', 'subscriber')),
  avatar_url TEXT,
  title TEXT,
  bio TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_profiles_role_slug ON public.profiles(role_slug);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

-- ----------------------------------------------------------------------------
-- 4. research_areas
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.research_areas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  short_description TEXT NOT NULL,
  overview TEXT NOT NULL,
  key_questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  icon_name TEXT DEFAULT 'Compass',
  cover_image_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT TRUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  seo_title TEXT,
  seo_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- ----------------------------------------------------------------------------
-- 5. article_categories
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.article_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  research_area_id UUID REFERENCES public.research_areas(id) ON DELETE SET NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 6. article_tags
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.article_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 7. contributors & 8. contributor_expertise & 9. authors
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contributors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  slug TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role_title TEXT NOT NULL CHECK (
    role_title IN (
      'Founder',
      'Director',
      'Research Director',
      'Senior Research Fellow',
      'Research Fellow',
      'Associate Fellow',
      'Visiting Fellow',
      'Research Associate',
      'Guest Contributor',
      'Editorial Board Member'
    )
  ),
  position_summary TEXT NOT NULL,
  biography TEXT NOT NULL,
  photo_url TEXT,
  academic_qualifications TEXT,
  professional_experience TEXT,
  research_interests JSONB NOT NULL DEFAULT '[]'::jsonb,
  linkedin_url TEXT,
  website_url TEXT,
  email TEXT,
  is_demonstration BOOLEAN NOT NULL DEFAULT TRUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_contributors_slug ON public.contributors(slug);
CREATE INDEX IF NOT EXISTS idx_contributors_active ON public.contributors(is_active) WHERE deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS public.contributor_expertise (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contributor_id UUID NOT NULL REFERENCES public.contributors(id) ON DELETE CASCADE,
  research_area_id UUID REFERENCES public.research_areas(id) ON DELETE SET NULL,
  topic TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.authors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contributor_id UUID REFERENCES public.contributors(id) ON DELETE SET NULL,
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  display_name TEXT NOT NULL,
  affiliation TEXT DEFAULT 'Thuggee and Dacoity Department',
  short_bio TEXT,
  avatar_url TEXT,
  can_publish_directly BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 10. articles & 11. article_versions & 12. article_tag_relations
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT,
  abstract TEXT NOT NULL,
  body_markdown TEXT NOT NULL,
  cover_image_url TEXT,
  cover_image_alt TEXT,
  cover_image_caption TEXT,
  cover_image_credit TEXT,
  author_id UUID REFERENCES public.authors(id) ON DELETE SET NULL,
  contributor_id UUID REFERENCES public.contributors(id) ON DELETE SET NULL,
  category_id UUID REFERENCES public.article_categories(id) ON DELETE SET NULL,
  research_area_id UUID REFERENCES public.research_areas(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (
    status IN (
      'draft',
      'submitted_for_review',
      'under_editorial_review',
      'revision_required',
      'approved',
      'scheduled',
      'published',
      'archived'
    )
  ),
  article_type TEXT NOT NULL DEFAULT 'analysis' CHECK (
    article_type IN ('analysis', 'perspective', 'briefing', 'investigation', 'commentary')
  ),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_tdd_perspective BOOLEAN NOT NULL DEFAULT FALSE,
  reading_time_minutes INTEGER NOT NULL DEFAULT 6,
  footnotes JSONB NOT NULL DEFAULT '[]'::jsonb,
  citations JSONB NOT NULL DEFAULT '[]'::jsonb,
  bibliography JSONB NOT NULL DEFAULT '[]'::jsonb,
  chart_config JSONB,
  pdf_url TEXT,
  view_count INTEGER NOT NULL DEFAULT 0,
  published_at TIMESTAMPTZ,
  scheduled_for TIMESTAMPTZ,
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT[],
  canonical_url TEXT,
  og_image_url TEXT,
  is_indexable BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  search_vector TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('english', COALESCE(title, '')), 'A') ||
    setweight(to_tsvector('english', COALESCE(subtitle, '')), 'B') ||
    setweight(to_tsvector('english', COALESCE(abstract, '')), 'B') ||
    setweight(to_tsvector('english', COALESCE(body_markdown, '')), 'C')
  ) STORED,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_articles_slug ON public.articles(slug);
CREATE INDEX IF NOT EXISTS idx_articles_status_published ON public.articles(status, published_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_articles_category ON public.articles(category_id);
CREATE INDEX IF NOT EXISTS idx_articles_research_area ON public.articles(research_area_id);
CREATE INDEX IF NOT EXISTS idx_articles_search ON public.articles USING GIN(search_vector);

CREATE TABLE IF NOT EXISTS public.article_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES public.articles(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  abstract TEXT,
  body_markdown TEXT NOT NULL,
  status TEXT NOT NULL,
  change_summary TEXT,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (article_id, version_number)
);

CREATE TABLE IF NOT EXISTS public.article_tag_relations (
  article_id UUID NOT NULL REFERENCES public.articles(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES public.article_tags(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (article_id, tag_id)
);

-- ----------------------------------------------------------------------------
-- 13. editorial_reviews
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.editorial_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES public.articles(id) ON DELETE CASCADE,
  reviewer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  from_status TEXT NOT NULL,
  to_status TEXT NOT NULL,
  decision TEXT NOT NULL CHECK (decision IN ('submitted', 'in_review', 'revision_requested', 'approved', 'scheduled', 'published', 'archived', 'comment')),
  notes TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_editorial_reviews_article ON public.editorial_reviews(article_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 14. saved_articles
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.saved_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  article_id UUID NOT NULL REFERENCES public.articles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (profile_id, article_id)
);

-- ----------------------------------------------------------------------------
-- 15. publication_categories & 16. publications & 17. publication_downloads
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.publication_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.publications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT,
  abstract TEXT NOT NULL,
  category_id UUID REFERENCES public.publication_categories(id) ON DELETE SET NULL,
  research_area_id UUID REFERENCES public.research_areas(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  contributor_id UUID REFERENCES public.contributors(id) ON DELETE SET NULL,
  co_authors JSONB NOT NULL DEFAULT '[]'::jsonb,
  cover_image_url TEXT,
  pdf_storage_path TEXT,
  pdf_url TEXT,
  file_size_bytes BIGINT,
  page_count INTEGER,
  publication_year INTEGER NOT NULL DEFAULT EXTRACT(YEAR FROM NOW())::INTEGER,
  published_at TIMESTAMPTZ,
  doi TEXT,
  isbn TEXT,
  keywords TEXT[] NOT NULL DEFAULT '{}',
  citation_apa TEXT,
  citation_chicago TEXT,
  citation_mla TEXT,
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  download_count INTEGER NOT NULL DEFAULT 0,
  seo_title TEXT,
  seo_description TEXT,
  search_vector TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('english', COALESCE(title, '')), 'A') ||
    setweight(to_tsvector('english', COALESCE(abstract, '')), 'B') ||
    setweight(to_tsvector('english', COALESCE(author_name, '')), 'C')
  ) STORED,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_publications_slug ON public.publications(slug);
CREATE INDEX IF NOT EXISTS idx_publications_search ON public.publications USING GIN(search_vector);

CREATE TABLE IF NOT EXISTS public.publication_downloads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  publication_id UUID NOT NULL REFERENCES public.publications(id) ON DELETE CASCADE,
  downloaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  referrer_domain TEXT,
  user_agent_family TEXT
);

-- ----------------------------------------------------------------------------
-- 18. regions & 19. country_profiles
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  summary TEXT NOT NULL,
  strategic_significance TEXT,
  key_dynamics JSONB NOT NULL DEFAULT '[]'::jsonb,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.country_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  iso_code CHAR(2) NOT NULL UNIQUE,
  region_id UUID REFERENCES public.regions(id) ON DELETE SET NULL,
  capital TEXT,
  population_estimate TEXT,
  gdp_nominal_estimate TEXT,
  overview TEXT NOT NULL,
  political_system TEXT NOT NULL,
  economy_summary TEXT NOT NULL,
  foreign_relations TEXT NOT NULL,
  strategic_partnerships TEXT NOT NULL,
  defence_policy TEXT NOT NULL,
  major_developments JSONB NOT NULL DEFAULT '[]'::jsonb,
  historical_context TEXT NOT NULL,
  indicators JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  is_demonstration BOOLEAN NOT NULL DEFAULT TRUE,
  last_reviewed_at TIMESTAMPTZ DEFAULT NOW(),
  seo_title TEXT,
  seo_description TEXT,
  search_vector TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('english', COALESCE(name, '')), 'A') ||
    setweight(to_tsvector('english', COALESCE(overview, '')), 'B') ||
    setweight(to_tsvector('english', COALESCE(foreign_relations, '')), 'C')
  ) STORED,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_country_profiles_search ON public.country_profiles USING GIN(search_vector);

-- ----------------------------------------------------------------------------
-- 20. intelligence_entries & 21. intelligence_sources
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.intelligence_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  headline TEXT NOT NULL,
  entry_type TEXT NOT NULL DEFAULT 'situation_monitor' CHECK (entry_type IN ('situation_monitor', 'osint_research')),
  country_or_region TEXT NOT NULL,
  region_id UUID REFERENCES public.regions(id) ON DELETE SET NULL,
  country_id UUID REFERENCES public.country_profiles(id) ON DELETE SET NULL,
  subject TEXT NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  verification_status TEXT NOT NULL DEFAULT 'verified_public_record' CHECK (
    verification_status IN ('verified_public_record', 'corroborated_osint', 'developing_unverified', 'archived_record')
  ),
  confidence_assessment TEXT NOT NULL DEFAULT 'High' CHECK (confidence_assessment IN ('High', 'Moderate', 'Low', 'Preliminary')),
  analytical_context TEXT NOT NULL,
  verification_methodology TEXT,
  geolocation_note TEXT,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.intelligence_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  intelligence_entry_id UUID NOT NULL REFERENCES public.intelligence_entries(id) ON DELETE CASCADE,
  source_name TEXT NOT NULL,
  source_type TEXT NOT NULL DEFAULT 'public_document',
  source_url TEXT,
  publication_date DATE,
  reliability_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 22. datasets & 23. dataset_sources
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.datasets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  methodology TEXT NOT NULL,
  limitations TEXT NOT NULL,
  coverage_period TEXT NOT NULL,
  last_updated_label TEXT NOT NULL,
  chart_type TEXT NOT NULL DEFAULT 'bar' CHECK (chart_type IN ('bar', 'line', 'doughnut', 'radar')),
  series_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  tabular_data JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.dataset_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dataset_id UUID NOT NULL REFERENCES public.datasets(id) ON DELETE CASCADE,
  source_title TEXT NOT NULL,
  publisher TEXT NOT NULL,
  source_url TEXT,
  accessed_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- Timelines (Section 8D)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.timelines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  region_id UUID REFERENCES public.regions(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.timeline_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  timeline_id UUID NOT NULL REFERENCES public.timelines(id) ON DELETE CASCADE,
  event_date_label TEXT NOT NULL,
  sort_date DATE NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  source_citation TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 24. events & 25. event_speakers & 26. event_registrations
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (
    event_type IN ('Webinar', 'Roundtable', 'Research Discussion', 'Public Lecture', 'Conference', 'Panel Discussion', 'Workshop')
  ),
  description TEXT NOT NULL,
  cover_image_url TEXT,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  format TEXT NOT NULL DEFAULT 'Online' CHECK (format IN ('Online', 'In-Person', 'Hybrid')),
  venue_details TEXT,
  private_meeting_link TEXT,
  registration_limit INTEGER NOT NULL DEFAULT 150,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('draft', 'upcoming', 'registration_closed', 'completed', 'cancelled')),
  is_demonstration BOOLEAN NOT NULL DEFAULT TRUE,
  seo_title TEXT,
  seo_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.event_speakers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  contributor_id UUID REFERENCES public.contributors(id) ON DELETE SET NULL,
  speaker_name TEXT NOT NULL,
  speaker_role TEXT NOT NULL,
  organisation TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.event_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  organisation TEXT,
  role_title TEXT,
  notes TEXT,
  approval_status TEXT NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'declined', 'cancelled')),
  registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, email)
);

-- ----------------------------------------------------------------------------
-- 27. newsletter_subscribers & 28. newsletter_campaigns & 29. newsletter_deliveries
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  research_interests TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (
    status IN ('pending_verification', 'active', 'unsubscribed', 'bounced')
  ),
  verification_token TEXT UNIQUE,
  unsubscribe_token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(24), 'hex'),
  verified_at TIMESTAMPTZ,
  unsubscribed_at TIMESTAMPTZ,
  consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  consent_timestamp TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.newsletter_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject TEXT NOT NULL,
  preview_text TEXT,
  body_html TEXT NOT NULL,
  body_markdown TEXT,
  selected_article_ids UUID[] NOT NULL DEFAULT '{}',
  selected_publication_ids UUID[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'sending', 'sent', 'failed')),
  scheduled_for TIMESTAMPTZ,
  sent_at TIMESTAMPTZ,
  recipient_count INTEGER NOT NULL DEFAULT 0,
  delivered_count INTEGER NOT NULL DEFAULT 0,
  bounced_count INTEGER NOT NULL DEFAULT 0,
  failed_count INTEGER NOT NULL DEFAULT 0,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.newsletter_deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.newsletter_campaigns(id) ON DELETE CASCADE,
  subscriber_id UUID NOT NULL REFERENCES public.newsletter_subscribers(id) ON DELETE CASCADE,
  provider_message_id TEXT,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'sent', 'delivered', 'bounced', 'failed')),
  error_message TEXT,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 30. contact_enquiries
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  organisation TEXT,
  subject TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN (
      'General Enquiries',
      'Research Collaboration',
      'Media Enquiries',
      'Academic Partnerships',
      'Guest Contributions',
      'Internship Applications',
      'Event Invitations',
      'Other'
    )
  ),
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_review', 'responded', 'archived', 'spam')),
  admin_notes TEXT,
  ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 31. media_assets
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name TEXT NOT NULL,
  storage_bucket TEXT NOT NULL DEFAULT 'public-media',
  storage_path TEXT NOT NULL,
  public_url TEXT,
  mime_type TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  alt_text TEXT,
  caption TEXT,
  credit TEXT,
  is_private BOOLEAN NOT NULL DEFAULT FALSE,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 32. website_pages
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.website_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT,
  content_markdown TEXT NOT NULL,
  page_type TEXT NOT NULL DEFAULT 'institutional' CHECK (page_type IN ('institutional', 'legal', 'landing')),
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  seo_title TEXT,
  seo_description TEXT,
  canonical_url TEXT,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 33. navigation_items
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.navigation_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label TEXT NOT NULL,
  href TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT 'header' CHECK (location IN ('header', 'footer_research', 'footer_about', 'footer_publications', 'footer_legal')),
  parent_id UUID REFERENCES public.navigation_items(id) ON DELETE CASCADE,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  open_in_new_tab BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 34. site_settings
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key TEXT NOT NULL UNIQUE DEFAULT 'global',
  site_title TEXT NOT NULL DEFAULT 'Thuggee and Dacoity Department',
  site_abbreviation TEXT NOT NULL DEFAULT 'TDD',
  tagline TEXT NOT NULL DEFAULT 'Insight Unveiled.',
  hero_statement TEXT NOT NULL DEFAULT 'Understanding the forces, interests and ideas shaping our world through independent research, rigorous analysis and informed perspectives.',
  institutional_summary TEXT NOT NULL,
  footer_description TEXT NOT NULL,
  contact_email TEXT NOT NULL DEFAULT 'contact@tdd-research.org',
  press_email TEXT DEFAULT 'media@tdd-research.org',
  location_label TEXT DEFAULT 'Independent International Research Desk',
  logo_light_url TEXT DEFAULT '/logo-light.svg',
  logo_dark_url TEXT DEFAULT '/logo-dark.svg',
  favicon_url TEXT DEFAULT '/icon.svg',
  social_linkedin TEXT,
  social_x TEXT,
  social_instagram TEXT,
  social_youtube TEXT,
  seo_default_title TEXT NOT NULL DEFAULT 'Thuggee and Dacoity Department (TDD) — Insight Unveiled.',
  seo_default_description TEXT NOT NULL DEFAULT 'An independent intellectual institution dedicated to geopolitical analysis, strategic affairs, security studies, economics, technology and global affairs.',
  seo_default_og_image TEXT DEFAULT '/og-default.svg',
  featured_article_ids UUID[] NOT NULL DEFAULT '{}',
  maintenance_mode BOOLEAN NOT NULL DEFAULT FALSE,
  maintenance_message TEXT DEFAULT 'The platform is undergoing scheduled editorial and technical maintenance.',
  newsletter_double_opt_in BOOLEAN NOT NULL DEFAULT TRUE,
  demo_content_removed BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 35. audit_logs
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_email TEXT,
  actor_role TEXT,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource ON public.audit_logs(resource_type, resource_id);

-- ----------------------------------------------------------------------------
-- 36. consent_records
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.consent_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_type TEXT NOT NULL CHECK (subject_type IN ('newsletter', 'cookies', 'event_registration', 'contact')),
  subject_identifier TEXT NOT NULL,
  consent_version TEXT NOT NULL DEFAULT '1.0',
  preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  consented BOOLEAN NOT NULL DEFAULT TRUE,
  consented_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  withdrawn_at TIMESTAMPTZ
);

-- ----------------------------------------------------------------------------
-- 37. Privacy-conscious aggregated analytics
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL CHECK (event_type IN ('page_view', 'article_view', 'publication_download', 'search_query', 'newsletter_signup', 'event_registration')),
  path TEXT,
  resource_id UUID,
  search_term TEXT,
  topic_slug TEXT,
  referrer_domain TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_analytics_events_type_date ON public.analytics_events(event_type, created_at DESC);

-- ----------------------------------------------------------------------------
-- Attach updated_at triggers
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'roles', 'profiles', 'research_areas', 'article_categories', 'article_tags',
    'contributors', 'authors', 'articles', 'publications', 'regions',
    'country_profiles', 'intelligence_entries', 'datasets', 'timelines', 'events',
    'newsletter_subscribers', 'newsletter_campaigns', 'contact_enquiries',
    'website_pages', 'navigation_items', 'site_settings'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();', tbl, tbl);
  END LOOP;
END $$;
