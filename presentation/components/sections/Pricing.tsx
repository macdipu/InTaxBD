import { useLang } from '../../i18n/lang';
import React, { useState } from 'react';
import { MessageCircle, BadgePercent, Check, Minus } from 'lucide-react';
import { Section, SectionHeading, Button } from '../ui/Primitives';
import { Odometer, PenMark } from '../ui/Motion';
import { ContentRepository } from '../../../data/repositories/contentRepository';

interface PricingProps {
  tierIndex: number;
  onTierChange: (index: number) => void;
}

// No fee table on purpose. One public starting price, then one comparison table: tick marks show what
// each level adds, and the visitor picks a column to ask for a quote on WhatsApp.
const Pricing: React.FC<PricingProps> = ({ tierIndex, onTierChange }) => {
  const { lang } = useLang();
  const tiers = ContentRepository.getPricing();
  const types = ContentRepository.getPackageTypes();
  const levels = ContentRepository.getPackageLevels();
  const features = ContentRepository.getPackageFeatures();
  const contact = ContentRepository.getContact();
  const year = ContentRepository.getTaxYear();
  const start = ContentRepository.getStartingPrice();
  const tier = tiers[tierIndex];

  const [typeIdx, setTypeIdx] = useState(0);
  const [levelIdx, setLevelIdx] = useState(0);
  const type = types[typeIdx];
  const level = levels[levelIdx];

  const specialMessage = `Hello InTaxBD, I'm a new client and would like to ask about special pricing for my ${year.assessmentYear} return. My total income/assets is ${tier.label}. Reference (if any): `;

  // Cell background that runs down the chosen column.
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (label: string) => setPicked((p) => (p.includes(label) ? p.filter((x) => x !== label) : [...p, label]));
  const isCustom = level.id === 'custom';

  // One table cell. In the Custom column the visitor ticks what they want; elsewhere it shows what the level includes.
  const cell = (i: number, label: string, included: boolean) => {
    if (levels[i].id === 'custom') {
      const on = picked.includes(label);
      return (
        <button
          type="button"
          role="checkbox"
          aria-checked={on}
          aria-label={label}
          onClick={() => { setLevelIdx(i); toggle(label); }}
          className={`mx-auto grid h-8 w-8 place-items-center rounded-md border-2 transition-colors ${on ? 'border-leaf-deep bg-leaf-deep text-white' : 'border-ink/30 bg-surface hover:border-ink'}`}
        >
          {on && <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />}
        </button>
      );
    }
    return included ? (
      <Check className="mx-auto h-5 w-5 text-leaf-deep" strokeWidth={3} aria-label="Included" />
    ) : (
      <Minus className="mx-auto h-4 w-4 text-ink/25" aria-label="Not included" />
    );
  };

  const col = (i: number) => (i === levelIdx ? 'bg-leaf/10' : '');

  const message = `Hello InTaxBD, I am a ${type.label.toLowerCase()} and I am interested in the ${level.label} package. My total income/assets is ${tier.label}.${isCustom ? (picked.length ? ` I need: ${picked.join(', ')}.` : ' I will tell you which services I need.') : ''} Please share your fee for my ${year.assessmentYear} return.`;

  return (
    <Section id="pricing">
      {/* Header: the promise and the one public price */}
      <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <SectionHeading
            title="A fee made for your case"
            intro={
              <>
                <PenMark delay={500}>No hidden costs.</PenMark> Your fee depends on your income and the work involved.
                Tell us your range and we confirm a fixed fee before we start.
              </>
            }
          />
        </div>
        <div data-reveal className="lg:col-span-5 lg:justify-self-end">
          <p className="text-sm text-muted">Starting from</p>
          <p className="mt-1 font-display text-6xl font-semibold leading-none tracking-tight text-brand">
            <Odometer value={start.amount} />
          </p>
          <p className="mt-2 text-[14px] text-muted"><span>{`For ${start.audience}.`}</span> <span>Excluding VAT.</span></p>
        </div>
      </div>

      {/* 1. Client type */}
      <div data-reveal className="mt-12">
        <div role="group" aria-label="Client type" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {types.map((t, i) => (
            <button
              key={t.id}
              type="button"
              onClick={() => { setTypeIdx(i); setPicked([]); }}
              aria-pressed={i === typeIdx}
              className={`min-h-[44px] shrink-0 rounded-full border px-5 text-[15px] font-semibold transition-colors ${
                i === typeIdx ? 'border-ink bg-ink text-white' : 'border-rule bg-surface text-ink hover:border-ink'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-[15px] text-muted" aria-live="polite">{type.blurb}</p>
      </div>

      {/* 2. One comparison table: tap a column header to choose a level */}
      <div data-reveal className="mt-6 overflow-hidden rounded-2xl border border-ink bg-surface shadow-[5px_5px_0_0_#0E1B33]">
        <table className="w-full table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[28%] sm:w-[34%]" />
            {levels.map((l) => <col key={l.id} />)}
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className="p-2.5 align-bottom sm:p-5">
                <span className="text-[12px] font-semibold uppercase tracking-wide text-muted">What is included</span>
              </th>
              {levels.map((l, i) => {
                const on = i === levelIdx;
                const price = type.from?.[l.id];
                return (
                  <th key={l.id} scope="col" className={`p-1 align-bottom sm:p-3 ${col(i)}`}>
                    <button
                      type="button"
                      onClick={() => setLevelIdx(i)}
                      aria-pressed={on}
                      className={`flex min-h-[80px] w-full flex-col items-center justify-center rounded-lg px-0.5 py-2 text-center transition-colors sm:min-h-[104px] sm:rounded-xl sm:px-1 ${
                        on ? 'bg-ink text-white' : 'bg-paper text-ink hover:bg-ink/10'
                      }`}
                    >
                      <span className="font-display text-[14px] font-semibold leading-tight tracking-tight min-[400px]:text-[15px] sm:text-xl">{l.label}</span>
                      <span className={`mt-0.5 hidden text-[12px] font-normal leading-tight sm:block ${on ? 'text-white/70' : 'text-muted'}`}>{l.tagline}</span>
                      <span className={`mt-1.5 text-[12px] font-semibold leading-tight sm:text-[14px] ${on ? 'text-leaf' : price ? 'text-brand' : 'text-muted'}`}>
                        {price ? <span>{`From ${price}`}</span> : <span>Quoted</span>}
                      </span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {type.leadExtra && (
              <tr className="border-t border-rule">
                <th scope="row" className="p-2.5 text-[13px] font-semibold leading-snug sm:px-5 sm:py-3.5 sm:text-[15px]">{type.leadExtra}</th>
                {levels.map((l, i) => (
                  <td key={l.id} className={`px-1 py-3 text-center ${col(i)}`}>
                    {cell(i, type.leadExtra!, true)}
                  </td>
                ))}
              </tr>
            )}
            {features.filter((f) => !f.hideFor?.includes(type.id)).map((f) => (
              <tr key={f.label} className="border-t border-rule">
                <th scope="row" className="p-2.5 text-[13px] font-medium leading-snug sm:px-5 sm:py-3.5 sm:text-[15px]">{f.label}</th>
                {levels.map((l, i) => (
                  <td key={l.id} className={`px-1 py-3 text-center ${col(i)}`}>
                    {cell(i, f.label, i >= f.level)}
                  </td>
                ))}
              </tr>
            ))}
            {type.extras.length > 0 && (
              <tr className="border-t border-ink/30 bg-paper">
                <th scope="colgroup" colSpan={levels.length + 1} className="px-3 py-2.5 text-[12px] font-semibold uppercase tracking-wide text-muted sm:px-5">
                  Plus for your type
                </th>
              </tr>
            )}
            {type.extras.map((x) => (
              <tr key={x} className="border-t border-rule">
                <th scope="row" className="p-2.5 text-[13px] font-medium leading-snug sm:px-5 sm:py-3.5 sm:text-[15px]">{x}</th>
                {levels.map((l, i) => (
                  <td key={l.id} className={`px-1 py-3 text-center ${col(i)}`}>
                    {cell(i, x, i >= (type.extraFrom?.[x] ?? 0))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 3. Quote bar */}
      <div data-reveal className="on-dark mt-6 rounded-2xl bg-night p-5 text-white sm:p-7">
        <div className="grid gap-5 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5" aria-live="polite">
            <p className="text-sm text-white/60">We reply with your fee on WhatsApp</p>
            <p className="mt-1 font-display text-2xl font-semibold leading-tight tracking-tight text-leaf">
              <span>{type.label}</span> · <span>{level.label}</span>
            </p>
          </div>
          <div className="lg:col-span-4">
            <label htmlFor="income-range" className="block text-sm font-medium text-white/70">Total income or assets</label>
            <select
              id="income-range"
              value={tierIndex}
              onChange={(e) => onTierChange(Number(e.target.value))}
              className="mt-1.5 block min-h-[48px] w-full rounded-md border border-white/25 bg-white/10 px-3 text-[16px] text-white outline-none focus:border-white/60"
            >
              {tiers.map((t, i) => (
                <option key={t.id} value={i} className="text-ink">{t.label}</option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-3">
            <Button variant="accent" fullWidth href={`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`}>
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              Get my quote
            </Button>
          </div>
        </div>
      </div>

      {/* Referral */}
      <div data-reveal className="mt-4 flex flex-col gap-4 rounded-xl border border-leaf/60 bg-leaf/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex gap-3.5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-leaf text-ink">
            <BadgePercent className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-lg font-semibold leading-snug tracking-tight text-ink">First time with us, or referred by someone?</p>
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
        <Button variant="outline" href={`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(specialMessage)}`} className="sm:shrink-0">
          Ask about special pricing
        </Button>
      </div>

      <p className="mt-5 text-sm leading-relaxed text-muted">
        Fees exclude VAT and government taxes. For business and company work, call or message us for a quote.
      </p>
    </Section>
  );
};

export default Pricing;
