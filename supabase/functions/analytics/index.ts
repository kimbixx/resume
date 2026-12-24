import { createClient } from 'npm:@supabase/supabase-js@2.57.4';
import { corsHeaders } from '../_shared/cors.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const adminEmail = 'kimbix@mail.ru';

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/analytics/, '');

  try {
    if (path === '/view' && req.method === 'POST') {
      return await recordView(req);
    }
    if (path === '/download' && req.method === 'POST') {
      return await recordDownload(req);
    }
    if (path === '/download-stats' && req.method === 'GET') {
      return await getDownloadStats(req, url);
    }
    if (path === '/stats' && req.method === 'GET') {
      return await getStats(req, url);
    }
    if (path === '/views' && req.method === 'GET') {
      return await getRecentViews(req, url);
    }
    if (path === '/clear' && req.method === 'DELETE') {
      return await clearStats(req);
    }
    return json({ error: 'Not found' }, 404);
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'Server error' }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function requireAdmin(req: Request): { authorized: boolean; email: string | null } {
  const auth = req.headers.get('Authorization') || '';
  const token = auth.replace('Bearer ', '').trim();
  if (!token || token === 'undefined') return { authorized: false, email: null };
  try {
    const [, payload] = token.split('.');
    const json2 = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    const email = json2?.email ?? null;
    return { authorized: email === adminEmail, email };
  } catch {
    return { authorized: false, email: null };
  }
}

async function recordView(req: Request) {
  let body: { sessionId?: string; lang?: string; device?: string; browser?: string; referrer?: string } = {};
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }
  if (!body.sessionId || typeof body.sessionId !== 'string') {
    return json({ error: 'sessionId required' }, 400);
  }

  const { error } = await supabase.from('page_views').insert({
    session_id: body.sessionId,
    path: '/',
    referrer: body.referrer || null,
    lang: body.lang || null,
    device: body.device || null,
    browser: body.browser || null,
  });

  if (error) return json({ error: error.message }, 500);
  return json({ ok: true }, 201);
}

interface ViewRow {
  id: string;
  session_id: string;
  referrer: string | null;
  lang: string | null;
  device: string | null;
  browser: string | null;
  created_at: string;
}

async function fetchRange(start: string | null) {
  let q = supabase.from('page_views').select('*').order('created_at', { ascending: true });
  if (start) q = q.gte('created_at', start);
  const { data, error } = await q;
  if (error) throw error;
  return (data || []) as ViewRow[];
}

async function getStats(req: Request, url: URL) {
  const { authorized } = requireAdmin(req);
  if (!authorized) return json({ error: 'Unauthorized' }, 401);

  const range = url.searchParams.get('range') || '30d';
  const start = rangeStart(range);
  const rows = await fetchRange(start);

  return json(aggregate(rows));
}

async function getRecentViews(req: Request, url: URL) {
  const { authorized } = requireAdmin(req);
  if (!authorized) return json({ error: 'Unauthorized' }, 401);

  const limit = Math.min(200, Number(url.searchParams.get('limit') || 50));
  const { data, error } = await supabase
    .from('page_views')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return json({ rows: data || [] });
}

async function clearStats(req: Request) {
  const { authorized } = requireAdmin(req);
  if (!authorized) return json({ error: 'Unauthorized' }, 401);
  const { error: e1 } = await supabase.from('page_views').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (e1) throw e1;
  const { error: e2 } = await supabase.from('resume_downloads').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (e2) throw e2;
  return json({ ok: true });
}

function rangeStart(range: string): string | null {
  const days: Record<string, number | null> = { '7d': 7, '30d': 30, '90d': 90, all: null };
  const d = days[range];
  if (!d) return null;
  const date = new Date();
  date.setDate(date.getDate() - d);
  return date.toISOString();
}

async function recordDownload(req: Request) {
  let body: { sessionId?: string; lang?: string; device?: string; browser?: string } = {};
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }
  if (!body.sessionId || typeof body.sessionId !== 'string') {
    return json({ error: 'sessionId required' }, 400);
  }

  const { error } = await supabase.from('resume_downloads').insert({
    session_id: body.sessionId,
    lang: body.lang || null,
    device: body.device || null,
    browser: body.browser || null,
  });

  if (error) return json({ error: error.message }, 500);
  return json({ ok: true }, 201);
}

interface DownloadRow {
  id: string;
  session_id: string;
  lang: string | null;
  device: string | null;
  browser: string | null;
  created_at: string;
}

async function getDownloadStats(req: Request, url: URL) {
  const { authorized } = requireAdmin(req);
  if (!authorized) return json({ error: 'Unauthorized' }, 401);

  const range = url.searchParams.get('range') || '30d';
  const start = rangeStart(range);

  let q = supabase.from('resume_downloads').select('*').order('created_at', { ascending: true });
  if (start) q = q.gte('created_at', start);
  const { data, error } = await q;
  if (error) throw error;
  const rows = (data || []) as DownloadRow[];

  const byLang: Record<string, number> = {};
  const byDayMap: Record<string, { downloads: number; sessions: Set<string> }> = {};
  const sessions = new Set<string>();

  for (const r of rows) {
    if (r.lang) byLang[r.lang] = (byLang[r.lang] || 0) + 1;
    sessions.add(r.session_id);
    const dk = r.created_at.slice(0, 10);
    if (!byDayMap[dk]) byDayMap[dk] = { downloads: 0, sessions: new Set() };
    byDayMap[dk].downloads += 1;
    byDayMap[dk].sessions.add(r.session_id);
  }

  const byDay = Object.entries(byDayMap)
    .map(([day, v]) => ({ day, downloads: v.downloads, uniques: v.sessions.size }))
    .sort((a, b) => a.day.localeCompare(b.day));

  return json({
    totalDownloads: rows.length,
    uniqueDownloaders: sessions.size,
    byLang,
    byDay,
  });
}

interface AggregateStats {
  totalViews: number;
  uniqueVisitors: number;
  byLang: Record<string, number>;
  byDevice: Record<string, number>;
  byBrowser: Record<string, number>;
  byReferrer: Record<string, number>;
  byDay: { day: string; views: number; uniques: number }[];
}

function aggregate(rows: ViewRow[]): AggregateStats {
  const byLang: Record<string, number> = {};
  const byDevice: Record<string, number> = {};
  const byBrowser: Record<string, number> = {};
  const byReferrer: Record<string, number> = {};
  const byDayMap: Record<string, { views: number; sessions: Set<string> }> = {};
  const sessions = new Set<string>();

  for (const r of rows) {
    if (r.lang) byLang[r.lang] = (byLang[r.lang] || 0) + 1;
    if (r.device) byDevice[r.device] = (byDevice[r.device] || 0) + 1;
    if (r.browser) byBrowser[r.browser] = (byBrowser[r.browser] || 0) + 1;

    let ref = 'Direct';
    if (r.referrer) {
      try {
        ref = new URL(r.referrer).hostname;
      } catch {
        ref = r.referrer;
      }
    }
    byReferrer[ref] = (byReferrer[ref] || 0) + 1;

    sessions.add(r.session_id);
    const dk = r.created_at.slice(0, 10);
    if (!byDayMap[dk]) byDayMap[dk] = { views: 0, sessions: new Set() };
    byDayMap[dk].views += 1;
    byDayMap[dk].sessions.add(r.session_id);
  }

  const byDay = Object.entries(byDayMap)
    .map(([day, v]) => ({ day, views: v.views, uniques: v.sessions.size }))
    .sort((a, b) => a.day.localeCompare(b.day));

  return {
    totalViews: rows.length,
    uniqueVisitors: sessions.size,
    byLang,
    byDevice,
    byBrowser,
    byReferrer,
    byDay,
  };
}
