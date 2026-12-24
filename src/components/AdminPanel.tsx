import { useState, useEffect, useCallback } from 'react';
import {
  LogOut,
  Eye,
  Users,
  Globe,
  Monitor,
  Smartphone,
  Tablet,
  TrendingUp,
  Loader2,
  ArrowLeft,
  Lock,
  Mail,
  Calendar,
  MousePointerClick,
  ChevronDown,
  Trash2,
  Download,
} from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import {
  fetchStats,
  fetchRecentViews,
  fetchDownloadStats,
  clearStats,
  type Stats,
  type ViewRow,
  type DownloadStats,
} from '@/lib/analytics';

type RangeKey = '7d' | '30d' | '90d' | 'all';

const RANGE_LABELS: Record<RangeKey, string> = {
  '7d': '7 дней',
  '30d': '30 дней',
  '90d': '90 дней',
  all: 'Всё время',
};

const emptyStats: Stats = {
  totalViews: 0,
  uniqueVisitors: 0,
  byLang: {},
  byDevice: {},
  byBrowser: {},
  byReferrer: {},
  byDay: [],
};

function StatCard({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</span>
        <span className="text-sky-400/80">{icon}</span>
      </div>
      <div className="mt-3 text-3xl font-semibold text-white tabular-nums">{value}</div>
      {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
    </div>
  );
}

function BarRow({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <div className="w-28 shrink-0 truncate text-sm text-slate-400">{label}</div>
      <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
        <div className="h-full bg-sky-500/70 rounded-full transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="w-10 shrink-0 text-right text-sm text-slate-300 tabular-nums">{value}</div>
    </div>
  );
}

function deviceIcon(device: string) {
  switch (device) {
    case 'mobile':
      return <Smartphone size={16} />;
    case 'tablet':
      return <Tablet size={16} />;
    default:
      return <Monitor size={16} />;
  }
}

const RU_MONTHS = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

function formatDay(day: string): string {
  const [, m, d] = day.split('-');
  const mi = Number(m) - 1;
  return `${Number(d)} ${RU_MONTHS[mi] ?? m}`;
}

export default function AdminPanel() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signInLoading, setSignInLoading] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);

  const [range, setRange] = useState<RangeKey>('30d');
  const [rows, setRows] = useState<ViewRow[]>([]);
  const [stats, setStats] = useState<Stats>(emptyStats);
  const [downloads, setDownloads] = useState<DownloadStats>({ totalDownloads: 0, uniqueDownloaders: 0, byLang: {}, byDay: [] });
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setAuthLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const loadRange = useCallback(
    async (r: RangeKey) => {
      if (!session) return;
      setDataLoading(true);
      setDataError(null);
      try {
        const [s, recent, dl] = await Promise.all([
          fetchStats(session.access_token, r),
          fetchRecentViews(session.access_token, 200),
          fetchDownloadStats(session.access_token, r),
        ]);
        setStats(s);
        setRows(recent);
        setDownloads(dl);
      } catch (e) {
        setDataError(e instanceof Error ? e.message : 'load failed');
        setRows([]);
        setStats(emptyStats);
        setDownloads({ totalDownloads: 0, uniqueDownloaders: 0, byLang: {}, byDay: [] });
      }
      setDataLoading(false);
    },
    [session],
  );

  useEffect(() => {
    if (session) void loadRange(range);
  }, [session, range, loadRange]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignInLoading(true);
    setSignInError(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setSignInError(error.message);
    setSignInLoading(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const clearAll = async () => {
    if (!session) return;
    if (!confirm('Удалить всю статистику посещений? Действие необратимо.')) return;
    try {
      await clearStats(session.access_token);
      setRows([]);
      setStats(emptyStats);
      setDownloads({ totalDownloads: 0, uniqueDownloaders: 0, byLang: {}, byDay: [] });
    } catch (e) {
      alert(e instanceof Error ? e.message : 'clear failed');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="animate-spin text-sky-400" size={28} />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/20 mb-4">
              <Lock className="text-sky-400" size={22} />
            </div>
            <h1 className="text-xl font-semibold text-white">Админ-панель</h1>
            <p className="mt-1 text-sm text-slate-500">Вход только для администратора</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl bg-slate-900 border border-slate-800 p-6">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                  placeholder="admin@example.com"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Пароль</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                  placeholder="••••••••"
                />
              </div>
            </div>
            {signInError && <div className="text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">{signInError}</div>}
            <button
              type="submit"
              disabled={signInLoading}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-white text-sm font-medium py-2.5 transition-colors"
            >
              {signInLoading && <Loader2 className="animate-spin" size={16} />}
              Войти
            </button>
          </form>
          <div className="mt-6 text-center">
            <a href="#" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-300 transition-colors">
              <ArrowLeft size={14} />
              Вернуться на сайт
            </a>
          </div>
        </div>
      </div>
    );
  }

  const maxDayViews = Math.max(1, ...stats.byDay.map((d) => d.views));
  const maxDayDl = Math.max(1, ...downloads.byDay.map((d) => d.downloads));
  const visibleRows = showAll ? rows : rows.slice().reverse().slice(0, 20);
  const maxRef = Math.max(1, ...Object.values(stats.byReferrer));
  const maxDevice = Math.max(1, ...Object.values(stats.byDevice));
  const maxBrowser = Math.max(1, ...Object.values(stats.byBrowser));

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="sticky top-0 z-20 bg-slate-950/95 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-500/20">
              <TrendingUp className="text-sky-400" size={18} />
            </div>
            <div>
              <div className="text-sm font-semibold">Админ-панель</div>
              <div className="text-xs text-slate-500">{session.user.email}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="#"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-sm text-slate-400 hover:text-white border border-slate-800 rounded-lg transition-colors"
            >
              <ArrowLeft size={14} />
              На сайт
            </a>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 rounded-lg transition-colors"
            >
              <LogOut size={14} />
              Выйти
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Статистика посещений</h1>
            <p className="mt-1 text-sm text-slate-500">Аналитика по посетителям вашего сайта-резюме</p>
          </div>
          <div className="flex items-center gap-1 rounded-xl bg-slate-900 border border-slate-800 p-1">
            {(Object.keys(RANGE_LABELS) as RangeKey[]).map((k) => (
              <button
                key={k}
                onClick={() => setRange(k)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  range === k ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {RANGE_LABELS[k]}
              </button>
            ))}
          </div>
        </div>

        {dataError && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 px-4 py-3 text-sm text-rose-300">
            Не удалось загрузить данные: {dataError}
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={<Eye size={16} />}
            label="Просмотры"
            value={dataLoading ? '—' : stats.totalViews}
            hint={`за ${RANGE_LABELS[range].toLowerCase()}`}
          />
          <StatCard
            icon={<Users size={16} />}
            label="Уникальные"
            value={dataLoading ? '—' : stats.uniqueVisitors}
            hint="по session_id"
          />
          <StatCard
            icon={<MousePointerClick size={16} />}
            label="Средних на посетителя"
            value={dataLoading || stats.uniqueVisitors === 0 ? '—' : (stats.totalViews / stats.uniqueVisitors).toFixed(1)}
          />
          <StatCard
            icon={<Calendar size={16} />}
            label="Сегодня"
            value={dataLoading ? '—' : stats.byDay.filter((d) => d.day === new Date().toISOString().slice(0, 10)).reduce((s, d) => s + d.views, 0)}
          />
        </div>

        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Просмотры по дням</h2>
            {dataLoading && <Loader2 className="animate-spin text-slate-600" size={16} />}
          </div>
          {stats.byDay.length === 0 ? (
            <div className="h-40 flex items-center justify-center text-sm text-slate-600">Нет данных за период</div>
          ) : (
            <div className="flex items-end gap-1 h-48 overflow-x-auto">
              {stats.byDay.map((d) => (
                <div key={d.day} className="flex-1 min-w-[8px] flex flex-col items-center justify-end gap-1 group relative">
                  <div className="w-full rounded-t bg-sky-500/70 hover:bg-sky-400 transition-colors" style={{ height: `${(d.views / maxDayViews) * 100}%`, minHeight: 2 }} />
                  <div className="absolute -top-8 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-xs text-white px-2 py-1 rounded whitespace-nowrap z-10 pointer-events-none">
                    {d.views} просмотров · {d.uniques} уник.
                  </div>
                </div>
              ))}
            </div>
          )}
          {stats.byDay.length > 0 && (
            <div className="mt-2 flex justify-between text-[10px] text-slate-600">
              <span>{formatDay(stats.byDay[0].day)}</span>
              <span>{formatDay(stats.byDay[stats.byDay.length - 1].day)}</span>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6">
            <div className="flex items-center gap-2 mb-5">
              <Globe size={16} className="text-sky-400/80" />
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Источники перехода</h2>
            </div>
            {Object.keys(stats.byReferrer).length === 0 ? (
              <div className="text-sm text-slate-600">Нет данных</div>
            ) : (
              <div className="space-y-2.5">
                {Object.entries(stats.byReferrer)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 8)
                  .map(([label, value]) => (
                    <BarRow key={label} label={label} value={value} max={maxRef} />
                  ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6">
            <div className="flex items-center gap-2 mb-5">
              <Monitor size={16} className="text-sky-400/80" />
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Устройства</h2>
            </div>
            {Object.keys(stats.byDevice).length === 0 ? (
              <div className="text-sm text-slate-600">Нет данных</div>
            ) : (
              <div className="space-y-2.5">
                {Object.entries(stats.byDevice)
                  .sort((a, b) => b[1] - a[1])
                  .map(([label, value]) => (
                    <div key={label} className="flex items-center gap-3">
                      <div className="w-28 shrink-0 flex items-center gap-1.5 text-sm text-slate-400 capitalize">
                        {deviceIcon(label)}
                        {label}
                      </div>
                      <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full bg-sky-500/70 rounded-full" style={{ width: `${Math.round((value / maxDevice) * 100)}%` }} />
                      </div>
                      <div className="w-10 shrink-0 text-right text-sm text-slate-300 tabular-nums">{value}</div>
                    </div>
                  ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6">
            <div className="flex items-center gap-2 mb-5">
              <Globe size={16} className="text-sky-400/80" />
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Браузеры</h2>
            </div>
            {Object.keys(stats.byBrowser).length === 0 ? (
              <div className="text-sm text-slate-600">Нет данных</div>
            ) : (
              <div className="space-y-2.5">
                {Object.entries(stats.byBrowser)
                  .sort((a, b) => b[1] - a[1])
                  .map(([label, value]) => (
                    <BarRow key={label} label={label} value={value} max={maxBrowser} />
                  ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6">
            <div className="flex items-center gap-2 mb-5">
              <Globe size={16} className="text-sky-400/80" />
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Язык</h2>
            </div>
            {Object.keys(stats.byLang).length === 0 ? (
              <div className="text-sm text-slate-600">Нет данных</div>
            ) : (
              <div className="space-y-2.5">
                {Object.entries(stats.byLang)
                  .sort((a, b) => b[1] - a[1])
                  .map(([label, value]) => (
                    <BarRow key={label} label={label === 'ru' ? 'Русский' : label === 'en' ? 'English' : label} value={value} max={Math.max(1, ...Object.values(stats.byLang))} />
                  ))}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Последние просмотры</h2>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">{rows.length} всего</span>
              <button
                onClick={() => setShowAll((s) => !s)}
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors"
              >
                {showAll ? 'Свернуть' : 'Показать все'}
                <ChevronDown size={14} className={showAll ? 'rotate-180 transition-transform' : 'transition-transform'} />
              </button>
            </div>
          </div>
          {visibleRows.length === 0 ? (
            <div className="text-sm text-slate-600">Нет данных</div>
          ) : (
            <div className="overflow-x-auto -mx-2">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-500 uppercase tracking-wider">
                    <th className="px-2 py-2 font-medium">Время</th>
                    <th className="px-2 py-2 font-medium">Язык</th>
                    <th className="px-2 py-2 font-medium">Устройство</th>
                    <th className="px-2 py-2 font-medium">Браузер</th>
                    <th className="px-2 py-2 font-medium">Источник</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {visibleRows.map((r) => (
                    <tr key={r.id} className="text-slate-300">
                      <td className="px-2 py-2.5 whitespace-nowrap text-slate-400 tabular-nums">
                        {new Date(r.created_at).toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-2 py-2.5">{r.lang || '—'}</td>
                      <td className="px-2 py-2.5 capitalize">{r.device || '—'}</td>
                      <td className="px-2 py-2.5">{r.browser || '—'}</td>
                      <td className="px-2 py-2.5 max-w-[200px] truncate text-slate-400">{r.referrer || 'Прямой заход'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6">
          <div className="flex items-center gap-2 mb-5">
            <Download size={16} className="text-sky-400/80" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Скачивания резюме</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
            <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-4">
              <div className="text-xs text-slate-500">Всего скачиваний</div>
              <div className="mt-1 text-2xl font-semibold tabular-nums">{dataLoading ? '—' : downloads.totalDownloads}</div>
            </div>
            <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-4">
              <div className="text-xs text-slate-500">Уникальные скачавшие</div>
              <div className="mt-1 text-2xl font-semibold tabular-nums">{dataLoading ? '—' : downloads.uniqueDownloaders}</div>
            </div>
            <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-4">
              <div className="text-xs text-slate-500">Конверсия в скачивание</div>
              <div className="mt-1 text-2xl font-semibold tabular-nums">
                {dataLoading || stats.uniqueVisitors === 0 ? '—' : `${Math.round((downloads.uniqueDownloaders / stats.uniqueVisitors) * 100)}%`}
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Скачивания по дням</h3>
              {downloads.byDay.length === 0 ? (
                <div className="h-40 flex items-center justify-center text-sm text-slate-600">Нет данных за период</div>
              ) : (
                <div className="flex items-end gap-1 h-40 overflow-x-auto">
                  {downloads.byDay.map((d) => (
                    <div key={d.day} className="flex-1 min-w-[8px] flex flex-col items-center justify-end gap-1 group relative">
                      <div className="w-full rounded-t bg-emerald-500/70 hover:bg-emerald-400 transition-colors" style={{ height: `${(d.downloads / maxDayDl) * 100}%`, minHeight: 2 }} />
                      <div className="absolute -top-8 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-xs text-white px-2 py-1 rounded whitespace-nowrap z-10 pointer-events-none">
                        {d.downloads} скач. · {d.uniques} уник.
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {downloads.byDay.length > 0 && (
                <div className="mt-2 flex justify-between text-[10px] text-slate-600">
                  <span>{formatDay(downloads.byDay[0].day)}</span>
                  <span>{formatDay(downloads.byDay[downloads.byDay.length - 1].day)}</span>
                </div>
              )}
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">По языку</h3>
              {Object.keys(downloads.byLang).length === 0 ? (
                <div className="text-sm text-slate-600">Нет данных</div>
              ) : (
                <div className="space-y-2.5">
                  {Object.entries(downloads.byLang)
                    .sort((a, b) => b[1] - a[1])
                    .map(([label, value]) => (
                      <BarRow key={label} label={label === 'ru' ? 'Русский' : label === 'en' ? 'English' : label} value={value} max={Math.max(1, ...Object.values(downloads.byLang))} />
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={clearAll}
            className="flex items-center gap-1.5 px-3 py-2 text-sm text-rose-300 hover:text-rose-200 border border-rose-500/20 hover:border-rose-500/40 rounded-lg transition-colors"
          >
            <Trash2 size={14} />
            Очистить статистику
          </button>
        </div>
      </main>
    </div>
  );
}
