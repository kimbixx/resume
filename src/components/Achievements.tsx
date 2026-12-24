import { Award, GraduationCap, BookOpen, Trophy, FolderOpen, ExternalLink } from 'lucide-react';
import { content, Lang } from '@/data/content';

interface Props {
  lang: Lang;
}

export default function Achievements({ lang }: Props) {
  const t = content[lang];

  return (
    <section id="achievements" className="relative py-20 bg-slate-950 overflow-hidden">
      <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl" />

      <div className="relative max-w-6xl mx-auto px-6">
        <div className="mb-12">
          <p className="text-sky-400 font-medium text-sm uppercase tracking-wider mb-2">
            {lang === 'ru' ? 'Портфолио' : 'Portfolio'}
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
            {t.achievementsTitle}
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Personal Achievements */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center">
                <Trophy size={20} className="text-amber-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">{t.personalAchievementsTitle}</h3>
            </div>
            <ul className="space-y-3">
              {t.personalAchievements.map((a, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 p-3 bg-slate-800/40 rounded-lg border border-slate-800/80 hover:border-amber-500/30 transition-all"
                >
                  <span className="flex items-center justify-center w-6 h-6 rounded-md bg-amber-500/15 text-amber-400 text-xs font-bold flex-shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-sm text-slate-300 leading-relaxed">{a.label}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Education */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 flex items-center justify-center">
                <GraduationCap size={20} className="text-sky-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">{t.educationTitle}</h3>
            </div>
            <div className="space-y-4">
              {t.education.map((edu, i) => (
                <div
                  key={i}
                  className="relative pl-6 border-l-2 border-slate-800 hover:border-sky-500/40 transition-colors"
                >
                  <div className="absolute -left-[5px] top-1 w-2 h-2 rounded-full bg-sky-400" />
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs text-sky-400 font-medium">{edu.year}</span>
                    <span className="px-2 py-0.5 text-xs text-slate-300 bg-slate-800 rounded-md">
                      {edu.degree}
                    </span>
                  </div>
                  <h4 className="text-white font-medium text-sm mb-1">{edu.school}</h4>
                  {edu.field && <p className="text-sm text-slate-400">{edu.field}</p>}
                  <p className="text-xs text-slate-500 mt-1">{edu.location}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Courses */}
        <div className="mt-6 bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center">
              <BookOpen size={20} className="text-emerald-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">{t.coursesTitle}</h3>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {t.courses.map((c, i) => (
              <div
                key={i}
                className="p-4 bg-slate-800/40 rounded-lg border border-slate-800/80 hover:border-emerald-500/30 transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                    <Award size={12} />
                    {c.year}
                  </span>
                </div>
                <p className="text-sm text-slate-200 leading-snug mb-2">{c.name}</p>
                <p className="text-xs text-slate-500">{c.org}</p>
              </div>
            ))}
          </div>
        </div>

        <a
          href={t.certificatesFolderUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-8 flex flex-col sm:flex-row sm:items-center gap-4 p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-sky-500/10 via-slate-800/60 to-emerald-500/10 border border-sky-500/20 hover:border-sky-400/40 transition-all"
        >
          <span className="flex items-center justify-center w-12 h-12 rounded-xl bg-sky-500/15 text-sky-400 group-hover:bg-sky-500/25 transition-colors flex-shrink-0">
            <FolderOpen size={24} />
          </span>
          <div className="flex-1 min-w-0">
            <h4 className="text-base font-semibold text-white mb-1">{t.certificatesFolderTitle}</h4>
            <p className="text-sm text-slate-400 leading-relaxed">{t.certificatesFolderDesc}</p>
          </div>
          <span className="inline-flex items-center gap-2 text-sm font-medium text-sky-400 group-hover:text-sky-300 transition-colors flex-shrink-0">
            {t.certificatesFolderCta}
            <ExternalLink size={16} />
          </span>
        </a>
      </div>
    </section>
  );
}
