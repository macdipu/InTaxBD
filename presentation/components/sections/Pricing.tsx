import { useLang } from '../../i18n/lang';
import React from 'react';
import { MessageCircle, BadgePercent, Check } from 'lucide-react';
import { Section, SectionHeading, Button } from '../ui/Primitives';
import { Odometer, Rule, PenMark } from '../ui/Motion';
import { ContentRepository } from '../../../data/repositories/contentRepository';

interface PricingProps {
  tierIndex: number;
  onTierChange: (index: number) => void;
}

const INCLUDED = [
  'Tax calculation by a qualified accountant',
  'Review by CA or Income Tax Practitioner',
  'You confirm every figure before filing',
  'Submission to the NBR',
  'Acknowledgement receipt',
  'Support after filing',
];

// No fee table on purpose. One starting price, then a quote by income range over WhatsApp.
const Pricing: React.FC<PricingProps> = ({ tierIndex, onTierChange }) => {
  const { lang } = useLang();
  const tiers = ContentRepository.getPricing();
  const contact = ContentRepository.getContact();
  const year = ContentRepository.getTaxYear();
  const start = ContentRepository.getStartingPrice();
  const tier = tiers[tierIndex];

  const specialMessage = `Hello InTaxBD, I'm a new client and would like to ask about special pricing for my ${year.assessmentYear} return. My total income/assets is ${tier.label}. Reference (if any): `;
  const message = `Hello InTaxBD, my total income/assets is ${tier.label}. Please share your fee for my ${year.assessmentYear} return.`;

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
            <Rule className="mt-4 text-rule" />

            <p className="mt-4 text-sm font-semibold">What is included</p>
            <ul className="mt-2 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
              {INCLUDED.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[15px]">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-leaf-deep" aria-hidden="true" strokeWidth={3} />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5">
            <p className="text-sm font-semibold">Your total income or assets</p>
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

          <div className="mt-5 flex flex-col gap-4 rounded-xl bg-night p-5 text-white on-dark sm:flex-row sm:items-center sm:justify-between sm:p-6">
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
