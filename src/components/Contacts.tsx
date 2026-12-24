import { Send, Phone, Mail, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { content, Lang } from '@/data/content';

interface Props {
  lang: Lang;
}

export default function Contacts({ lang }: Props) {
  const t = content[lang];
  const [copied, setCopied] = useState<string | null>(null);

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const contacts = [
    {
      icon: Send,
      label: 'Telegram',
      value: t.tgHandle,
      href: t.tgLink,
      color: 'sky',
      copyable: false,
    },
    {
      icon: Phone,
      label: lang === 'ru' ? 'Телефон' : 'Phone',
      value: t.phone,
      href: `tel:${t.phone.replace(/[^+\d]/g, '')}`,
      color: 'emerald',
      copyable: true,
    },
    {
      icon: Mail,
      label: 'Email',
      value: t.email,
      href: `mailto:${t.email}`,
      color: 'amber',
      copyable: true,
    },
  ];

  const colorMap: Record<string, { bg: string; text: string; border: string; hover: string }> = {
    sky: { bg: 'bg-sky-500/15', text: 'text-sky-400', border: 'border-sky-500/30', hover: 'hover:border-sky-500/50' },
    emerald: { bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/30', hover: 'hover:border-emerald-500/50' },
    amber: { bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/30', hover: 'hover:border-amber-500/50' },
  };

  return (
    <section id="contacts" className="relative py-20 bg-slate-900 overflow-hidden">
      <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl" />

      <div className="relative max-w-6xl mx-auto px-6">
        <div className="mb-12 text-center">
          <p className="text-sky-400 font-medium text-sm uppercase tracking-wider mb-2">
            {lang === 'ru' ? 'На связи' : "Let's talk"}
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-3">
            {t.contactsTitle}
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">{t.contactsSubtitle}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-5 max-w-4xl mx-auto">
          {contacts.map((c, i) => {
            const Icon = c.icon;
            const colors = colorMap[c.color];
            return (
              <a
                key={i}
                href={c.href}
                target={c.icon === Send ? '_blank' : undefined}
                rel={c.icon === Send ? 'noopener noreferrer' : undefined}
                className={`group relative bg-slate-900/60 border ${colors.border} ${colors.hover} rounded-2xl p-6 transition-all hover:transform hover:-translate-y-1`}
              >
                <div className={`w-12 h-12 rounded-xl ${colors.bg} flex items-center justify-center mb-4`}>
                  <Icon size={22} className={colors.text} />
                </div>
                <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">{c.label}</p>
                <p className="text-white font-medium break-all">{c.value}</p>
                {c.copyable && (
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      copy(c.href.replace('tel:', '').replace('mailto:', ''), c.label);
                    }}
                    className="absolute top-5 right-5 text-slate-500 hover:text-white transition-colors"
                    aria-label="Copy"
                  >
                    {copied === c.label ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
                  </button>
                )}
              </a>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <a
            href={t.tgLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-sky-500 hover:bg-sky-400 text-white font-medium rounded-xl transition-colors"
          >
            <Send size={16} />
            {lang === 'ru' ? 'Написать в Telegram' : 'Message on Telegram'}
          </a>
        </div>
      </div>
    </section>
  );
}
