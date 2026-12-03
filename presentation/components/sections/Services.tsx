import { useLang } from '../../i18n/lang';
import React from 'react';
import { Section, SectionHeading, Button } from '../ui/Primitives';
import { Rule, Tick } from '../ui/Motion';
import { MessageCircle } from 'lucide-react';
import { ContentRepository } from '../../../data/repositories/contentRepository';
import { scrollToId } from '../layout/Navbar';

const Services: React.FC<{ onTierChange: (i: number) => void }> = ({ onTierChange }) => {
  const { lang, tx } = useLang();
  const services = ContentRepository.getServices();
  const additional = ContentRepository.getAdditionalServices();

  const contact = ContentRepository.getContact();
  const quoteHref = (title: string) =>
    `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(`Hello InTaxBD, I would like a quote for: ${title}.`)}`;

  return (
    <Section id="services" className="border-t border-rule bg-surface">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              title="Who we file for"
              intro="Pick the line that matches you. We quote your fee by your income and the work involved."
            />
            <div data-reveal className="relative mt-6 max-w-md pl-4">
              <span className="rv-bar absolute inset-y-0 left-0 w-[3px] rounded bg-leaf" aria-hidden="true" />
              <p className="rv-fade text-lg font-bold leading-snug text-ink" style={{ '--d': '200ms' } as React.CSSProperties}>
                Your return is handled by CA professionals, Income Tax Practitioners (ITP), income tax lawyers and qualified accountants, working as one team.
              </p>
            </div>
            <p className="mt-6 max-w-md text-[15px] text-muted">
              {lang === 'bn'
                ? `আমরা ${additional.map(tx).join(' ও ')} এর কাজও করি।`
                : `We also handle ${additional.slice(0, -1).join(', ')} and ${additional[additional.length - 1]}.`}
            </p>
            <Button
              variant="primary"
              href="#contact"
              onClick={(e) => { e.preventDefault(); scrollToId('contact'); }}
              className="mt-7 hidden lg:inline-flex"
            >
              Get a free consultation
            </Button>
          </div>
        </div>

        <div className="lg:col-span-8">
          {services.map((service) => {
            // Short lists become one wide card in two columns; long lists come pre-grouped.
            const single = !service.groups;
            const groups = service.groups ?? [{ label: '', items: service.description }];
            return (
              <div key={service.id} data-reveal className="nudge-row">
                <Rule className="text-ink" />
                <div className="py-7 md:py-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                    <h3 className="nudge font-display text-2xl font-semibold leading-tight tracking-tight">
                      {service.title}
                    </h3>
                    <a
                      href={quoteHref(service.title)}
                      target="_blank"
                      rel="noopener"
                      className="inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-brand underline decoration-brand/30 underline-offset-4 transition-colors hover:decoration-brand"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" /> Get a quote
                    </a>
                  </div>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    {groups.map((group, gi) => (
                      <div
                        key={group.label || service.id}
                        className={`rv-fade rounded-xl border border-rule bg-paper p-3 transition-colors hover:border-leaf/50 ${single ? 'sm:col-span-2' : ''}`}
                        style={{ '--d': `${250 + gi * 90}ms` } as React.CSSProperties}
                      >
                        {group.label && (
                          <h4 className="flex items-center gap-2 px-2 pb-1 pt-2 text-[13px] font-bold uppercase tracking-wider text-leaf-deep">
                            <span className="h-1.5 w-1.5 rounded-full bg-leaf" aria-hidden="true" />
                            {group.label}
                          </h4>
                        )}
                        <ul className={`grid gap-0.5 ${single ? 'sm:grid-cols-2 sm:gap-x-4' : ''}`}>
                          {group.items.map((item) => (
                            <li
                              key={item}
                              className="group/item flex items-start gap-2.5 rounded-lg px-2 py-2 text-[15px] leading-snug text-ink transition-colors duration-200 hover:bg-leaf/10 hover:text-leaf-deep"
                            >
                              <Tick className="mt-0.5 h-3.5 w-3.5 shrink-0 text-leaf-deep transition-transform duration-200 group-hover/item:scale-125" delay={350 + gi * 90} strokeWidth={3} />
                              <span className="transition-transform duration-200 group-hover/item:translate-x-0.5">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
          <Button
            variant="primary"
            fullWidth
            href="#contact"
            onClick={(e) => { e.preventDefault(); scrollToId('contact'); }}
            className="mt-2 lg:hidden"
          >
            Get a free consultation
          </Button>
        </div>
      </div>
    </Section>
  );
};

export default Services;
