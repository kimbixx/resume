import { MapPin, Briefcase, Globe, GraduationCap, Languages, Plane } from 'lucide-react';
import { content, Lang } from '@/data/content';
import { totalExperience } from '@/lib/experience';
import photo from '@/assets/images/aWTjXLL2y2WwhbMFwz8I9kcKGdlwhdXaV6twquoXcV6j_-cpDMEPJ5Rk0JM4BZyJAc-YclU7CYZf5FFGbxh0WA6e.jpg';

interface Props {
  lang: Lang;
}

export default function About({ lang }: Props) {
  const t = content[lang];

  const facts = [
    { icon: Briefcase, label: lang === 'ru' ? 'Опыт' : 'Experience', value: totalExperience(t.jobs, lang) },
    { icon: MapPin, label: lang === 'ru' ? 'Локация' : 'Location', value: t.hero.location },
    { icon: Globe, label: lang === 'ru' ? 'Гражданство' : 'Citizenship', value: t.hero.citizenship },
    { icon: Plane, label: lang === 'ru' ? 'Релокация' : 'Relocation', value: t.hero.relocation },
    { icon: Briefcase, label: lang === 'ru' ? 'Занятость' : 'Employment', value: t.hero.employment },
    { icon: Languages, label: lang === 'ru' ? 'Языки' : 'Languages', value: t.hero.english },
    { icon: GraduationCap, label: lang === 'ru' ? 'Образование' : 'Education', value: lang === 'ru' ? 'Магистратура (в процессе)' : "Master's degree (in process)" },
  ];

  return (
    <section id="about" className="relative pt-32 pb-20 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950" />
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />

      <div className="relative max-w-6xl mx-auto px-6">
        <div className="grid lg:grid-cols-5 gap-12 items-center">
          {/* Photo */}
          <div className="lg:col-span-2 flex justify-center">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-tr from-sky-500 via-cyan-400 to-emerald-400 rounded-3xl blur opacity-60 animate-pulse-slow" />
              <div className="relative w-64 h-64 lg:w-72 lg:h-72 rounded-3xl overflow-hidden border border-slate-700">
                <img
                  src={photo}
                  alt={content[lang].hero.name}
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="lg:col-span-3 space-y-6">
            <div>
              <p className="text-sky-400 font-medium text-sm uppercase tracking-wider mb-3">
                {t.hero.role}
              </p>
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
                {t.hero.name}
              </h1>
              <p className="text-slate-400 text-lg leading-relaxed max-w-2xl">
                {t.hero.tagline}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 max-w-xl">
              {facts.map((f, i) => {
                const Icon = f.icon;
                return (
                  <div
                    key={i}
                    className="flex items-center gap-3 px-4 py-3 bg-white/5 border border-white/10 rounded-xl backdrop-blur-sm"
                  >
                    <Icon size={18} className="text-sky-400 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 uppercase tracking-wide">{f.label}</p>
                      <p className="text-sm text-slate-200 truncate font-medium">{f.value}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* How I work */}
            <div className="pt-4">
              <h2 className="text-xl font-semibold text-white mb-4">{t.howIWork}</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {t.howIWorkItems.map((item, i) => (
                  <div
                    key={i}
                    className="group p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 hover:border-sky-500/30 transition-all"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-sky-500/20 text-sky-400 text-xs font-bold">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <h3 className="text-white font-medium text-sm">{item.title}</h3>
                    </div>
                    <p className="text-slate-400 text-sm leading-relaxed pl-10">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Stack */}
        <div className="mt-20">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">{t.stackTitle}</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {t.stackCategories.map((cat, i) => (
              <div
                key={i}
                className="p-5 bg-white/5 border border-white/10 rounded-2xl hover:border-sky-500/30 transition-all"
              >
                <h3 className="text-sky-400 font-semibold text-sm uppercase tracking-wide mb-3">
                  {cat.name}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {cat.items.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 text-xs text-slate-300 bg-slate-800/80 border border-slate-700 rounded-md hover:border-sky-500/40 hover:text-white transition-all"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
