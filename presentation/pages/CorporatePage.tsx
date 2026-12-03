import React, { useState } from 'react';
import { MessageCircle, Phone, Plus, Check, Building2 } from 'lucide-react';
import { Button, Section } from '../components/ui/Primitives';
import Navbar from '../components/layout/Navbar';
import TabBar from '../components/layout/TabBar';
import ChatBubble from '../components/widgets/ChatBubble';
import NbrNews from '../components/widgets/NbrNews';
import { ContentRepository } from '../../data/repositories/contentRepository';
import { useRevealObserver } from '../motion/hooks';

const SERVICES: [string, string][] = [
  ['Company income tax return', 'Prepared from your accounts and filed with the NBR.'],
  ['VAT return and monthly VAT', 'Monthly VAT returns and day-to-day VAT compliance.'],
  ['TDS and VDS returns', 'Tax and VAT deducted at source, reported and filed on time.'],
  ['RJSC annual return and registration', 'Company registration and yearly filings with the Registrar of Joint Stock Companies and Firms.'],
  ['Financial statements and bookkeeping', 'Day-to-day books and year-end financial statements.'],
  ['Internal audit and SOP development', 'A review of your controls and clear written procedures.'],
  ['Tax planning and compliance review', 'Find gaps and save tax the legal way, before the year ends.'],
  ['Payroll management', 'Salary sheets, tax deducted from pay and payslips handled for you.'],
  ['Internal control outsourcing', 'We run and monitor your internal controls as an outside team.'],
  ['Interim review and internal audit', 'Periodic checks of your books and processes, with a written report.'],
  ['Business and asset valuation', 'A written valuation of your business or assets for filing, sale or funding.'],
  ['Tax due diligence and review', 'Check a company\'s tax position before a deal, or review your own.'],
  ['Tax certificate support', 'Help getting tax certificates and the documents behind them.'],
  ['Training for your team', 'Tax, VAT and regulatory compliance, explained to your staff.'],
];

const COMPANY_TYPES = ['Sole proprietorship', 'Partnership firm', 'Private limited company', 'Public limited company', 'NGO or other'];
const SIZES = ['1 to 10 people', '11 to 50 people', 'More than 50 people'];

const STEPS = [
  ['Tell us about the company', 'Pick your company type, size and the services you need below.'],
  ['We send a fixed quote', 'You get one clear fee for the work, not an open-ended estimate.'],
  ['You accept, we start', 'You pay nothing until you accept the quote.'],
];

// For companies and businesses. The quote builder turns a few taps into a ready WhatsApp message.
const CorporatePage: React.FC = () => {
  const contact = ContentRepository.getContact();
  const faq = ContentRepository.getCorporateFaq();
  useRevealObserver();

  const [type, setType] = useState('');
  const [size, setSize] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [name, setName] = useState('');
  const toggle = (s: string) => setPicked((p) => (p.includes(s) ? p.filter((x) => x !== s) : [...p, s]));

  const message = [
    'Hello InTaxBD, I would like a quote for my business.',
    name.trim() && `Company name: ${name.trim()}`,
    type && `Company type: ${type}`,
    size && `Team size: ${size}`,
    picked.length > 0 && `Services needed: ${picked.join(', ')}`,
  ]
    .filter(Boolean)
    .join('\n');
  const wa = `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
  const generic = `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent('Hello InTaxBD, I would like a quote for my business.')}`;

  const chip = (on: boolean) =>
    `min-h-[44px] rounded-lg border-2 px-3 text-[14px] font-semibold transition-colors sm:px-4 sm:text-[15px] ${on ? 'border-leaf bg-leaf text-ink' : 'border-white/25 bg-white/5 text-white hover:border-white/60'}`;

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main>
        <section className="px-5 pb-12 pt-28 sm:px-8 md:px-10 md:pb-20 md:pt-40">
          <div className="mx-auto max-w-4xl">
            <p className="flex items-center gap-2 text-sm font-semibold text-leaf-deep">
              <Building2 className="h-4 w-4" aria-hidden="true" /> Business and company tax
            </p>
            <h1 className="mt-3 font-display text-[36px] font-semibold leading-[1.04] tracking-tight sm:text-5xl md:text-6xl">
              Tax, VAT and RJSC for companies and businesses.
            </h1>
            <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-muted md:text-lg">
              One team of CA professionals, Income Tax Practitioners, income tax lawyers and qualified accountants for your returns, books and compliance. Tell us about the company and get a fixed quote. You pay nothing until you accept it.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a
                href="#quote"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-leaf px-5 py-3 text-[15px] font-semibold text-ink shadow-[0_4px_0_0_#4a7f12] transition-[transform,box-shadow] active:translate-y-[3px] active:shadow-[0_1px_0_0_#4a7f12]"
              >
                Get a business quote
              </a>
              <Button variant="outline" href={contact.phoneHref}>
                <Phone className="h-4 w-4" aria-hidden="true" /> Call
              </Button>
            </div>
          </div>
        </section>

        <Section className="border-t border-rule bg-surface">
          <h2 data-reveal className="font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl">What we handle for you</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {SERVICES.map(([title, body]) => (
              <li key={title} data-reveal className="relative rounded-xl border border-rule bg-paper p-5 pl-6">
                <span className="absolute inset-y-4 left-0 w-[3px] rounded bg-leaf" aria-hidden="true" />
                <h3 className="font-display text-xl font-semibold tracking-tight">{title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-muted">{body}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section className="border-t border-rule">
          <h2 data-reveal className="font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl">How a quote works</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map(([title, body], i) => (
              <li key={title} data-reveal className="rounded-xl border border-rule bg-surface p-5">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-leaf font-bold text-ink">{i + 1}</span>
                <h3 className="mt-3 font-display text-xl font-semibold tracking-tight">{title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{body}</p>
              </li>
            ))}
          </ol>
        </Section>

        {/* Quote builder */}
        <section id="quote" className="on-dark scroll-mt-20 bg-night px-5 py-16 text-white sm:px-8 md:px-10 md:py-24">
          <div className="mx-auto max-w-3xl">
            <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl">Get your business quote</h2>
            <p className="mt-3 text-[16px] leading-relaxed text-white/70">Tap your answers. We turn them into a WhatsApp message and reply with a fixed quote.</p>

            <p className="mt-8 text-sm font-semibold text-white/80">1. Company type</p>
            <div role="group" aria-label="Company type" className="mt-2 flex flex-wrap gap-2">
              {COMPANY_TYPES.map((t) => (
                <button key={t} type="button" onClick={() => setType(t)} aria-pressed={type === t} className={chip(type === t)}>{t}</button>
              ))}
            </div>

            <p className="mt-7 text-sm font-semibold text-white/80">2. Team size</p>
            <div role="group" aria-label="Team size" className="mt-2 flex flex-wrap gap-2">
              {SIZES.map((s) => (
                <button key={s} type="button" onClick={() => setSize(s)} aria-pressed={size === s} className={chip(size === s)}>{s}</button>
              ))}
            </div>

            <p className="mt-7 text-sm font-semibold text-white/80">3. What do you need? Pick all that apply.</p>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {SERVICES.map(([title]) => {
                const on = picked.includes(title);
                return (
                  <li key={title}>
                    <button
                      type="button"
                      onClick={() => toggle(title)}
                      aria-pressed={on}
                      className={`flex min-h-[52px] w-full items-center gap-3 rounded-lg border-2 px-3 text-left text-[15px] font-semibold transition-colors ${on ? 'border-leaf bg-leaf/15' : 'border-white/25 bg-white/5 hover:border-white/60'}`}
                    >
                      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded border ${on ? 'border-leaf bg-leaf text-ink' : 'border-white/50'}`} aria-hidden="true">
                        {on && <Check className="h-3.5 w-3.5" strokeWidth={3.5} />}
                      </span>
                      {title}
                    </button>
                  </li>
                );
              })}
            </ul>

            <label htmlFor="co-name" className="mt-7 block text-sm font-semibold text-white/80">4. Company name (optional)</label>
            <input
              id="co-name"
              type="text"
              autoComplete="organization"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-2 block w-full rounded-md border border-white/25 bg-white/5 px-4 py-3 text-[16px] text-white outline-none placeholder:text-white/40 focus:border-white/50"
            />

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              {type ? (
                <Button variant="accent" href={wa}>
                  <MessageCircle className="h-5 w-5" aria-hidden="true" /> Send my quote request
                </Button>
              ) : (
                <button type="button" disabled className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-leaf px-5 py-3 text-[15px] font-semibold text-ink opacity-50">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" /> Pick your company type first
                </button>
              )}
              <a href={generic} target="_blank" rel="noopener" className="text-[15px] font-semibold text-white/80 underline underline-offset-4 hover:text-white">
                Or just message us
              </a>
            </div>
          </div>
        </section>

        <Section className="border-t border-rule bg-surface">
          <h2 data-reveal className="font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl">Questions companies ask</h2>
          <div data-reveal className="mt-6 divide-y divide-rule rounded-xl border border-rule bg-paper">
            {faq.map((f) => (
              <details key={f.id} className="group px-4">
                <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 text-[17px] font-semibold">
                  {f.question}
                  <Plus className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" aria-hidden="true" />
                </summary>
                <p className="pb-4 text-[16px] leading-relaxed text-muted">{f.answer}</p>
              </details>
            ))}
          </div>
        </Section>

        <Section className="!pt-10">
          <NbrNews className="border-t border-rule pt-10" />
        </Section>
      </main>

      <div className="h-24 lg:hidden" aria-hidden="true" />
      <TabBar active="" waText="Hello InTaxBD, I would like a quote for my business." />
      <ChatBubble hide={false} title="Running a company?" body="Tell us the type and size. We reply with a fixed quote." waText="Hello InTaxBD, I would like a quote for my business." />
    </div>
  );
};

export default CorporatePage;
