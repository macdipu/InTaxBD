import React, { useEffect, useState } from 'react';
import { MessageCircle, ArrowRight } from 'lucide-react';
import { Button } from '../ui/Primitives';
import { calculateTax, TaxpayerCategory } from '../../../domain/tax/bangladeshTax';
import { ContentRepository } from '../../../data/repositories/contentRepository';

// A one-screen estimate for a salaried person. The full calculator is one tap away for anything else.
const tk = (v: number) => `${Math.round(v).toLocaleString('en-IN')} Tk`;
const clean = (s: string) => Number(s.replace(/[^\d]/g, '')) || 0;
const fmt = (s: string) => (s ? clean(s).toLocaleString('en-IN') : '');

type Job = 'govt' | 'other';
const KEY = 'intaxbd-quick-v1';

const Field: React.FC<{ id: string; label: string; hint?: string; value: string; onChange: (v: string) => void }> = ({ id, label, hint, value, onChange }) => (
  <div>
    <label htmlFor={id} className="block text-[15px] font-semibold">{label}</label>
    {hint && <p className="text-[13px] text-muted">{hint}</p>}
    <div className="relative mt-1.5">
      <input id={id} type="text" inputMode="numeric" autoComplete="off" placeholder="0" value={fmt(value)} onChange={(e) => onChange(e.target.value)}
        className="block w-full min-w-0 rounded-md border border-ink/25 bg-surface py-3 pl-4 pr-12 text-[18px] outline-none focus:border-brand" />
      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted">Tk</span>
    </div>
  </div>
);

const QuickTax: React.FC<{ onFull: () => void }> = ({ onFull }) => {
  const contact = ContentRepository.getContact();
  const saved = (() => {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; }
  })();
  const [job, setJob] = useState<Job>(saved?.job ?? 'other');
  const [category, setCategory] = useState<TaxpayerCategory>(saved?.category ?? 'general');
  const [monthly, setMonthly] = useState<string>(saved?.monthly ?? '');
  const [bonus, setBonus] = useState<string>(saved?.bonus ?? '');
  const [invest, setInvest] = useState<string>(saved?.invest ?? '');
  const [paid, setPaid] = useState<string>(saved?.paid ?? '');

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ job, category, monthly, bonus, invest, paid })); } catch { /* storage unavailable */ }
  }, [job, category, monthly, bonus, invest, paid]);

  const yearly = clean(monthly) * 12 + clean(bonus);
  const r = calculateTax({
    category, firstTime: false,
    salary: job === 'other' ? yearly : 0,
    salaryGovt: job === 'govt' ? yearly : 0,
    business: 0, rentReceived: 0, rentInterestAndTaxes: 0, agriculture: 0, otherIncome: 0,
    investment: clean(invest), netWealth: 0, taxPaid: clean(paid), mustFileTrigger: false,
  });
  const has = yearly > 0;
  const message = `Hello InTaxBD, I used the quick tax estimate. Yearly pay about ${tk(yearly)}, estimated tax ${tk(r.totalTax)}. Please confirm my exact tax and help me file.`;

  return (
    <section className="pop-in-soft mt-6" aria-labelledby="quick-title">
      <h2 id="quick-title" className="font-display text-3xl font-semibold tracking-tight">Quick estimate</h2>
      <p className="mt-2 text-[16px] text-muted">For a salary only. Five answers, one result. Need rent, business or other income? Use the full calculator.</p>

      <div className="mt-5 grid grid-cols-2 gap-2" role="group" aria-label="Type of job">
        {([['other', 'Other job'], ['govt', 'Government job']] as [Job, string][]).map(([id, label]) => (
          <button key={id} type="button" onClick={() => setJob(id)} aria-pressed={job === id}
            className={`min-h-[52px] rounded-lg border-2 px-3 text-[15px] font-semibold transition-colors ${job === id ? 'border-leaf-deep bg-leaf/15' : 'border-rule bg-surface hover:border-ink/40'}`}>{label}</button>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="Who is filing">
        {([['general', 'General'], ['womanOrSenior', 'Woman or 65+']] as [TaxpayerCategory, string][]).map(([id, label]) => (
          <button key={id} type="button" onClick={() => setCategory(id)} aria-pressed={category === id}
            className={`min-h-[48px] rounded-lg border-2 px-3 text-[15px] font-semibold transition-colors ${category === id ? 'border-ink bg-ink text-white' : 'border-rule bg-surface hover:border-ink/40'}`}>{label}</button>
        ))}
      </div>

      <div className="mt-5 space-y-4 rounded-xl border border-rule bg-surface p-4 sm:p-5">
        <Field id="q-monthly" label={job === 'govt' ? 'Basic pay each month' : 'Total salary each month'}
          hint={job === 'govt' ? 'Only basic pay is taxed. Leave out medical, house rent and other allowances.' : 'All pay together: basic, house rent, medical, conveyance and other allowances, before tax is cut.'}
          value={monthly} onChange={setMonthly} />
        <Field id="q-bonus" label="Festival and other bonus for the year" hint="Add both Eid bonuses and any incentive together." value={bonus} onChange={setBonus} />
        <Field id="q-invest" label="Approved savings and investments this year" hint="Life insurance, DPS, provident fund, savings certificates, shares. Gives a rebate." value={invest} onChange={setInvest} />
        <Field id="q-paid" label="Tax already cut from your salary this year" hint="Your total TDS for the year. Skip if none." value={paid} onChange={setPaid} />
      </div>

      <div className="mt-5 rounded-xl border border-ink bg-surface p-5 shadow-[5px_5px_0_0_#0E1B33] sm:p-6" aria-live="polite">
        <p className="text-sm text-muted">Your estimated income tax</p>
        <p className="mt-1 font-display text-[52px] font-semibold leading-none tracking-tight text-brand sm:text-6xl">{has ? tk(r.totalTax) : '0 Tk'}</p>
        {!has ? (
          <p className="mt-3 text-[15px] text-muted">Add your monthly pay to see your tax.</p>
        ) : (
          <>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              Taxable income {tk(r.totalIncome)}{job === 'other' && r.salaryExempt > 0 ? ` (after ${tk(r.salaryExempt)} of your salary is exempt)` : ''}. The first {tk(r.threshold)} is tax-free.
              {r.rebate > 0 ? ` Your investments save ${tk(r.rebate)}.` : ''}
            </p>
            {r.taxPaid > 0 && (
              <div className={`mt-4 rounded-lg p-3 text-[16px] font-semibold ${r.balance > 0 ? 'bg-brand/10 text-brand' : 'bg-leaf/20 text-ink'}`}>
                {r.balance > 0 ? `You still need to pay ${tk(r.balance)}` : r.balance < 0 ? `You may get back ${tk(-r.balance)}` : 'Nothing more to pay'}
              </div>
            )}
          </>
        )}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Button variant="accent" href={`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`}>
            <MessageCircle className="h-5 w-5" aria-hidden="true" /> Confirm with an expert
          </Button>
          <button type="button" onClick={onFull} className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border-2 border-rule px-4 text-[15px] font-semibold hover:border-ink/40">
            Add more income <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      <p className="mt-4 text-[13px] leading-relaxed text-muted">An estimate for a salary only. Rates can change with each Finance Act. A qualified accountant will confirm your exact tax.</p>
    </section>
  );
};

export default QuickTax;
