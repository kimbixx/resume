import { useState } from 'react';
import { ChevronDown, MapPin, FolderGit2, ListChecks, Trophy, Layers } from 'lucide-react';
import { content, Lang } from '@/data/content';
import { jobDuration, jobPeriod, totalExperience } from '@/lib/experience';

interface Props {
  lang: Lang;
}

export default function Experience({ lang }: Props) {
  const t = content[lang];
  const [expanded, setExpanded] = useState<number | null>(0);

  return (
    <section id="experience" className="relative py-20 bg-slate-900 overflow-hidden">
      <div className="absolute top-0 right-1/4 w-80 h-80 bg-sky-500/5 rounded-full blur-3xl" />

      <div className="relative max-w-6xl mx-auto px-6">
        <div className="mb-12">
          <p className="text-sky-400 font-medium text-sm uppercase tracking-wider mb-2">
            {totalExperience(t.jobs, lang)}
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
            {t.experienceTitle}
          </h2>
        </div>

        <div className="space-y-4">
          {t.jobs.map((job, idx) => {
            const isOpen = expanded === idx;
            return (
              <div
                key={idx}
                className={`bg-slate-800/50 border rounded-2xl overflow-hidden transition-all duration-300 ${
                  isOpen ? 'border-sky-500/40 shadow-lg shadow-sky-500/5' : 'border-slate-800'
                }`}
              >
                <button
                  onClick={() => setExpanded(isOpen ? null : idx)}
                  className="w-full text-left px-6 py-5 flex items-center justify-between gap-4 hover:bg-slate-800/40 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-1">
                      <h3 className="text-lg font-semibold text-white truncate">{job.company}</h3>
                      <span className="px-2 py-0.5 text-xs text-sky-300 bg-sky-500/15 rounded-md border border-sky-500/20">
                        {job.role}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-400">
                      <span>{jobPeriod(job, lang)}</span>
                      <span className="text-slate-600">•</span>
                      <span>{jobDuration(job, lang)}</span>
                      <span className="text-slate-600">•</span>
                      <span className="flex items-center gap-1">
                        <MapPin size={12} />
                        {job.location}
                      </span>
                    </div>
                  </div>
                  <ChevronDown
                    size={20}
                    className={`text-slate-400 flex-shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 space-y-6 animate-slide-down">
                    {job.projects.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <FolderGit2 size={16} className="text-sky-400" />
                          <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wide">
                            {t.projectsLabel}
                          </h4>
                        </div>
                        <div className="space-y-2">
                          {job.projects.map((p, i) => (
                            <div
                              key={i}
                              className="flex items-start gap-3 p-3 bg-slate-900/50 rounded-lg border border-slate-800"
                            >
                              <span className="w-2 h-2 rounded-full bg-sky-400 mt-1.5 flex-shrink-0" />
                              <p className="text-sm text-slate-300 leading-relaxed">{p}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <ListChecks size={16} className="text-emerald-400" />
                        <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wide">
                          {t.tasksLabel}
                        </h4>
                      </div>
                      <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-2">
                        {job.tasks.map((task, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-slate-400">
                            <span className="text-emerald-400 mt-0.5 flex-shrink-0">▸</span>
                            <span className="leading-relaxed">{task}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {job.achievements.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <Trophy size={16} className="text-amber-400" />
                          <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wide">
                            {t.achievementsLabel}
                          </h4>
                        </div>
                        <ul className="space-y-2">
                          {job.achievements.map((a, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                              <span className="text-amber-400 mt-0.5 flex-shrink-0">★</span>
                              <span className="leading-relaxed">{a}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <Layers size={16} className="text-purple-400" />
                        <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wide">
                          {t.stackLabel}
                        </h4>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {job.stack.split(',').map((s) => (
                          <span
                            key={s}
                            className="px-2.5 py-1 text-xs text-slate-300 bg-slate-900/70 border border-slate-700 rounded-md"
                          >
                            {s.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
