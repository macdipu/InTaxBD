import React, { useEffect, useState } from 'react';
import Home from '../presentation/pages/Home';
import Calculator from '../presentation/pages/Calculator';
import ChatSheet from '../presentation/components/widgets/ChatSheet';
import CursorFx from '../presentation/components/widgets/CursorFx';
import Seo from '../presentation/components/widgets/Seo';
import { LangProvider } from '../presentation/i18n/lang';
import { isCalcPath } from '../presentation/router';

// Old links used "#/calculator". Send them to the real path.
if (window.location.hash.startsWith('#/calculator')) window.history.replaceState({}, '', '/calculator');

const App: React.FC = () => {
  const [calc, setCalc] = useState(isCalcPath);

  useEffect(() => {
    const onNav = () => {
      const next = isCalcPath();
      setCalc((prev) => {
        if (prev !== next) {
          window.scrollTo(0, 0);
          // Landing page link like /#pricing: scroll to it once the page has rendered.
          const id = window.location.hash.slice(1);
          if (!next && id) window.setTimeout(() => document.getElementById(id)?.scrollIntoView(), 700);
        }
        return next;
      });
    };
    window.addEventListener('popstate', onNav);
    window.addEventListener('intaxbd:nav', onNav);
    return () => {
      window.removeEventListener('popstate', onNav);
      window.removeEventListener('intaxbd:nav', onNav);
    };
  }, []);

  return (
    <div className="min-h-screen bg-paper font-sans text-ink selection:bg-leaf selection:text-ink">
      <LangProvider>
        <Seo calc={calc} />
        {calc ? <Calculator /> : <Home />}
        <ChatSheet />
        <CursorFx />
      </LangProvider>
    </div>
  );
};

export default App;
