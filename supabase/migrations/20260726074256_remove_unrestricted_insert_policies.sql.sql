/*
# Remove unrestricted INSERT policies on page_views

## Background
The page_views table had two INSERT policies with `WITH CHECK (true)`:
- `anon_insert_page_views` (TO anon)
- `auth_insert_page_views` (TO authenticated)

These were flagged as security issues because `WITH CHECK (true)` allows
unrestricted inserts — anyone holding the public anon key could write
arbitrary rows directly into the table via the PostgREST API, bypassing
the edge function's input validation entirely.

## Why removal is safe
The application NEVER inserts into page_views directly from the client.
All visit recording flows through the `analytics` edge function's `/view`
endpoint (src/lib/analytics.ts -> trackVisit.ts), which inserts using the
service role key. The service role bypasses RLS, so no INSERT policy is
needed for the application to function.

Removing the INSERT policies closes the direct-write bypass while leaving
the edge-function path (the only legitimate insert path) fully working.

## Security Changes
1. Drop `anon_insert_page_views` — removes unrestricted anon INSERT.
2. Drop `auth_insert_page_views` — removes unrestricted authenticated INSERT.
3. SELECT and DELETE policies (admin-scoped by email) are unchanged.
4. RLS remains enabled; with no INSERT policy, no anon/authenticated role
   can insert directly. Only the service role (edge function) can insert.

## Important Notes
1. Visit recording continues to work: the edge function uses the service
   role key, which is not subject to RLS.
2. If a future feature needs client-side direct inserts, add a scoped
   INSERT policy with a real predicate — never `WITH CHECK (true)`.
*/

DROP POLICY IF EXISTS "anon_insert_page_views" ON page_views;
DROP POLICY IF EXISTS "auth_insert_page_views" ON page_views;
