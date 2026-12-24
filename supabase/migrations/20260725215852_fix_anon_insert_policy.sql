/*
# Fix anon insert policy on page_views

1. Problem
- The combined "anon, authenticated" INSERT policy was rejecting anon inserts with "new row violates row-level security policy".
- Root cause: role membership resolution. Splitting into two explicit policies (one per role) is more reliable.

2. Security Changes
- Drop the combined insert policy.
- Create two separate INSERT policies: one for `anon`, one for `authenticated`, both WITH CHECK (true).
- Read/delete policies unchanged (already scoped to owner email).
*/

DROP POLICY IF EXISTS "anon_insert_page_views" ON page_views;

CREATE POLICY "anon_insert_page_views"
ON page_views FOR INSERT
TO anon
WITH CHECK (true);

CREATE POLICY "auth_insert_page_views"
ON page_views FOR INSERT
TO authenticated
WITH CHECK (true);