-- ============================================================================
-- THUGGEE AND DACOITY DEPARTMENT (TDD)
-- Migration 002: Row Level Security (RLS), Role Helpers & Storage Policies
-- ============================================================================

-- Helper functions evaluated safely in RLS context
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT AS $$
  SELECT COALESCE(
    (SELECT role_slug FROM public.profiles WHERE id = auth.uid() AND is_active = TRUE AND deleted_at IS NULL),
    'anonymous'
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() IN ('super_admin', 'admin', 'editor', 'researcher');
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.is_editor_or_above()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() IN ('super_admin', 'admin', 'editor');
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.is_admin_or_above()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() IN ('super_admin', 'admin');
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN AS $$
  SELECT public.current_user_role() = 'super_admin';
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

-- Enable RLS on all tables
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.article_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.article_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contributors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contributor_expertise ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.authors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.article_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.article_tag_relations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.editorial_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.publication_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.publication_downloads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.country_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.intelligence_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.intelligence_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.datasets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dataset_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timelines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timeline_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_speakers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- Roles & Permissions (Admin / Super Admin only for writes; Staff can read)
-- ----------------------------------------------------------------------------
CREATE POLICY "Staff read roles" ON public.roles FOR SELECT USING (public.is_staff());
CREATE POLICY "Super admin manage roles" ON public.roles FOR ALL USING (public.is_super_admin());

CREATE POLICY "Staff read permissions" ON public.permissions FOR SELECT USING (public.is_staff());
CREATE POLICY "Super admin manage permissions" ON public.permissions FOR ALL USING (public.is_super_admin());

CREATE POLICY "Staff read role_permissions" ON public.role_permissions FOR SELECT USING (public.is_staff());
CREATE POLICY "Super admin manage role_permissions" ON public.role_permissions FOR ALL USING (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- Profiles (Never expose admin accounts to public)
-- ----------------------------------------------------------------------------
CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT USING (auth.uid() = id OR public.is_admin_or_above());
CREATE POLICY "Users update own basic profile" ON public.profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Super admin manage all profiles" ON public.profiles FOR ALL USING (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- Public Taxonomy & Institutional Metadata
-- ----------------------------------------------------------------------------
CREATE POLICY "Public read active research_areas" ON public.research_areas FOR SELECT USING (is_active = TRUE AND deleted_at IS NULL);
CREATE POLICY "Admin manage research_areas" ON public.research_areas FOR ALL USING (public.is_admin_or_above());

CREATE POLICY "Public read article_categories" ON public.article_categories FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Admin manage article_categories" ON public.article_categories FOR ALL USING (public.is_admin_or_above());

CREATE POLICY "Public read article_tags" ON public.article_tags FOR SELECT USING (TRUE);
CREATE POLICY "Editor manage article_tags" ON public.article_tags FOR ALL USING (public.is_editor_or_above());

CREATE POLICY "Public read active contributors" ON public.contributors FOR SELECT USING (is_active = TRUE AND deleted_at IS NULL);
CREATE POLICY "Admin manage contributors" ON public.contributors FOR ALL USING (public.is_admin_or_above());

CREATE POLICY "Public read contributor_expertise" ON public.contributor_expertise FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage contributor_expertise" ON public.contributor_expertise FOR ALL USING (public.is_admin_or_above());

CREATE POLICY "Public read authors" ON public.authors FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage authors" ON public.authors FOR ALL USING (public.is_admin_or_above());

-- ----------------------------------------------------------------------------
-- Articles & Editorial Workflow
-- ----------------------------------------------------------------------------
CREATE POLICY "Public read published articles" ON public.articles
  FOR SELECT USING (status = 'published' AND deleted_at IS NULL);

CREATE POLICY "Staff read editorial articles" ON public.articles
  FOR SELECT USING (
    public.is_editor_or_above()
    OR (public.current_user_role() = 'researcher' AND created_by = auth.uid())
  );

CREATE POLICY "Researchers insert own drafts" ON public.articles
  FOR INSERT WITH CHECK (
    public.is_editor_or_above()
    OR (public.current_user_role() = 'researcher' AND created_by = auth.uid() AND status IN ('draft', 'submitted_for_review'))
  );

CREATE POLICY "Researchers update own non-published drafts" ON public.articles
  FOR UPDATE USING (
    public.is_editor_or_above()
    OR (
      public.current_user_role() = 'researcher'
      AND created_by = auth.uid()
      AND status IN ('draft', 'revision_required')
    )
  );

CREATE POLICY "Admin delete articles" ON public.articles
  FOR DELETE USING (public.is_admin_or_above());

CREATE POLICY "Staff read article_versions" ON public.article_versions FOR SELECT USING (public.is_staff());
CREATE POLICY "Staff create article_versions" ON public.article_versions FOR INSERT WITH CHECK (public.is_staff());

CREATE POLICY "Public read article_tag_relations" ON public.article_tag_relations FOR SELECT USING (TRUE);
CREATE POLICY "Staff manage article_tag_relations" ON public.article_tag_relations FOR ALL USING (public.is_staff());

CREATE POLICY "Staff read editorial_reviews" ON public.editorial_reviews FOR SELECT USING (public.is_staff());
CREATE POLICY "Editors write editorial_reviews" ON public.editorial_reviews FOR INSERT WITH CHECK (public.is_staff());

CREATE POLICY "Users manage own saved_articles" ON public.saved_articles FOR ALL USING (auth.uid() = profile_id);

-- ----------------------------------------------------------------------------
-- Publications & Downloads
-- ----------------------------------------------------------------------------
CREATE POLICY "Public read publication_categories" ON public.publication_categories FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage publication_categories" ON public.publication_categories FOR ALL USING (public.is_admin_or_above());

CREATE POLICY "Public read public published publications" ON public.publications
  FOR SELECT USING (status = 'published' AND is_public = TRUE AND deleted_at IS NULL);
CREATE POLICY "Staff read all publications" ON public.publications FOR SELECT USING (public.is_staff());
CREATE POLICY "Admin manage publications" ON public.publications FOR ALL USING (public.is_admin_or_above());

CREATE POLICY "Public insert publication_downloads" ON public.publication_downloads FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin read publication_downloads" ON public.publication_downloads FOR SELECT USING (public.is_admin_or_above());

-- ----------------------------------------------------------------------------
-- Intelligence Desk, Regions, Countries, Datasets, Timelines
-- ----------------------------------------------------------------------------
CREATE POLICY "Public read regions" ON public.regions FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage regions" ON public.regions FOR ALL USING (public.is_admin_or_above());

CREATE POLICY "Public read published countries" ON public.country_profiles FOR SELECT USING (status = 'published' AND deleted_at IS NULL);
CREATE POLICY "Editor manage countries" ON public.country_profiles FOR ALL USING (public.is_editor_or_above());

CREATE POLICY "Public read published intelligence" ON public.intelligence_entries FOR SELECT USING (status = 'published' AND deleted_at IS NULL);
CREATE POLICY "Editor manage intelligence" ON public.intelligence_entries FOR ALL USING (public.is_editor_or_above());

CREATE POLICY "Public read intelligence_sources" ON public.intelligence_sources FOR SELECT USING (TRUE);
CREATE POLICY "Editor manage intelligence_sources" ON public.intelligence_sources FOR ALL USING (public.is_editor_or_above());

CREATE POLICY "Public read published datasets" ON public.datasets FOR SELECT USING (status = 'published');
CREATE POLICY "Editor manage datasets" ON public.datasets FOR ALL USING (public.is_editor_or_above());

CREATE POLICY "Public read dataset_sources" ON public.dataset_sources FOR SELECT USING (TRUE);
CREATE POLICY "Editor manage dataset_sources" ON public.dataset_sources FOR ALL USING (public.is_editor_or_above());

CREATE POLICY "Public read published timelines" ON public.timelines FOR SELECT USING (status = 'published');
CREATE POLICY "Editor manage timelines" ON public.timelines FOR ALL USING (public.is_editor_or_above());

CREATE POLICY "Public read timeline_events" ON public.timeline_events FOR SELECT USING (TRUE);
CREATE POLICY "Editor manage timeline_events" ON public.timeline_events FOR ALL USING (public.is_editor_or_above());

-- ----------------------------------------------------------------------------
-- Events & Registrations (Private links & attendee lists restricted)
-- ----------------------------------------------------------------------------
CREATE POLICY "Public read active events" ON public.events FOR SELECT USING (status <> 'draft' AND deleted_at IS NULL);
CREATE POLICY "Admin manage events" ON public.events FOR ALL USING (public.is_admin_or_above());

CREATE POLICY "Public read event_speakers" ON public.event_speakers FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage event_speakers" ON public.event_speakers FOR ALL USING (public.is_admin_or_above());

CREATE POLICY "Public register for events" ON public.event_registrations FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin manage event_registrations" ON public.event_registrations FOR ALL USING (public.is_admin_or_above());

-- ----------------------------------------------------------------------------
-- Newsletter, Enquiries, Consent, Settings, Audit Logs
-- ----------------------------------------------------------------------------
CREATE POLICY "Public subscribe newsletter" ON public.newsletter_subscribers FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin manage newsletter_subscribers" ON public.newsletter_subscribers FOR ALL USING (public.is_admin_or_above());

CREATE POLICY "Admin manage newsletter_campaigns" ON public.newsletter_campaigns FOR ALL USING (public.is_admin_or_above());
CREATE POLICY "Admin manage newsletter_deliveries" ON public.newsletter_deliveries FOR ALL USING (public.is_admin_or_above());

CREATE POLICY "Public submit contact_enquiries" ON public.contact_enquiries FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin manage contact_enquiries" ON public.contact_enquiries FOR ALL USING (public.is_admin_or_above());

CREATE POLICY "Public read non-private media" ON public.media_assets FOR SELECT USING (is_private = FALSE);
CREATE POLICY "Staff manage media" ON public.media_assets FOR ALL USING (public.is_staff());

CREATE POLICY "Public read published website_pages" ON public.website_pages FOR SELECT USING (is_published = TRUE);
CREATE POLICY "Admin manage website_pages" ON public.website_pages FOR ALL USING (public.is_admin_or_above());

CREATE POLICY "Public read visible navigation_items" ON public.navigation_items FOR SELECT USING (is_visible = TRUE);
CREATE POLICY "Admin manage navigation_items" ON public.navigation_items FOR ALL USING (public.is_admin_or_above());

CREATE POLICY "Public read site_settings" ON public.site_settings FOR SELECT USING (TRUE);
CREATE POLICY "Admin manage site_settings" ON public.site_settings FOR ALL USING (public.is_admin_or_above());

CREATE POLICY "Super admin read audit_logs" ON public.audit_logs FOR SELECT USING (public.is_super_admin() OR public.is_admin_or_above());
CREATE POLICY "Staff insert audit_logs" ON public.audit_logs FOR INSERT WITH CHECK (public.is_staff());

CREATE POLICY "Public record consent" ON public.consent_records FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin read consent_records" ON public.consent_records FOR SELECT USING (public.is_admin_or_above());

CREATE POLICY "Public log analytics_events" ON public.analytics_events FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin read analytics_events" ON public.analytics_events FOR SELECT USING (public.is_admin_or_above());

-- ----------------------------------------------------------------------------
-- Storage Buckets (Supabase Storage)
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('public-media', 'public-media', TRUE),
  ('publications-public', 'publications-public', TRUE),
  ('publications-private', 'publications-private', FALSE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read public-media" ON storage.objects FOR SELECT USING (bucket_id IN ('public-media', 'publications-public'));
CREATE POLICY "Staff upload media" ON storage.objects FOR INSERT WITH CHECK (bucket_id IN ('public-media', 'publications-public', 'publications-private') AND public.is_staff());
CREATE POLICY "Staff update media" ON storage.objects FOR UPDATE USING (bucket_id IN ('public-media', 'publications-public', 'publications-private') AND public.is_staff());
CREATE POLICY "Staff read private publications" ON storage.objects FOR SELECT USING (bucket_id = 'publications-private' AND public.is_staff());
CREATE POLICY "Admin delete storage objects" ON storage.objects FOR DELETE USING (public.is_admin_or_above());
