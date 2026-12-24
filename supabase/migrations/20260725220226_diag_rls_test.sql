/*
# Diagnostic: minimal test table for RLS insert

Temporary table to verify whether anon INSERT policies work at all on this
project's PostgREST. Will be dropped after diagnosis.
*/

CREATE TABLE IF NOT EXISTS rls_test (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  note text
);

ALTER TABLE rls_test ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_insert_rls_test" ON rls_test;
CREATE POLICY "anon_insert_rls_test"
ON rls_test FOR INSERT
TO anon
WITH CHECK (true);