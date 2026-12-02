import React from 'react';
import { FileWarning, Building2, BookOpen, ArrowRight } from 'lucide-react';
import { Section } from '../ui/Primitives';
import { linkClick, withLang } from '../../router';
import { useLang } from '../../i18n/lang';

// Three doors for visitors who are not the standard salaried filer: a notice in hand, a company,
// or a question they want answered first.
const CARDS = [
  {
    to: '/notice',
    icon: FileWarning,
    title: 'Got a notice from the NBR?',
    body: 'Send us a photo. After we read it, we tell you if the first review is free, and we quote any fee before work starts.',
    cta: 'See how we help',
  },
  {
    to: '/corporate-tax',
    icon: Building2,
    title: 'Running a company or business?',
    body: 'Company return, VAT, TDS, RJSC and books. Tell us the type and size and get a fixed quote.',
    cta: 'Get a business quote',
  },
  {
    to: '/guides',
    icon: BookOpen,
    title: 'Not sure where you stand?',
    body: 'Plain guides: who must file, what a TIN is, tax slabs and what late filing costs.',
    cta: 'Read the guides',
  },
] as const;

const NoticeTeaser: React.FC = () => {
  const { lang } = useLang();
  return (
    <Section className="border-t border-rule !py-10 md:!py-14">
      <ul className="grid gap-4 md:grid-cols-3">
        {CARDS.map(({ to, icon: Icon, title, body, cta }) => (
          <li key={to} data-reveal>
            <a
              href={withLang(to, lang)}
              onClick={linkClick(to)}
              className="group flex h-full flex-col rounded-2xl border border-rule bg-surface p-6 transition-colors hover:border-ink"
            >
              <span className="grid h-11 w-11 place-items-center rounded-full bg-leaf text-ink">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="mt-4 block font-display text-xl font-semibold leading-tight tracking-tight">{title}</span>
              <span className="mt-1.5 block flex-1 text-[15px] leading-relaxed text-muted">{body}</span>
              <span className="mt-4 inline-flex items-center gap-2 font-semibold text-brand">
                {cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
};

export default NoticeTeaser;
