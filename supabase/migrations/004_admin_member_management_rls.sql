-- Allow institutional Administrators (admin) to add and manage Editor, Author (researcher),
-- and Subscriber accounts while strictly reserving Administrator/Super Admin accounts to Super Admin.

DROP POLICY IF EXISTS "Admin manage editorial member profiles" ON public.profiles;
CREATE POLICY "Admin manage editorial member profiles"
  ON public.profiles
  FOR ALL
  USING (
    public.is_admin_or_above()
    AND role_slug IN ('editor', 'researcher', 'subscriber')
  )
  WITH CHECK (
    public.is_admin_or_above()
    AND role_slug IN ('editor', 'researcher', 'subscriber')
  );
