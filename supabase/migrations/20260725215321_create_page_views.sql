/*
# Page views tracking for admin analytics

1. New Tables
- `page_views` — one row per site visit. Captures session id, path, referrer, language, device type, browser, country, and timestamp.
  - `id` uuid primary key
  - `session_id` text — anonymous, generated in-browser and persisted in localStorage so repeat views within one session share an id
  - `path` text — always "/" for this single-page site
  - `referrer` text — document.referrer (may be empty)
  - `lang` text — "ru" or "en"
  - `device` text — "mobile" / "tablet" / "desktop"
  - `browser` text — best-effort UA-derived family
  - `country` text — derived from request headers by the insert edge function (optional, may be null for direct inserts)
  - `created_at` timestamptz default now()

2. Security
- Enable RLS on `page_views`.
- SELECT: authenticated only (the admin reads stats). Anon cannot read visit data.
- INSERT: anon + authenticated (the public site records visits without sign-in).
- No UPDATE / DELETE needed.

3. Notes
- No user_id column — visits are anonymous and not tied to auth.users. This is a single-tenant analytics log, not user-owned data.
- Indexes on created_at and session_id for the dashboard's time-range and unique-session queries.
*/

CREATE TABLE IF NOT EXISTS page_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL,
  path text NOT NULL DEFAULT '/',
  referrer text,
  lang text,
  device text,
  browser text,
  country text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS page_views_created_at_idx ON page_views (created_at DESC);
CREATE INDEX IF NOT EXISTS page_views_session_id_idx ON page_views (session_id);
CREATE INDEX IF NOT EXISTS page_views_lang_idx ON page_views (lang);

ALTER TABLE page_views ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_insert_page_views" ON page_views;
CREATE POLICY "anon_insert_page_views"
ON page_views FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "admin_select_page_views" ON page_views;
CREATE POLICY "admin_select_page_views"
ON page_views FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "admin_delete_page_views" ON page_views;
CREATE POLICY "admin_delete_page_views"
ON page_views FOR DELETE
TO authenticated
USING (true);