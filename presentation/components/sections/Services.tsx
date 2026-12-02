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
          {services.map((service) => (
            <div key={service.id} data-reveal className="nudge-row">
              <Rule className="text-ink" />
              <div className="grid gap-4 py-7 md:grid-cols-12 md:gap-8 md:py-8">
                <div className="md:col-span-5">
                  <h3 className="nudge font-display text-2xl font-semibold leading-tight tracking-tight">
                    {service.title}
                  </h3>
                  <a
                    href={quoteHref(service.title)}
                    target="_blank"
                    rel="noopener"
                    className="mt-3 hidden min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-brand underline decoration-brand/30 underline-offset-4 transition-colors hover:decoration-brand md:inline-flex"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" /> Get a quote
                  </a>
                </div>
                <ul className="space-y-2.5 md:col-span-7 md:space-y-3">
                  {service.description.map((item, i) => (
                    <li key={item} className="flex items-start gap-3 text-[17px] text-ink">
                      <Tick className="mt-1 h-4 w-4 shrink-0 text-leaf-deep" delay={350 + i * 70} strokeWidth={3} />
                      <span className="rv-fade" style={{ '--d': `${300 + i * 70}ms` } as React.CSSProperties}>
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
                <a
                  href={quoteHref(service.title)}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex min-h-[44px] items-center gap-1.5 justify-self-start text-[15px] font-semibold text-brand underline decoration-brand/30 underline-offset-4 md:hidden"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" /> Get a quote
                </a>
              </div>
            </div>
          ))}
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
