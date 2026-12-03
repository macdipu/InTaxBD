import React from 'react';
import { MessageCircle, Calculator, Info } from 'lucide-react';
import { Button } from '../components/ui/Primitives';
import Navbar from '../components/layout/Navbar';
import TabBar from '../components/layout/TabBar';
import ChatBubble from '../components/widgets/ChatBubble';
import { ContentRepository } from '../../data/repositories/contentRepository';
import { linkClick, withLang } from '../router';
import { useLang } from '../i18n/lang';
import { useRevealObserver } from '../motion/hooks';

// Plain-language guides on one page, each with its own anchor. Content lives in data/content/guides.ts.
const GuidesPage: React.FC<{ guideId?: string }> = ({ guideId = '' }) => {
  const { lang } = useLang();
  const contact = ContentRepository.getContact();
  const allGuides = ContentRepository.getGuides();
  const guides = guideId ? allGuides.filter((g) => g.id === guideId) : allGuides;
  useRevealObserver();

  const waFor = (title: string) =>
    `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(`Hello InTaxBD, I read your guide "${title}" and I have a question.`)}`;

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main className="px-5 pb-24 pt-28 sm:px-8 md:px-10 md:pt-40">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold text-leaf-deep">Guides</p>
          {React.createElement(
            guideId ? 'p' : 'h1',
            { className: 'mt-3 max-w-3xl font-display text-[36px] font-semibold leading-[1.04] tracking-tight sm:text-5xl md:text-6xl' },
            'Income tax in Bangladesh, in plain words.',
          )}
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-muted md:text-lg">
            Short guides for people who file for the first time, or who are not sure where they stand. Written for assessment year 2026-27.
          </p>

          <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-14">
            <nav aria-label="Guides" className="lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <p className="text-sm font-semibold text-muted">In this page</p>
                <ol className="mt-3 divide-y divide-rule border-y border-rule">
                  {allGuides.map((g, i) => (
                    <li key={g.id}>
                      <a
                        href={withLang(`/guides/${g.id}`, lang)}
                        onClick={linkClick(`/guides/${g.id}`)}
                        className="flex min-h-[56px] items-center gap-3 py-2 text-[16px] font-semibold hover:text-brand"
                      >
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-leaf text-[13px] text-ink">{i + 1}</span>
                        {g.title}
                      </a>
                    </li>
                  ))}
                </ol>
                <div className="mt-6 hidden lg:block">
                  <Button variant="accent" href={withLang('/calculator', lang)} onClick={linkClick('/calculator')}>
                    <Calculator className="h-4 w-4" aria-hidden="true" /> Try the free calculator
                  </Button>
                </div>
              </div>
            </nav>

            <div className="space-y-14 lg:col-span-8">
              {guides.map((g) => (
                <article key={g.id} id={g.id} data-reveal className="scroll-mt-28">
                  {guideId ? <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl">{g.title}</h1> : <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl">{g.title}</h2>}
                  <p className="mt-2 text-[17px] text-muted">{g.summary}</p>
                  <div className="mt-5 space-y-4 text-[17px] leading-relaxed text-ink/90">
                    {g.blocks.map((b, i) => {
                      if ('p' in b) return <p key={i}>{b.p}</p>;
                      if ('ul' in b)
                        return (
                          <ul key={i} className="space-y-2">
                            {b.ul.map((item) => (
                              <li key={item} className="flex gap-3">
                                <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-leaf-deep" aria-hidden="true" />
                                {item}
                              </li>
                            ))}
                          </ul>
                        );
                      return (
                        <p key={i} className="flex items-start gap-2.5 rounded-lg bg-leaf/10 p-3.5 text-[15px] leading-snug">
                          <Info className="mt-0.5 h-4 w-4 shrink-0 text-leaf-deep" aria-hidden="true" />
                          {b.note}
                        </p>
                      );
                    })}
                  </div>
                  <div className="mt-5">
                    <Button variant="outline" href={waFor(g.title)}>
                      <MessageCircle className="h-4 w-4" aria-hidden="true" /> Ask us about this
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </main>

      <TabBar active="" waText="Hello InTaxBD, I read your tax guides and I have a question." />
      <ChatBubble hide={false} title="A question about a guide?" body="Message us. A real person replies." waText="Hello InTaxBD, I read your tax guides and I have a question." />
    </div>
  );
};

export default GuidesPage;
