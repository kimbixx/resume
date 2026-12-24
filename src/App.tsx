import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import About from '@/components/About';
import Experience from '@/components/Experience';
import Achievements from '@/components/Achievements';
import Contacts from '@/components/Contacts';
import Footer from '@/components/Footer';
import AdminPanel from '@/components/AdminPanel';
import { Lang } from '@/data/content';
import { recordVisit } from '@/lib/trackVisit';

function App() {
  const [lang, setLang] = useState<Lang>('ru');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const checkHash = () => setIsAdmin(window.location.hash === '#admin');
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  useEffect(() => {
    if (!isAdmin) void recordVisit(lang);
  }, [lang, isAdmin]);

  const toggleLang = () => setLang((prev) => (prev === 'ru' ? 'en' : 'ru'));

  if (isAdmin) return <AdminPanel />;

  return (
    <div className="min-h-screen bg-slate-950 text-white antialiased selection:bg-sky-500/30">
      <Header lang={lang} onLangToggle={toggleLang} />
      <main>
        <About lang={lang} />
        <Experience lang={lang} />
        <Achievements lang={lang} />
        <Contacts lang={lang} />
      </main>
      <Footer lang={lang} />
    </div>
  );
}

export default App;
