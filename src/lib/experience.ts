export type ExperienceJob = { start: string; end: string | null };

const MONTHS: Record<'ru' | 'en', string[]> = {
  ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};

type Lang = 'ru' | 'en';

function pluralRu(n: number, forms: [string, string, string]): string {
  const n10 = n % 10;
  const n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return forms[0];
  if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return forms[1];
  return forms[2];
}

/** Полные месяцы между датами вида 'YYYY-MM'; end = null считается сегодняшним днём. */
export function monthsBetween(start: string, end: string | null): number {
  const [sy, sm] = start.split('-').map(Number);
  let ey: number;
  let em: number;
  if (end) {
    [ey, em] = end.split('-').map(Number);
  } else {
    const now = new Date();
    ey = now.getFullYear();
    em = now.getMonth() + 1;
  }
  return Math.max(0, (ey - sy) * 12 + (em - sm));
}

/** 42, 'ru' -> '3 года 6 месяцев' */
export function formatDuration(totalMonths: number, lang: Lang): string {
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts: string[] = [];
  if (years > 0) {
    parts.push(
      lang === 'ru'
        ? `${years} ${pluralRu(years, ['год', 'года', 'лет'])}`
        : `${years} ${years === 1 ? 'year' : 'years'}`
    );
  }
  if (months > 0) {
    parts.push(
      lang === 'ru'
        ? `${months} ${pluralRu(months, ['месяц', 'месяца', 'месяцев'])}`
        : `${months} ${months === 1 ? 'month' : 'months'}`
    );
  }
  return parts.join(' ') || (lang === 'ru' ? 'менее месяца' : 'less than a month');
}

/** '2025-07', null, 'ru' -> 'Июль 2025 — настоящее время' */
export function formatPeriod(start: string, end: string | null, lang: Lang): string {
  const [sy, sm] = start.split('-').map(Number);
  const from = `${MONTHS[lang][sm - 1]} ${sy}`;
  if (!end) return `${from} — ${lang === 'ru' ? 'настоящее время' : 'Present'}`;
  const [ey, em] = end.split('-').map(Number);
  return `${from} — ${MONTHS[lang][em - 1]} ${ey}`;
}

export function jobDuration(job: ExperienceJob, lang: Lang): string {
  return formatDuration(monthsBetween(job.start, job.end), lang);
}

export function jobPeriod(job: ExperienceJob, lang: Lang): string {
  return formatPeriod(job.start, job.end, lang);
}

/** Общий стаж = сумма всех периодов работы. */
export function totalExperience(jobs: ExperienceJob[], lang: Lang): string {
  const totalMonths = jobs.reduce((sum, job) => sum + monthsBetween(job.start, job.end), 0);
  return formatDuration(totalMonths, lang);
}
