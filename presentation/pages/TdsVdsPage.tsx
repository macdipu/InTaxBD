import React, { useMemo, useState } from 'react';
import { MessageCircle, Info, Check } from 'lucide-react';
import { Button, Section } from '../components/ui/Primitives';
import Navbar from '../components/layout/Navbar';
import TabBar from '../components/layout/TabBar';
import ChatBubble from '../components/widgets/ChatBubble';
import { ContentRepository } from '../../data/repositories/contentRepository';
import { BILL_TYPES, calcTdsVds, type BillTypeId } from '../../domain/tax/tdsVds';
import { linkClick, withLang } from '../router';
import { useLang } from '../i18n/lang';

const num = (s: string) => {
  const n = parseFloat(s);
  return Number.isFinite(n) && n > 0 ? n : 0;
};
const money = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const grouped = (s: string) => {
  const [i, d] = s.split('.');
  const head = i ? Number(i).toLocaleString('en-US') : '';
  return d !== undefined ? `${head || '0'}.${d}` : head;
};
const clean = (s: string) => {
  const [i, ...rest] = s.replace(/[^0-9.]/g, '').split('.');
  return rest.length ? `${i}.${rest.join('').slice(0, 2)}` : i;
};

interface FieldProps { id: string; label: string; suffix: string; value: string; onChange: (v: string) => void; money?: boolean }
const Field: React.FC<FieldProps> = ({ id, label, suffix, value, onChange, money: isMoney }) => (
  <div>
    <label htmlFor={id} className="font-semibold">{label}</label>
    <div className="relative mt-2">
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={isMoney ? grouped(value) : value}
        onChange={(e) => onChange(clean(e.target.value))}
        className="block w-full min-w-0 rounded-md border border-ink/25 bg-surface py-3 pl-4 pr-14 text-[18px] outline-none focus:border-brand"
      />
      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted">{suffix}</span>
    </div>
  </div>
);

// TDS and VDS for one bill. Rates are typed in by the visitor: they depend on the payment type and the
// latest NBR rules, so the page never pre-fills a rate.
const TdsVdsPage: React.FC = () => {
  const { lang } = useLang();
  const contact = ContentRepository.getContact();
  const [bill, setBill] = useState('');
  const [tds, setTds] = useState('');
  const [vds, setVds] = useState('');
  const [type, setType] = useState<BillTypeId>('inclTaxExclVat');

  const b = num(bill);
  const t = Math.min(num(tds) / 100, 0.99);
  const v = Math.min(num(vds) / 100, 0.99);
  const ready = b > 0 && (t > 0 || v > 0);

  const rows = useMemo(() => BILL_TYPES.map((bt) => ({ bt, r: calcTdsVds(bt.id, b, t, v) })), [b, t, v]);
  const sel = rows.find((x) => x.bt.id === type)!;

  const message = 'Hello InTaxBD, I used your TDS and VDS calculator and I have a question about my bill.';
  const wa = `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`;

  const cards: [string, number][] = [
    ['TDS amount', sel.r.tds],
    ['VDS amount', sel.r.vds],
    ['Net payable to vendor', sel.r.netToVendor],
    ['Total payable', sel.r.totalPayable],
  ];

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />
      <main className="px-5 pb-24 pt-28 sm:px-8 md:px-10 md:pt-40">
        <div className="mx-auto max-w-4xl">
          <p className="text-sm font-semibold text-leaf-deep">TDS and VDS calculator</p>
          <h1 className="mt-3 font-display text-[36px] font-semibold leading-[1.04] tracking-tight sm:text-5xl md:text-6xl">
            How much TDS and VDS on your bill?
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-muted md:text-lg">
            Enter the bill and the two rates. See what to deduct, what to pay the vendor and what to deposit to the government.
          </p>

          <section className="mt-10 rounded-2xl border border-rule bg-surface p-5 md:p-8" aria-labelledby="inputs">
            <h2 id="inputs" className="font-display text-2xl font-semibold">Your bill</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              <Field id="bill" label="Bill amount" suffix="Tk" value={bill} onChange={setBill} money />
              <Field id="tds" label="TDS rate" suffix="%" value={tds} onChange={setTds} />
              <Field id="vds" label="VDS rate" suffix="%" value={vds} onChange={setVds} />
            </div>
            <p className="mt-3 flex items-start gap-2 text-[13px] leading-snug text-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-leaf-deep" aria-hidden="true" />
              Rates depend on the type of payment. Check the latest NBR rate for your case before paying.
            </p>

            <fieldset className="mt-7">
              <legend className="font-semibold">How is the bill quoted?</legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {BILL_TYPES.map((bt) => {
                  const on = bt.id === type;
                  return (
                    <label key={bt.id} className={`flex min-h-[56px] cursor-pointer items-start gap-3 rounded-lg border p-3.5 ${on ? 'border-brand bg-leaf/15' : 'border-ink/20'}`}>
                      <input type="radio" name="billtype" checked={on} onChange={() => setType(bt.id)} className="mt-1 h-5 w-5 shrink-0 accent-[#6FA832]" />
                      <span className="font-semibold leading-snug">{bt.label}</span>
                    </label>
                  );
                })}
              </div>
              <p className="mt-3 text-[15px] leading-relaxed text-ink/80">{sel.bt.note}</p>
            </fieldset>
          </section>

          <section className="mt-8" aria-live="polite" aria-labelledby="results">
            <h2 id="results" className="font-display text-2xl font-semibold">Result</h2>
            {!ready ? (
              <p className="mt-3 text-[16px] text-muted">Fill in the bill amount and at least one rate to see the result.</p>
            ) : (
              <>
                <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {cards.map(([k, val]) => (
                    <div key={k} className="rounded-xl border border-rule bg-surface p-4">
                      <dt className="text-sm text-muted">{k}</dt>
                      <dd className="mt-1 font-display text-2xl font-semibold tabular-nums">{money(val)} <span className="text-sm font-normal text-muted">Tk</span></dd>
                    </div>
                  ))}
                </dl>
                <p className="on-dark mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-night p-4 text-white">
                  <span>Total TDS and VDS to deposit to the government</span>
                  <span className="font-display text-2xl font-semibold tabular-nums">{money(sel.r.deposit)} Tk</span>
                </p>
                <p className="mt-2 flex items-center gap-2 text-[13px] text-muted">
                  <Check className="h-4 w-4 text-leaf-deep" aria-hidden="true" /> Check: net payable + TDS + VDS = total payable
                </p>

                <h3 className="mt-10 font-display text-xl font-semibold">All four bill types side by side</h3>
                <div className="mt-3 overflow-x-auto rounded-xl border border-rule">
                  <table className="w-full min-w-[640px] text-left text-[15px]">
                    <thead className="bg-leaf/15 text-sm">
                      <tr>
                        <th className="p-3">Bill type</th>
                        <th className="p-3 text-right">TDS</th>
                        <th className="p-3 text-right">VDS</th>
                        <th className="p-3 text-right">Net payable to vendor</th>
                        <th className="p-3 text-right">Total payable</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-rule tabular-nums">
                      {rows.map(({ bt, r }) => (
                        <tr key={bt.id} className={bt.id === type ? 'bg-leaf/10' : ''}>
                          <th scope="row" className="p-3 font-semibold">{bt.label}</th>
                          <td className="p-3 text-right">{money(r.tds)}</td>
                          <td className="p-3 text-right">{money(r.vds)}</td>
                          <td className="p-3 text-right">{money(r.netToVendor)}</td>
                          <td className="p-3 text-right">{money(r.totalPayable)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
            <p className="mt-6 text-[13px] leading-relaxed text-muted">
              This calculator is a guide only. TDS and VDS rates are your inputs. Confirm the rate and treatment for your transaction against the latest NBR provisions before making payment or filing returns.
            </p>
          </section>
        </div>

        <Section className="mt-10 border-t border-rule !py-12 md:!py-16">
          <div className="on-dark mx-auto max-w-4xl rounded-2xl bg-night p-6 text-white md:flex md:items-center md:justify-between md:gap-8 md:p-10">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-semibold leading-tight tracking-tight md:text-3xl">Need TDS and VDS returns filed for your business?</h2>
              <p className="mt-2 text-[16px] leading-relaxed text-white/70">We prepare and file monthly TDS and VDS returns for companies. Tell us what you pay and we quote a fixed fee first.</p>
            </div>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row md:mt-0 md:shrink-0">
              <Button variant="accent" href={wa}>
                <MessageCircle className="h-5 w-5" aria-hidden="true" /> Message us on WhatsApp
              </Button>
              <Button variant="light" href={withLang('/corporate-tax', lang)} onClick={linkClick('/corporate-tax')}>
                Business tax services
              </Button>
            </div>
          </div>
        </Section>
      </main>
      <div className="h-24 lg:hidden" aria-hidden="true" />
      <TabBar active="" waText={message} />
      <ChatBubble hide={false} title="A question about TDS or VDS?" body="Message us. A real person replies." waText={message} />
    </div>
  );
};

export default TdsVdsPage;
