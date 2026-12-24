/*
# Force PostgREST schema cache reload

No schema change. The COMMENT statement triggers Supabase's DDL event hook,
which sends a NOTIFY to PostgREST to reload its schema cache. This resolves
stale-policy errors where the anon INSERT policy exists in the database but
PostgREST still rejects inserts with "new row violates row-level security policy".
*/

COMMENT ON TABLE page_views IS 'Anonymous page-view tracking log for the admin analytics panel.';