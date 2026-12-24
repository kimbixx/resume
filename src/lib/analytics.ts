const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const baseUrl = `${supabaseUrl}/functions/v1/analytics`;

function authHeaders(token?: string | null) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    apikey: supabaseAnonKey,
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export interface ViewRow {
  id: string;
  session_id: string;
  referrer: string | null;
  lang: string | null;
  device: string | null;
  browser: string | null;
  created_at: string;
}

export interface Stats {
  totalViews: number;
  uniqueVisitors: number;
  byLang: Record<string, number>;
  byDevice: Record<string, number>;
  byBrowser: Record<string, number>;
  byReferrer: Record<string, number>;
  byDay: { day: string; views: number; uniques: number }[];
}

export async function recordView(payload: {
  sessionId: string;
  lang: string;
  device: string;
  browser: string;
  referrer: string;
}): Promise<void> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    await fetch(`${baseUrl}/view`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeout);
  } catch {
    // best-effort; never block the page
  }
}

export async function recordDownload(payload: {
  sessionId: string;
  lang: string;
  device: string;
  browser: string;
}): Promise<void> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    await fetch(`${baseUrl}/download`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeout);
  } catch {
    // best-effort; never block the page
  }
}

export interface DownloadStats {
  totalDownloads: number;
  uniqueDownloaders: number;
  byLang: Record<string, number>;
  byDay: { day: string; downloads: number; uniques: number }[];
}

export async function fetchDownloadStats(token: string, range: string): Promise<DownloadStats> {
  const res = await fetch(`${baseUrl}/download-stats?range=${encodeURIComponent(range)}`, { headers: authHeaders(token) });
  if (!res.ok) throw new Error(`download-stats ${res.status}`);
  return res.json();
}

export async function fetchStats(token: string, range: string): Promise<Stats> {
  const res = await fetch(`${baseUrl}/stats?range=${encodeURIComponent(range)}`, { headers: authHeaders(token) });
  if (!res.ok) throw new Error(`stats ${res.status}`);
  return res.json();
}

export async function fetchRecentViews(token: string, limit = 50): Promise<ViewRow[]> {
  const res = await fetch(`${baseUrl}/views?limit=${limit}`, { headers: authHeaders(token) });
  if (!res.ok) throw new Error(`views ${res.status}`);
  const data = await res.json();
  return data.rows as ViewRow[];
}

export async function clearStats(token: string): Promise<void> {
  const res = await fetch(`${baseUrl}/clear`, { method: 'DELETE', headers: authHeaders(token) });
  if (!res.ok) throw new Error(`clear ${res.status}`);
}
