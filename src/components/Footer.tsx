import { Send } from 'lucide-react';
import { content, Lang } from '@/data/content';

interface Props {
  lang: Lang;
}

export default function Footer({ lang }: Props) {
  const t = content[lang];
  const year = new Date().getFullYear();

  return (
    <footer className="bg-slate-950 border-t border-slate-800 py-8">
      <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-sm text-slate-500">
          © {year} {t.hero.name}
        </p>
        <div className="flex items-center gap-4">
          <span className="text-xs text-slate-600">{lang === 'ru' ? 'Сделано с вниманием к деталям' : 'Crafted with attention to detail'}</span>
          <a
            href={t.tgLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-slate-400 hover:text-sky-400 transition-colors text-sm"
          >
            <Send size={14} />
            {t.tgHandle}
          </a>
          <a
            href="#admin"
            aria-label="Admin"
            className="w-2 h-2 rounded-full bg-slate-800 hover:bg-sky-500 transition-colors"
          />
        </div>
      </div>
    </footer>
  );
}
