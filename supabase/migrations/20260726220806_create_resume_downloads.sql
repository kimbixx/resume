/*
# Resume downloads tracking for admin analytics

1. New Tables
- `resume_downloads` — one row per resume PDF download. Captures session id, language, device, browser, and timestamp.
  - `id` uuid primary key
  - `session_id` text — anonymous, generated in-browser and persisted in localStorage (same key as page_views) so downloads can be correlated with visits
  - `lang` text — "ru" or "en" (the language of the generated PDF)
  - `device` text — "mobile" / "tablet" / "desktop"
  - `browser` text — best-effort UA-derived family
  - `created_at` timestamptz default now()

2. Security
- Enable RLS on `resume_downloads`.
- INSERT: anon + authenticated (the public site records downloads without sign-in). WITH CHECK validates lang (ru/en/null) and device (mobile/tablet/desktop/null).
- SELECT: authenticated only, scoped to the owner's email (kimbix@mail.ru) via auth.jwt(). Anon cannot read download data.
- DELETE: authenticated only, scoped to the owner's email. Admin can clear stats.

3. Notes
- No user_id column — downloads are anonymous, same as page_views.
- Indexes on created_at and session_id for time-range and correlation queries.
- Owner email literal matches the page_views policies. To change the admin email, update both tables' policy literals.
*/

CREATE TABLE IF NOT EXISTS resume_downloads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL,
  lang text,
  device text,
  browser text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS resume_downloads_created_at_idx ON resume_downloads (created_at DESC);
CREATE INDEX IF NOT EXISTS resume_downloads_session_id_idx ON resume_downloads (session_id);
CREATE INDEX IF NOT EXISTS resume_downloads_lang_idx ON resume_downloads (lang);

ALTER TABLE resume_downloads ENABLE ROW LEVEL SECURITY;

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

DROP POLICY IF EXISTS "admin_delete_resume_downloads" ON resume_downloads;
CREATE POLICY "admin_delete_resume_downloads"
ON resume_downloads FOR DELETE
TO authenticated
USING (auth.jwt() ->> 'email' = 'kimbix@mail.ru');
