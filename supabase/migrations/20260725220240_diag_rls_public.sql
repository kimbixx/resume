/* # Diagnostic: try public-scoped insert policy */

DROP POLICY IF EXISTS "anon_insert_rls_test" ON rls_test;
CREATE POLICY "public_insert_rls_test"
ON rls_test FOR INSERT
TO public
WITH CHECK (true);