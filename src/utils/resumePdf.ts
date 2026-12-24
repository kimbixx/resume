import { jsPDF } from 'jspdf';
import { content, Lang } from '@/data/content';
import { pdfContent } from '@/data/pdfContent';
import { recordDownload } from '@/lib/analytics';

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

const SESSION_KEY = 'ka-session-id';

function getSessionId(): string {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

const DOC_W = 210; // A4 mm
const MARGIN = 14;
const CONTENT_W = DOC_W - MARGIN * 2;

type Ctx = {
  doc: jsPDF;
  y: number;
  lang: Lang;
};

let fontCache: { regular: string; bold: string } | null = null;

function arrayBufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

async function loadFonts(): Promise<{ regular: string; bold: string }> {
  if (fontCache) return fontCache;
  const [regRes, boldRes] = await Promise.all([
    fetch(`${import.meta.env.BASE_URL}fonts/Roboto-Regular.ttf`),
    fetch(`${import.meta.env.BASE_URL}fonts/Roboto-Bold.ttf`),
  ]);
  if (!regRes.ok || !boldRes.ok) throw new Error('Font load failed');
  const [regular, bold] = await Promise.all([regRes.arrayBuffer(), boldRes.arrayBuffer()]);
  fontCache = {
    regular: arrayBufferToBase64(regular),
    bold: arrayBufferToBase64(bold),
  };
  return fontCache;
}

const ensureSpace = (ctx: Ctx, needed: number): void => {
  if (ctx.y + needed > 297 - MARGIN) {
    ctx.doc.addPage();
    ctx.y = MARGIN;
  }
};

const setFont = (ctx: Ctx, style: 'normal' | 'bold'): void => {
  ctx.doc.setFont(style === 'bold' ? 'Roboto-Bold' : 'Roboto-Regular', style);
};

const sectionTitle = (ctx: Ctx, text: string): void => {
  ensureSpace(ctx, 12);
  ctx.y += 6;
  setFont(ctx, 'bold');
  ctx.doc.setFontSize(11);
  ctx.doc.setTextColor(3, 105, 161);
  ctx.doc.text(text, MARGIN, ctx.y);
  ctx.doc.setDrawColor(203, 213, 225);
  ctx.doc.setLineWidth(0.3);
  ctx.doc.line(MARGIN, ctx.y + 1.5, MARGIN + CONTENT_W, ctx.y + 1.5);
  ctx.y += 5;
};

const bodyText = (ctx: Ctx, text: string, opts: { bold?: boolean; size?: number; color?: [number, number, number]; gap?: number } = {}): void => {
  const { bold = false, size = 10, color = [17, 24, 39], gap = 1.5 } = opts;
  setFont(ctx, bold ? 'bold' : 'normal');
  ctx.doc.setFontSize(size);
  ctx.doc.setTextColor(color[0], color[1], color[2]);
  const lines = ctx.doc.splitTextToSize(text, CONTENT_W) as string[];
  for (const line of lines) {
    ensureSpace(ctx, size * 0.4 + 1);
    ctx.doc.text(line, MARGIN, ctx.y);
    ctx.y += size * 0.4 + gap;
  }
};

const bulletList = (ctx: Ctx, items: string[]): void => {
  setFont(ctx, 'normal');
  ctx.doc.setFontSize(10);
  ctx.doc.setTextColor(17, 24, 39);
  for (const item of items) {
    const lines = ctx.doc.splitTextToSize(item, CONTENT_W - 5) as string[];
    ensureSpace(ctx, lines.length * 5 + 1);
    ctx.doc.text('•', MARGIN + 1, ctx.y);
    ctx.doc.text(lines, MARGIN + 5, ctx.y);
    ctx.y += lines.length * 5 + 1.5;
  }
};

let generating = false;

export function isGenerating(): boolean {
  return generating;
}

export async function generateResumePdf(lang: Lang): Promise<void> {
  if (generating) return;
  generating = true;
  try {
    await buildResumePdf(lang);
  } finally {
    generating = false;
  }
}

async function buildResumePdf(lang: Lang): Promise<void> {
  const t = content[lang];
  const { regular, bold } = await loadFonts();

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.addFileToVFS('Roboto-Regular.ttf', regular);
  doc.addFileToVFS('Roboto-Bold.ttf', bold);
  doc.addFont('Roboto-Regular.ttf', 'Roboto-Regular', 'normal');
  doc.addFont('Roboto-Bold.ttf', 'Roboto-Bold', 'bold');
  doc.setFont('Roboto-Regular', 'normal');

  const ctx: Ctx = { doc, y: MARGIN, lang };

  // Header
  setFont(ctx, 'bold');
  doc.setFontSize(20);
  doc.setTextColor(17, 24, 39);
  doc.text(t.hero.name, MARGIN, ctx.y);
  ctx.y += 7;

  bodyText(ctx, t.hero.role, { bold: true, size: 12, color: [51, 65, 85], gap: 2 });

  bodyText(ctx, `${t.phone}  |  ${t.email}  |  Telegram: ${t.tgHandle}  |  ${t.hero.location}  |  ${t.hero.english}`, { size: 9, color: [51, 65, 85], gap: 1 });

  // Summary
  sectionTitle(ctx, t.aboutTitle);
  bodyText(ctx, t.aboutDesc, { size: 10, gap: 2 });

  // Stack
  sectionTitle(ctx, t.stackTitle);
  const stackSummary = t.stackCategories
    .map((c) => `${c.name}: ${c.items.join(', ')}`)
    .join('\n');
  bodyText(ctx, stackSummary, { size: 9.5, gap: 2 });

  // Experience
  sectionTitle(ctx, `${t.experienceTitle} · ${t.experienceTotal}`);
  const pdfJobs = pdfContent[lang].jobs;
  for (let i = 0; i < t.jobs.length; i++) {
    const job = t.jobs[i];
    const pdfJob = pdfJobs[i] ?? job;
    ensureSpace(ctx, 14);
    ctx.y += 2;
    setFont(ctx, 'bold');
    doc.setFontSize(11);
    doc.setTextColor(17, 24, 39);
    const roleLine = `${job.role} - ${job.company}`;
    doc.text(doc.splitTextToSize(roleLine, CONTENT_W - 30) as string[], MARGIN, ctx.y);
    setFont(ctx, 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    const periodLines = doc.splitTextToSize(job.period, 28) as string[];
    doc.text(periodLines, MARGIN + CONTENT_W - 28, ctx.y, { align: 'left' });
    ctx.y += 5;

    bodyText(ctx, `${job.location} · ${job.duration}`, { size: 9, color: [100, 116, 139], gap: 1 });

    bulletList(ctx, pdfJob.tasks);

    if (pdfJob.achievements.length) {
      ensureSpace(ctx, 6);
      bodyText(ctx, t.achievementsLabel, { bold: true, size: 9.5, color: [51, 65, 85], gap: 1 });
      bulletList(ctx, pdfJob.achievements);
    }

    ensureSpace(ctx, 5);
    bodyText(ctx, `${t.stackLabel}: ${pdfJob.stack}`, { size: 9, color: [51, 65, 85], gap: 2 });
    ctx.y += 2;
  }

  // Education
  sectionTitle(ctx, t.educationTitle);
  for (const e of t.education) {
    ensureSpace(ctx, 8);
    setFont(ctx, 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    doc.text(e.year, MARGIN, ctx.y);
    const degreeLine = e.field ? `${e.degree} - ${e.field}` : e.degree;
    setFont(ctx, 'bold');
    doc.setFontSize(10);
    doc.setTextColor(17, 24, 39);
    const degLines = doc.splitTextToSize(degreeLine, CONTENT_W - 18) as string[];
    doc.text(degLines, MARGIN + 10, ctx.y);
    ctx.y += degLines.length * 5;
    setFont(ctx, 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    const schoolLine = `${e.school}${e.location ? ', ' + e.location : ''}`;
    const schLines = doc.splitTextToSize(schoolLine, CONTENT_W - 18) as string[];
    doc.text(schLines, MARGIN + 10, ctx.y);
    ctx.y += schLines.length * 5 + 2;
  }

  // Courses
  sectionTitle(ctx, t.coursesTitle);
  setFont(ctx, 'normal');
  ctx.doc.setFontSize(9.5);
  ctx.doc.setTextColor(17, 24, 39);
  for (const c of t.courses) {
    const line = `${c.year}  ${c.name} - ${c.org}`;
    const lines = ctx.doc.splitTextToSize(line, CONTENT_W) as string[];
    ensureSpace(ctx, lines.length * 5 + 1);
    ctx.doc.text(lines, MARGIN, ctx.y);
    ctx.y += lines.length * 5 + 1;
  }

  // Personal achievements
  sectionTitle(ctx, t.personalAchievementsTitle);
  for (const a of pdfContent[lang].personalAchievements) {
    bulletList(ctx, [a.label]);
  }

  await recordDownload({
    sessionId: getSessionId(),
    lang,
    device: detectDevice(),
    browser: detectBrowser(),
  });

  const fileName = `${t.hero.name.replace(/\s+/g, '_')}_CV.pdf`;
  doc.save(fileName);
}

