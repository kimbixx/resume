import { useState, useEffect } from 'react';
import { Send, Menu, X, Download, Loader2 } from 'lucide-react';
import { content, Lang } from '@/data/content';
import { generateResumePdf } from '@/utils/resumePdf';

interface Props {
  lang: Lang;
  onLangToggle: () => void;
}

export default function Header({ lang, onLangToggle }: Props) {
  const t = content[lang];
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const handleDownload = async () => {
    if (pdfLoading) return;
    setPdfLoading(true);
    try {
      await generateResumePdf(lang);
    } finally {
      setPdfLoading(false);
    }
  };

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const scrollTo = (id: string) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const navItems = [
    { label: t.nav.about, id: 'about' },
    { label: t.nav.experience, id: 'experience' },
    { label: t.nav.achievements, id: 'achievements' },
    { label: t.nav.contacts, id: 'contacts' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-slate-950/95 backdrop-blur-md shadow-lg shadow-black/20' : 'bg-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <button
          onClick={() => scrollTo('about')}
          className="text-white font-semibold text-lg tracking-tight hover:text-sky-400 transition-colors"
        >
          KA
        </button>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => scrollTo(item.id)}
              className="px-4 py-2 text-sm text-slate-300 hover:text-white transition-colors rounded-lg hover:bg-white/5"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={onLangToggle}
            className="px-3 py-1.5 text-sm font-medium text-slate-300 hover:text-white border border-slate-700 hover:border-slate-500 rounded-lg transition-all"
          >
            {t.langSwitch}
          </button>
          <button
            onClick={() => void handleDownload()}
            disabled={pdfLoading}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-200 hover:text-white border border-slate-600 hover:border-sky-500 rounded-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {pdfLoading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
            {t.downloadPdf}
          </button>
          <a
            href={t.tgLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-sky-500 hover:bg-sky-400 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Send size={14} />
            {t.telegram}
          </a>
        </div>

        {/* Mobile */}
        <div className="flex md:hidden items-center gap-3">
          <button
            onClick={onLangToggle}
            className="px-3 py-1.5 text-sm font-medium text-slate-300 hover:text-white border border-slate-700 rounded-lg transition-all"
          >
            {t.langSwitch}
          </button>
          <button
            onClick={() => void generateResumePdf(lang)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-200 hover:text-white border border-slate-600 rounded-lg transition-all"
          >
            <Download size={14} />
            <span className="hidden sm:inline">{t.downloadPdf}</span>
          </button>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="text-slate-300 hover:text-white transition-colors"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-slate-950/98 backdrop-blur-md border-t border-slate-800 px-6 py-4 flex flex-col gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => scrollTo(item.id)}
              className="text-left px-4 py-3 text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => { void handleDownload(); setMenuOpen(false); }}
            disabled={pdfLoading}
            className="flex items-center gap-2 mt-2 px-4 py-3 text-slate-200 hover:text-white border border-slate-700 font-medium rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {pdfLoading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            {t.downloadPdf}
          </button>
          <a
            href={t.tgLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 mt-2 px-4 py-3 bg-sky-500 hover:bg-sky-400 text-white font-medium rounded-lg transition-colors"
          >
            <Send size={14} />
            {t.telegram}
          </a>
        </div>
      )}
    </header>
  );
}
