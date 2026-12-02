import { useLang } from '../../i18n/lang';
import React, { useState } from 'react';
import { MessageCircle, BadgePercent, Check } from 'lucide-react';
import { Section, SectionHeading, Button } from '../ui/Primitives';
import { Odometer, PenMark } from '../ui/Motion';
import { ContentRepository } from '../../../data/repositories/contentRepository';

interface PricingProps {
  tierIndex: number;
  onTierChange: (index: number) => void;
}

// No fee table on purpose. One starting price, then pick a client type and a level to see what is
// included, and ask for a quote on WhatsApp with the income range.
const Pricing: React.FC<PricingProps> = ({ tierIndex, onTierChange }) => {
  const { lang } = useLang();
  const tiers = ContentRepository.getPricing();
  const types = ContentRepository.getPackageTypes();
  const levels = ContentRepository.getPackageLevels();
  const contact = ContentRepository.getContact();
  const year = ContentRepository.getTaxYear();
  const start = ContentRepository.getStartingPrice();
  const tier = tiers[tierIndex];

  const [typeIdx, setTypeIdx] = useState(0);
  const [levelIdx, setLevelIdx] = useState(1);
  const type = types[typeIdx];
  const level = levels[levelIdx];
  const shownPrice = type.from?.[level.id];

  const specialMessage = `Hello InTaxBD, I'm a new client and would like to ask about special pricing for my ${year.assessmentYear} return. My total income/assets is ${tier.label}. Reference (if any): `;
  const message = `Hello InTaxBD, I am a ${type.label.toLowerCase()} and I am interested in the ${level.label} package. My total income/assets is ${tier.label}. Please share your fee for my ${year.assessmentYear} return.`;

  return (
    <Section id="pricing">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <SectionHeading
            title="A fee made for your case"
            intro={
              <>
                <PenMark delay={500}>No hidden costs.</PenMark> Your fee depends on your income and the work involved.
                Tell us your range and we confirm a fixed fee before we start.
              </>
            }
          />
          <div data-reveal className="relative mt-6 hidden max-w-md pl-4 lg:block">
            <span className="rv-bar absolute inset-y-0 left-0 w-[3px] rounded bg-leaf" aria-hidden="true" />
            <p className="text-[15px] leading-relaxed text-muted">
              Fees exclude VAT and government taxes. For business and company work, call or message us for a quote.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7" data-reveal>
          <div className="rounded-xl border border-ink bg-surface p-5 shadow-[5px_5px_0_0_#0E1B33] sm:p-6">
            <p className="text-sm text-muted">Starting from</p>
            <p className="mt-1 font-display text-5xl font-semibold leading-none tracking-tight text-brand sm:text-6xl">
              <Odometer value={start.amount} />
            </p>
            <p className="mt-2 text-[15px] text-muted"><span>{`For ${start.audience}.`}</span> <span>Excluding VAT.</span></p>
          </div>

          {/* 1. Who are you */}
          <div className="mt-6">
            <p className="text-sm font-semibold">1. Who is the return for?</p>
            <div role="group" aria-label="Client type" className="mt-2 grid grid-cols-2 gap-2">
              {types.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTypeIdx(i)}
                  aria-pressed={i === typeIdx}
                  className={`min-h-[56px] rounded-lg border-2 px-3 py-2 text-left text-[15px] font-semibold transition-colors ${
                    i === typeIdx ? 'border-leaf-deep bg-leaf/15' : 'border-rule bg-surface hover:border-ink/40'
                  }`}
                >
                  {t.label}
                  <span className="block text-[12px] font-normal text-muted">{t.blurb}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. How much help */}
          <div className="mt-6">
            <p className="text-sm font-semibold">2. How much help do you want?</p>
            <div role="group" aria-label="Package level" className="mt-2 grid grid-cols-3 gap-2">
              {levels.map((l, i) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLevelIdx(i)}
                  aria-pressed={i === levelIdx}
                  className={`min-h-[64px] rounded-lg border-2 px-2 py-2 text-center text-[15px] font-semibold transition-colors ${
                    i === levelIdx ? 'border-ink bg-ink text-white' : 'border-rule bg-surface hover:border-ink/40'
                  }`}
                >
                  {l.label}
                  <span className={`block text-[11px] font-normal leading-tight ${i === levelIdx ? 'text-white/70' : 'text-muted'}`}>{l.tagline}</span>
                </button>
              ))}
            </div>
          </div>

          {/* What you get */}
          <div className="mt-4 rounded-xl border border-rule bg-surface p-5" aria-live="polite">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-display text-xl font-semibold tracking-tight">{`${type.label}: ${level.label}`}</p>
              <p className="text-[15px] font-semibold text-brand">
                {shownPrice ? <span>{`From ${shownPrice}`}</span> : <span>Quoted on WhatsApp</span>}
              </p>
            </div>
            <ul className="mt-3 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
              {[...level.includes, ...type.extras].map((item) => (
                <li key={item} className="flex items-start gap-2 text-[15px]">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-leaf-deep" aria-hidden="true" strokeWidth={3} />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* 3. Income range, for the quote */}
          <div className="mt-6">
            <p className="text-sm font-semibold">3. Your total income or assets</p>
            <div role="group" aria-label="Total income or assets" className="mt-2 flex flex-wrap gap-2">
              {tiers.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onTierChange(i)}
                  aria-pressed={i === tierIndex}
                  className={`min-h-[44px] rounded-full border px-4 text-[14px] font-semibold transition-colors ${
                    i === tierIndex ? 'border-ink bg-ink text-white' : 'border-rule text-ink hover:border-ink'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="on-dark mt-5 flex flex-col gap-4 rounded-xl bg-night p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div aria-live="polite">
              <p className="text-sm text-white/60">{`Your range: ${tier.label}`}</p>
              <p className="mt-1 font-display text-2xl font-semibold leading-tight tracking-tight text-leaf">
                We reply with your fee on WhatsApp
              </p>
            </div>
            <Button variant="accent" href={`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`} className="sm:shrink-0">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              Get my quote
            </Button>
          </div>

          <div data-reveal className="mt-4 flex flex-col gap-4 rounded-xl border border-leaf/60 bg-leaf/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex gap-3.5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-leaf text-ink">
                <BadgePercent className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-lg font-semibold leading-snug tracking-tight text-ink">
                  First time with us, or referred by someone?
                </p>
                <p className="mt-1 text-[15px] leading-relaxed text-muted">
                  {lang === 'bn' ? (
                    <>
                      <PenMark delay={400}>বিশেষ দামের</PenMark> জন্য নির্দ্বিধায় যোগাযোগ করুন।
                    </>
                  ) : (
                    <>
                      Feel free to contact us for <PenMark delay={400}>special pricing</PenMark>.
                    </>
                  )}
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              href={`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(specialMessage)}`}
              className="sm:shrink-0"
            >
              Ask about special pricing
            </Button>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-muted lg:hidden">
            Fees exclude VAT and government taxes. For business and company work, call or message us for a quote.
          </p>
        </div>
      </div>
    </Section>
  );
};

export default Pricing;
