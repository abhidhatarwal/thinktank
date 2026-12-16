-- ============================================================================
-- THUGGEE AND DACOITY DEPARTMENT (TDD)
-- Migration 003: Auth Signup Profile Trigger & Narrow Public Action RPCs
-- ============================================================================

-- Automatically provision a subscriber profile whenever an auth.users row is created
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role_slug, is_active, email_verified)
  VALUES (
    NEW.id,
    LOWER(NEW.email),
    COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''), split_part(NEW.email, '@', 1)),
    'subscriber',
    TRUE,
    NEW.email_confirmed_at IS NOT NULL
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- Safely increment published article view count and record aggregated metric
CREATE OR REPLACE FUNCTION public.increment_article_view(p_article_id UUID, p_topic_slug TEXT DEFAULT NULL)
RETURNS VOID AS $$
BEGIN
  UPDATE public.articles
  SET view_count = view_count + 1
  WHERE id = p_article_id AND status = 'published' AND deleted_at IS NULL;

  IF FOUND THEN
    INSERT INTO public.analytics_events (event_type, resource_id, topic_slug)
    VALUES ('article_view', p_article_id, p_topic_slug);
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Safely increment public publication download counter and log non-PII metric
CREATE OR REPLACE FUNCTION public.increment_publication_download(
  p_pub_id UUID,
  p_referrer TEXT DEFAULT NULL,
  p_ua TEXT DEFAULT NULL
)
RETURNS VOID AS $$
BEGIN
  UPDATE public.publications
  SET download_count = download_count + 1
  WHERE id = p_pub_id AND deleted_at IS NULL;

  IF FOUND THEN
    INSERT INTO public.publication_downloads (publication_id, referrer_domain, user_agent_family)
    VALUES (p_pub_id, p_referrer, p_ua);

    INSERT INTO public.analytics_events (event_type, resource_id)
    VALUES ('publication_download', p_pub_id);
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Public newsletter subscription with duplicate detection, tokens, and consent logging
CREATE OR REPLACE FUNCTION public.subscribe_newsletter_public(
  p_email TEXT,
  p_full_name TEXT DEFAULT NULL,
  p_interests TEXT[] DEFAULT '{}',
  p_double_opt_in BOOLEAN DEFAULT TRUE
)
RETURNS JSONB AS $$
DECLARE
  v_email TEXT := LOWER(TRIM(COALESCE(p_email, '')));
  v_existing public.newsletter_subscribers%ROWTYPE;
  v_ver_token TEXT := encode(gen_random_bytes(20), 'hex');
  v_unsub_token TEXT := encode(gen_random_bytes(24), 'hex');
  v_status TEXT := CASE WHEN p_double_opt_in THEN 'pending_verification' ELSE 'active' END;
  v_row public.newsletter_subscribers%ROWTYPE;
BEGIN
  IF v_email = '' OR POSITION('@' IN v_email) = 0 THEN
    RAISE EXCEPTION 'Valid email address is required.';
  END IF;

  SELECT * INTO v_existing FROM public.newsletter_subscribers WHERE LOWER(email) = v_email LIMIT 1;

  IF FOUND AND v_existing.status = 'active' THEN
    RETURN jsonb_build_object(
      'status', 'duplicate',
      'email', v_existing.email,
      'full_name', v_existing.full_name,
      'verification_token', v_existing.verification_token,
      'unsubscribe_token', v_existing.unsubscribe_token
    );
  END IF;

  IF FOUND THEN
    UPDATE public.newsletter_subscribers
    SET
      full_name = COALESCE(NULLIF(TRIM(p_full_name), ''), full_name),
      research_interests = COALESCE(p_interests, research_interests),
      status = v_status,
      verification_token = CASE WHEN p_double_opt_in THEN v_ver_token ELSE NULL END,
      verified_at = CASE WHEN NOT p_double_opt_in THEN NOW() ELSE verified_at END,
      unsubscribed_at = NULL,
      consent_given = TRUE,
      consent_timestamp = NOW()
    WHERE id = v_existing.id
    RETURNING * INTO v_row;
  ELSE
    INSERT INTO public.newsletter_subscribers (
      email, full_name, research_interests, status, verification_token, unsubscribe_token,
      verified_at, consent_given, consent_timestamp
    ) VALUES (
      v_email,
      NULLIF(TRIM(p_full_name), ''),
      COALESCE(p_interests, '{}'),
      v_status,
      CASE WHEN p_double_opt_in THEN v_ver_token ELSE NULL END,
      v_unsub_token,
      CASE WHEN NOT p_double_opt_in THEN NOW() ELSE NULL END,
      TRUE,
      NOW()
    )
    RETURNING * INTO v_row;
  END IF;

  INSERT INTO public.consent_records (subject_type, subject_identifier, preferences, consented)
  VALUES ('newsletter', v_email, jsonb_build_object('interests', COALESCE(p_interests, '{}')), TRUE);

  INSERT INTO public.analytics_events (event_type, path)
  VALUES ('newsletter_signup', '/dispatch-registry');

  RETURN jsonb_build_object(
    'status', 'created',
    'email', v_row.email,
    'full_name', v_row.full_name,
    'verification_token', v_row.verification_token,
    'unsubscribe_token', v_row.unsubscribe_token
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions;

-- Public verification token activation
CREATE OR REPLACE FUNCTION public.verify_newsletter_token(p_token TEXT)
RETURNS JSONB AS $$
DECLARE
  v_row public.newsletter_subscribers%ROWTYPE;
BEGIN
  IF COALESCE(TRIM(p_token), '') = '' THEN
    RETURN jsonb_build_object('verified', FALSE);
  END IF;

  UPDATE public.newsletter_subscribers
  SET status = 'active', verified_at = NOW(), verification_token = NULL
  WHERE verification_token = p_token
  RETURNING * INTO v_row;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('verified', FALSE);
  END IF;

  RETURN jsonb_build_object(
    'verified', TRUE,
    'email', v_row.email,
    'full_name', v_row.full_name
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Public unsubscribe by secret token
CREATE OR REPLACE FUNCTION public.unsubscribe_newsletter_token(p_token TEXT)
RETURNS JSONB AS $$
DECLARE
  v_row public.newsletter_subscribers%ROWTYPE;
BEGIN
  IF COALESCE(TRIM(p_token), '') = '' THEN
    RETURN jsonb_build_object('unsubscribed', FALSE);
  END IF;

  UPDATE public.newsletter_subscribers
  SET status = 'unsubscribed', unsubscribed_at = NOW()
  WHERE unsubscribe_token = p_token
  RETURNING * INTO v_row;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('unsubscribed', FALSE);
  END IF;

  INSERT INTO public.consent_records (subject_type, subject_identifier, preferences, consented, withdrawn_at)
  VALUES ('newsletter', v_row.email, '{}'::jsonb, FALSE, NOW());

  RETURN jsonb_build_object('unsubscribed', TRUE, 'email', v_row.email);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Public event registration checking capacity & duplicate email
CREATE OR REPLACE FUNCTION public.register_for_event_public(
  p_event_id UUID,
  p_full_name TEXT,
  p_email TEXT,
  p_organisation TEXT DEFAULT NULL,
  p_role_title TEXT DEFAULT NULL,
  p_notes TEXT DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
  v_email TEXT := LOWER(TRIM(COALESCE(p_email, '')));
  v_event public.events%ROWTYPE;
  v_active_count INTEGER;
  v_existing UUID;
  v_reg public.event_registrations%ROWTYPE;
BEGIN
  SELECT * INTO v_event FROM public.events WHERE id = p_event_id AND deleted_at IS NULL LIMIT 1;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('status', 'not_found');
  END IF;
  IF v_event.status <> 'upcoming' THEN
    RETURN jsonb_build_object('status', 'closed');
  END IF;

  SELECT COUNT(*) INTO v_active_count
  FROM public.event_registrations
  WHERE event_id = p_event_id AND approval_status NOT IN ('cancelled', 'declined');

  IF v_active_count >= v_event.registration_limit THEN
    RETURN jsonb_build_object('status', 'full');
  END IF;

  SELECT id INTO v_existing
  FROM public.event_registrations
  WHERE event_id = p_event_id AND LOWER(email) = v_email
  LIMIT 1;

  IF FOUND THEN
    RETURN jsonb_build_object('status', 'duplicate');
  END IF;

  INSERT INTO public.event_registrations (
    event_id, full_name, email, organisation, role_title, notes, approval_status
  ) VALUES (
    p_event_id, TRIM(p_full_name), v_email, NULLIF(TRIM(p_organisation), ''),
    NULLIF(TRIM(p_role_title), ''), NULLIF(TRIM(p_notes), ''), 'pending'
  )
  RETURNING * INTO v_reg;

  INSERT INTO public.consent_records (subject_type, subject_identifier, preferences, consented)
  VALUES ('event_registration', v_email, jsonb_build_object('event_id', p_event_id), TRUE);

  INSERT INTO public.analytics_events (event_type, resource_id)
  VALUES ('event_registration', p_event_id);

  RETURN jsonb_build_object(
    'status', 'created',
    'registration_id', v_reg.id,
    'approval_status', v_reg.approval_status,
    'event_title', v_event.title
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
