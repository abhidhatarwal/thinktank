-- Pin explicit search_path on all public functions/triggers and revoke direct RPC execute
-- from public roles on the internal auth trigger function handle_new_auth_user().

ALTER FUNCTION public.set_updated_at() SET search_path = public, pg_temp;
ALTER FUNCTION public.current_user_role() SET search_path = public, pg_temp;
ALTER FUNCTION public.is_super_admin() SET search_path = public, pg_temp;
ALTER FUNCTION public.is_admin_or_above() SET search_path = public, pg_temp;
ALTER FUNCTION public.is_editor_or_above() SET search_path = public, pg_temp;
ALTER FUNCTION public.is_staff() SET search_path = public, pg_temp;
ALTER FUNCTION public.handle_new_auth_user() SET search_path = public, pg_temp;
ALTER FUNCTION public.increment_article_view(uuid, text) SET search_path = public, pg_temp;
ALTER FUNCTION public.increment_publication_download(uuid, text, text) SET search_path = public, pg_temp;
ALTER FUNCTION public.subscribe_newsletter_public(text, text, text[], boolean) SET search_path = public, pg_temp;
ALTER FUNCTION public.verify_newsletter_token(text) SET search_path = public, pg_temp;
ALTER FUNCTION public.unsubscribe_newsletter_token(text) SET search_path = public, pg_temp;
ALTER FUNCTION public.register_for_event_public(uuid, text, text, text, text, text) SET search_path = public, pg_temp;

REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM PUBLIC, anon, authenticated;
