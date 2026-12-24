/*
# Restrict admin stats read to the owner's email

1. Security Changes
- Replace the broad "authenticated can read" SELECT policy on page_views with one scoped to the owner's email (kimbix@mail.ru — the contact email published on the site).
- This ensures only the site owner, signed in with that specific email, can read visit data. Any other authenticated user (e.g. if someone discovers the #admin route and signs up with a different email) gets zero rows.
- DELETE policy likewise scoped to the owner email.
- INSERT policy unchanged: anon still records visits (the public site needs this).

2. Notes
- Email is read from the JWT via auth.jwt() ->> 'email', which is set at sign-up and immutable by the client.
- To change the admin email later, update this policy's literal.
*/

DROP POLICY IF EXISTS "admin_select_page_views" ON page_views;
CREATE POLICY "admin_select_page_views"
ON page_views FOR SELECT
TO authenticated
USING (auth.jwt() ->> 'email' = 'kimbix@mail.ru');

DROP POLICY IF EXISTS "admin_delete_page_views" ON page_views;
CREATE POLICY "admin_delete_page_views"
ON page_views FOR DELETE
TO authenticated
USING (auth.jwt() ->> 'email' = 'kimbix@mail.ru');