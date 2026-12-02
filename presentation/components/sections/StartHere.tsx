import React, { useState } from 'react';
import { MessageCircle, Briefcase, Laptop, Plane, Store, Building2 } from 'lucide-react';
import { Section, SectionHeading, Button } from '../ui/Primitives';
import { ContentRepository } from '../../../data/repositories/contentRepository';
import { useLang } from '../../i18n/lang';

// Each persona picks a starting fee tier, the services that fit and the document groups to gather.
const PERSONAS = [
  { id: 'salaried', label: 'Salaried', icon: Briefcase, blurb: 'Job at a company, bank or office', tier: 0, services: ['Individual tax return', 'Tax certificate support', 'Rebate planning'], docs: ['all', 'employees'] },
  { id: 'freelancer', label: 'Freelancer', icon: Laptop, blurb: 'Online or contract income', tier: 1, services: ['Freelancer income tax', 'Tax planning', 'Tax certificate support'], docs: ['all', 'additional'] },
  { id: 'nrb', label: 'NRB (abroad)', icon: Plane, blurb: 'Living and earning abroad', tier: 1, services: ['NRB tax return', 'Investment & asset disclosure'], docs: ['all', 'new'] },
  { id: 'business', label: 'Business owner', icon: Store, blurb: 'Shop, firm or partnership', tier: 2, services: ['Proprietorship / partnership return', 'Financial statements', 'VAT return'], docs: ['all', 'business'] },
  { id: 'company', label: 'Company', icon: Building2, blurb: 'Private or public limited', tier: 3, services: ['Company return', 'RJSC return', 'Financial statements', 'Internal audit & SOP'], docs: ['all', 'business'] },
] as const;

const StartHere: React.FC<{ onTierChange: (i: number) => void }> = ({ onTierChange }) => {
  const start = ContentRepository.getStartingPrice();
  const docs = ContentRepository.getDocuments();
  const contact = ContentRepository.getContact();
  const { t } = useLang();
  const [pick, setPick] = useState<(typeof PERSONAS)[number] | null>(null);

  const choose = (p: (typeof PERSONAS)[number]) => {
    setPick(p);
    onTierChange(p.tier);
  };

  return (
    <Section id="start" className="border-t border-rule">
      <SectionHeading title={t('start.title')} intro={t('start.sub')} />
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">
        {PERSONAS.map((p, idx) => {
          const on = pick?.id === p.id;
          const Icon = p.icon;
          return (
            <button key={p.id} type="button" onClick={() => choose(p)} aria-pressed={on}
              className={`flex min-h-[112px] flex-col items-start gap-1 rounded-xl border-2 p-3.5 text-left transition-all ${idx === PERSONAS.length - 1 ? 'col-span-2 md:col-span-1' : ''} ${
                on ? 'border-leaf-deep bg-leaf/15' : 'border-rule bg-surface hover:-translate-y-0.5 hover:border-ink/40'
              }`}>
              <span className={`grid h-9 w-9 place-items-center rounded-full ${on ? 'bg-leaf text-ink' : 'bg-ink/[.06] text-ink'}`}>
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-semibold leading-tight tracking-tight">{p.label}</span>
              <span className="text-[13px] leading-snug text-muted">{p.blurb}</span>
            </button>
          );
        })}
      </div>

      {pick && (
        <div key={pick.id} className="pop-in mt-5 grid gap-5 rounded-xl border border-ink bg-surface p-5 md:grid-cols-3 md:p-6">
          <div>
            <p className="text-sm text-muted">Fees start at</p>
            <p className="font-display text-4xl font-semibold tracking-tight text-brand">{start.amount}</p>
            <p className="mt-1 text-[13px] text-muted">{`For ${start.audience}. Your exact fee depends on your income, we confirm it before we start.`}</p>
          </div>
          <div>
            <p className="text-sm font-semibold">We will help with</p>
            <ul className="mt-2 space-y-1 text-[15px]">{pick.services.map((s) => <li key={s}>• {s}</li>)}</ul>
          </div>
          <div>
            <p className="text-sm font-semibold">Keep these ready</p>
            <ul className="mt-2 space-y-1 text-[15px]">
              {docs.filter((d) => (pick.docs as readonly string[]).includes(d.id)).map((d) => <li key={d.id}>• <b>{d.category}:</b> {d.items.join(', ')}</li>)}
            </ul>
          </div>
          <div className="md:col-span-3">
            <Button variant="accent" href={`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(`Hello InTaxBD, I am a ${pick.label.toLowerCase()} and would like a quote to file my return.`)}`}>
              <MessageCircle className="h-5 w-5" aria-hidden="true" /> {`Start as ${pick.label}`}
            </Button>
          </div>
        </div>
      )}
    </Section>
  );
};

export default StartHere;
