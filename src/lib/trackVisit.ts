import { recordView } from '@/lib/analytics';

const SESSION_KEY = 'ka-session-id';

function getSessionId(): string {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

function detectDevice(): string {
  const ua = navigator.userAgent;
  if (/tablet|ipad/i.test(ua)) return 'tablet';
  if (/mobi|android|iphone|ipod/i.test(ua)) return 'mobile';
  return 'desktop';
}

function detectBrowser(): string {
  const ua = navigator.userAgent;
  if (/edg/i.test(ua)) return 'Edge';
  if (/chrome/i.test(ua)) return 'Chrome';
  if (/safari/i.test(ua)) return 'Safari';
  if (/firefox/i.test(ua)) return 'Firefox';
  return 'Other';
}

let recorded = false;

export async function recordVisit(lang: string) {
  if (recorded) return;
  recorded = true;
  await recordView({
    sessionId: getSessionId(),
    lang,
    device: detectDevice(),
    browser: detectBrowser(),
    referrer: document.referrer || '',
  });
}
