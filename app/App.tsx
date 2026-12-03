import React, { useEffect, useState } from 'react';
import Home from '../presentation/pages/Home';
import Calculator from '../presentation/pages/Calculator';
import ChatSheet from '../presentation/components/widgets/ChatSheet';
import CursorFx from '../presentation/components/widgets/CursorFx';
import Seo from '../presentation/components/widgets/Seo';
import { LangProvider } from '../presentation/i18n/lang';
import Notice from '../presentation/pages/NoticePage';
import Corporate from '../presentation/pages/CorporatePage';
import Guides from '../presentation/pages/GuidesPage';
import TdsVds from '../presentation/pages/TdsVdsPage';
import { currentPage, currentGuideId } from '../presentation/router';

// Old links used "#/calculator". Send them to the real path.
if (window.location.hash.startsWith('#/calculator')) window.history.replaceState({}, '', '/calculator');

const App: React.FC = () => {
  const [page, setPage] = useState(currentPage);
  const [guideId, setGuideId] = useState(currentGuideId);

  useEffect(() => {
    const onNav = () => {
      const next = currentPage();
      const nextGuide = currentGuideId();
      setGuideId((prev) => {
        if (prev !== nextGuide) window.scrollTo(0, 0);
        return nextGuide;
      });
      setPage((prev) => {
        if (prev !== next) {
          window.scrollTo(0, 0);
          // Landing page link like /#pricing: scroll to it once the page has rendered.
          const id = window.location.hash.slice(1);
          if (next === 'home' && id) window.setTimeout(() => document.getElementById(id)?.scrollIntoView(), 700);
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
        <Seo page={page} guideId={guideId} />
        {page === 'calc' ? <Calculator /> : page === 'notice' ? <Notice /> : page === 'corporate' ? <Corporate /> : page === 'guides' || page === 'guide' ? <Guides guideId={page === 'guide' ? guideId : ''} /> : page === 'tdsvds' ? <TdsVds /> : <Home />}
        <ChatSheet />
        <CursorFx />
      </LangProvider>
    </div>
  );
};

export default App;
