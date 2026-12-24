import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import About from '@/components/About';
import Experience from '@/components/Experience';
import Achievements from '@/components/Achievements';
import Contacts from '@/components/Contacts';
import Footer from '@/components/Footer';
import { Lang } from '@/data/content';

function App() {
  const [lang, setLang] = useState<Lang>('ru');

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleLang = () => setLang((prev) => (prev === 'ru' ? 'en' : 'ru'));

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
