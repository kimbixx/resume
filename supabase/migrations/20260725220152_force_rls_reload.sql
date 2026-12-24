/*
# Force PostgREST to recognize page_views RLS policies

PostgREST has a stale schema cache: the anon INSERT policy exists in pg_policy
but PostgREST still rejects anon inserts. Toggling RLS off and back on forces
Supabase's DDL event hook to emit a pgrst reload notification.

1. Security Changes
- Temporarily disable RLS, then immediately re-enable it.
- Re-apply all four policies (drop + create) so they bind cleanly.
- No data changes.
*/

ALTER TABLE page_views DISABLE ROW LEVEL SECURITY;
ALTER TABLE page_views ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_insert_page_views" ON page_views;
DROP POLICY IF EXISTS "auth_insert_page_views" ON page_views;
DROP POLICY IF EXISTS "admin_select_page_views" ON page_views;
DROP POLICY IF EXISTS "admin_delete_page_views" ON page_views;

CREATE POLICY "anon_insert_page_views"
ON page_views FOR INSERT
TO anon
WITH CHECK (true);

CREATE POLICY "auth_insert_page_views"
ON page_views FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "admin_select_page_views"
ON page_views FOR SELECT
TO authenticated
USING (auth.jwt() ->> 'email' = 'kimbix@mail.ru');

CREATE POLICY "admin_delete_page_views"
ON page_views FOR DELETE
TO authenticated
USING (auth.jwt() ->> 'email' = 'kimbix@mail.ru');