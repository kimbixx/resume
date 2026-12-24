/*
# Tighten RLS on resume_downloads

1. Security Changes
- DELETE policy `admin_delete_resume_downloads`: replace unrestricted `USING (true)` with an owner-email check, matching the pattern used on page_views. Only the site owner (signed in as kimbix@mail.ru) can delete download records.
- INSERT policy `anon_insert_resume_downloads`: replace unrestricted `WITH CHECK (true)` with column validation. The public site still records downloads as anon, but only rows with a valid lang (ru/en/null) and device (mobile/tablet/desktop/null) are accepted — arbitrary garbage can no longer be inserted.
- SELECT policy `admin_select_resume_downloads`: replace unrestricted `USING (true)` with the same owner-email check so only the owner can read download stats (was unrestricted for any authenticated user).

2. Notes
- INSERT remains `TO anon, authenticated` because downloads happen on the public site without sign-in.
- Owner email literal matches the one in the page_views policies (kimbix@mail.ru). To change the admin email later, update both tables' policy literals.
*/

DROP POLICY IF EXISTS "admin_delete_resume_downloads" ON resume_downloads;
CREATE POLICY "admin_delete_resume_downloads"
ON resume_downloads FOR DELETE
TO authenticated
USING (auth.jwt() ->> 'email' = 'kimbix@mail.ru');

DROP POLICY IF EXISTS "anon_insert_resume_downloads" ON resume_downloads;
CREATE POLICY "anon_insert_resume_downloads"
ON resume_downloads FOR INSERT
TO anon, authenticated
WITH CHECK (
  (lang IS NULL OR lang IN ('ru', 'en'))
  AND (device IS NULL OR device IN ('mobile', 'tablet', 'desktop'))
);

DROP POLICY IF EXISTS "admin_select_resume_downloads" ON resume_downloads;
CREATE POLICY "admin_select_resume_downloads"
ON resume_downloads FOR SELECT
TO authenticated
USING (auth.jwt() ->> 'email' = 'kimbix@mail.ru');
