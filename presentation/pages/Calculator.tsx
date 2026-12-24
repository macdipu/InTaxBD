import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MessageCircle, Info, Plus, X, HelpCircle, RotateCcw, Lightbulb, ArrowLeft, Check, ArrowRight, Phone } from 'lucide-react';
import { Button } from '../components/ui/Primitives';
import Navbar from '../components/layout/Navbar';
import { linkClick, withLang } from '../router';
import { track } from '../analytics';
import { useLang } from '../i18n/lang';
import DeadlineChip from '../components/widgets/DeadlineChip';
import NbrNews from '../components/widgets/NbrNews';
import TabBar from '../components/layout/TabBar';
import ChatBubble from '../components/widgets/ChatBubble';
import QuickTax from '../components/widgets/QuickTax';
import { ContentRepository } from '../../data/repositories/contentRepository';
import { calculateTax, TAX_RULES, TaxInput, TaxpayerCategory } from '../../domain/tax/bangladeshTax';

const tk = (v: number) => `${Math.round(v).toLocaleString('en-IN')} Tk`;
const clean = (s: string) => Number(s.replace(/[^\d]/g, '')) || 0;
const fmt = (s: string) => (s ? clean(s).toLocaleString('en-IN') : '');
const uid = () => Math.random().toString(36).slice(2, 8);

type Period = 'year' | 'month';
/** cap = most that counts per year (rebate rules, NBR guide 2026-27 pp. 59-60) */
interface LineDef { id: string; label: string; help?: string; sign: 1 | -1; period: Period; cap?: number }
interface Extra { id: string; label: string; v: string; p: Period; sign: 1 | -1 }
interface HeadState {
  mode: 'total' | 'items';
  period: Period;
  total: string;
  lines: Record<string, { v: string; p: Period }>;
  extras: Extra[];
}
interface HeadDef {
  id: string;
  title: string;
  intro: string;
  totalLabel: string;
  totalHelp: string;
  example: string;
  defaultPeriod: Period;
  lines: LineDef[];
  addLabel: string;
  tip?: string;
  /** hide the single-total entry: each line is taxed on its own (e.g. capital gains) */
  itemsOnly?: boolean;
  /** which entry mode a new card opens in (default: one total) */
  startMode?: 'total' | 'items';
  /** a visible note about pay that is NOT taxed, shown in both entry modes */
  notTaxed?: string;
  /** warn when other lines are filled but this required line (e.g. basic pay) is empty */
  requiredLine?: { id: string; hint: string };
  /** lines also shown beside the single total, so they are not missed (e.g. bonus) */
  totalExtras?: string[];
  /** whether "minus" lines exist (costs) */
  hasCosts?: boolean;
}

const HEADS: HeadDef[] = [
  {
    id: 'salary', title: 'Salary', intro: 'Money from a job: company, bank, NGO, school, government.',
    totalLabel: 'Total salary', totalHelp: 'Your regular pay before any tax is cut. Add bonus and other allowances below.', example: 'Example: 45,000 a month',
    defaultPeriod: 'month', addLabel: 'Add another pay item', totalExtras: ['festival', 'incentive', 'other'],
    tip: 'Look at your payslip or salary certificate. Use the gross amount, before deductions.',
    lines: [
      { id: 'basic', label: 'Basic salary', sign: 1, period: 'month' },
      { id: 'hra', label: 'House rent allowance', sign: 1, period: 'month' },
      { id: 'medical', label: 'Medical allowance', sign: 1, period: 'month' },
      { id: 'conv', label: 'Conveyance allowance', sign: 1, period: 'month' },
      { id: 'festival', label: 'Festival bonus', help: 'Add both Eid bonuses together, for the year.', sign: 1, period: 'year' },
      { id: 'incentive', label: 'Performance bonus or incentive', sign: 1, period: 'year' },
      { id: 'other', label: 'Other allowances or overtime', sign: 1, period: 'month' },
      { id: 'leave', label: 'Leave encashment', sign: 1, period: 'year' },
      { id: 'car', label: 'Company car provided', help: 'Counted at 15,000 a month up to 1500cc, 20,000 up to 2000cc, 30,000 up to 2500cc, 50,000 above. Enter that figure.', sign: 1, period: 'month' },
      { id: 'house', label: 'Company-provided housing (monthly rent value)', help: 'Only if your employer gives you a house free or pays all the rent.', sign: 1, period: 'month' },
    ],
  },
  {
    id: 'salaryGovt', title: 'Salary (government job)', intro: 'For government staff, public bodies, state-owned banks, insurers and financial companies, police and BGB.',
    totalLabel: 'Basic pay', totalHelp: 'Your monthly basic pay, before any deduction.', example: 'Example: 35,500 a month',
    defaultPeriod: 'month', addLabel: 'Add another taxable pay item', totalExtras: ['festival', 'incentive'],
    tip: 'The usual one-third salary exemption does not apply to you.',
    notTaxed: 'Only basic pay, festival allowance and bonus are taxed. Leave out medical, house rent, entertainment, Bangla New Year and other allowances in your pay order.',
    requiredLine: { id: 'basic', hint: 'Add your basic pay to see the correct tax. Right now only the bonus is counted.' },
    lines: [
      { id: 'basic', label: 'Basic pay', sign: 1, period: 'month' },
      { id: 'festival', label: 'Festival allowance or Eid bonus', help: 'Add both Eid bonuses together, for the year.', sign: 1, period: 'year' },
      { id: 'incentive', label: 'Incentive or other bonus', sign: 1, period: 'year' },
    ],
  },
  {
    id: 'business', title: 'Business or freelance', intro: 'A shop, company profit, consulting, or online / freelance work.',
    totalLabel: 'Profit for the year', totalHelp: 'What you earned minus what you spent running it', example: 'Example: 8,00,000 profit in the year',
    defaultPeriod: 'year', addLabel: 'Add another item', hasCosts: true,
    tip: 'Not sure of profit? Switch to "Break it down" and enter sales and costs. We subtract for you.',
    lines: [
      { id: 'sales', label: 'Total sales or fees received', sign: 1, period: 'year' },
      { id: 'cogs', label: 'Cost of goods or materials', sign: -1, period: 'year' },
      { id: 'staff', label: 'Staff pay', sign: -1, period: 'year' },
      { id: 'rentcost', label: 'Shop or office rent', sign: -1, period: 'year' },
      { id: 'util', label: 'Utilities, internet, transport', sign: -1, period: 'year' },
    ],
  },
  {
    id: 'rent', title: 'House or shop rent', intro: 'Rent you receive from a property you own.',
    totalLabel: 'Rent received', totalHelp: 'Total rent paid to you, before any cost', example: 'Example: 20,000 a month',
    defaultPeriod: 'month', addLabel: 'Add another rent or cost', hasCosts: true,
    tip: 'A standard 25% deduction on rent is applied for you. Add only real extra costs such as loan interest.',
    lines: [
      { id: 'rent1', label: 'Rent received (property 1)', sign: 1, period: 'month' },
      { id: 'rent2', label: 'Rent received (property 2)', sign: 1, period: 'month' },
      { id: 'interest', label: 'Home loan interest paid', sign: -1, period: 'year' },
      { id: 'landtax', label: 'Land tax or council tax', sign: -1, period: 'year' },
      { id: 'insure', label: 'Insurance on the property', sign: -1, period: 'year' },
      { id: 'advance', label: 'Refundable deposit or advance held at year end', help: 'Security deposit or advance rent you must give back. 10% of the balance counts as rent income (NBR guide).', sign: 1, period: 'year' },
      { id: 'premium', label: 'Non-refundable premium (salami) received', help: 'Counts in full. If it covers several years, enter only the share for this year (lease length or 5 years, whichever is less).', sign: 1, period: 'year' },
    ],
  },
  {
    id: 'agri', title: 'Farming', intro: 'Income from crops, fish, livestock or poultry.',
    totalLabel: 'Net farming income', totalHelp: 'Sales minus the cost of farming', example: 'Example: 3,00,000 for the year',
    defaultPeriod: 'year', addLabel: 'Add another item', hasCosts: true,
    notTaxed: 'If farming and bank interest are your only income, up to 5 lakh Tk of farming income may be tax-free (NBR guide). We confirm this when you file.',
    lines: [
      { id: 'sales', label: 'Sales of produce', sign: 1, period: 'year' },
      { id: 'costs', label: 'Seeds, feed, labour and other costs', sign: -1, period: 'year' },
    ],
  },
  {
    id: 'other', title: 'Other income', intro: 'Bank interest, dividend, pension, gifts, or anything else.',
    totalLabel: 'Total other income', totalHelp: 'All other money you received in the year', example: 'Example: 40,000 for the year',
    defaultPeriod: 'year', addLabel: 'Add another income',
    notTaxed: 'Tax-free, so leave these out: government pension, government gratuity up to 2.5 crore, money sent home from abroad (remittance), and payouts from an approved provident or pension fund.',
    lines: [
      { id: 'interest', label: 'Bank or savings interest', help: 'Enter the amount before tax was cut. The tax cut goes under "Tax you already paid".', sign: 1, period: 'year' },
      { id: 'dividend', label: 'Dividend from shares', help: 'Enter the amount before tax was cut.', sign: 1, period: 'year' },
      { id: 'pension', label: 'Pension from a private employer', sign: 1, period: 'month' },
      { id: 'other', label: 'Anything else', sign: 1, period: 'year' },
    ],
  },
  {
    id: 'invest', title: 'Your investments', intro: 'Money you put into approved savings. This can give you a tax rebate.',
    totalLabel: 'Total invested', totalHelp: 'Everything you invested in the year', example: 'Example: 3,00,000 for the year',
    defaultPeriod: 'year', addLabel: 'Add another investment', startMode: 'items',
    tip: 'Add each saving you have. Savings certificates count up to 5,00,000 and DPS up to 1,20,000 a year. Keep the receipts. We will check which ones qualify when you file.',
    lines: [
      { id: 'sanchay', label: 'Savings certificates (Sanchayapatra)', help: 'Counts up to 5,00,000.', sign: 1, period: 'year', cap: 500000 },
      { id: 'dps', label: 'DPS or fixed savings', help: 'Counts up to 1,20,000 a year.', sign: 1, period: 'month', cap: 120000 },
      { id: 'life', label: 'Life insurance premium', sign: 1, period: 'year' },
      { id: 'pf', label: "Provident fund or office savings fund (your share and your employer's)", help: 'Government provident fund, or a fund approved by the NBR.', sign: 1, period: 'year' },
      { id: 'welfare', label: 'Welfare fund or group insurance contribution', sign: 1, period: 'year' },
      { id: 'pension', label: 'Approved pension or superannuation fund', help: "Your and your employer's contribution to an approved fund.", sign: 1, period: 'year' },
      { id: 'shares', label: 'New shares, mutual funds or ETF (listed)', help: 'Only new purchases on the stock exchange count.', sign: 1, period: 'year' },
      { id: 'zakat', label: 'Zakat fund or approved donation', sign: 1, period: 'year' },
    ],
  },
  {
    id: 'paid', title: 'Tax you already paid', intro: 'Tax cut from your pay or paid in advance. It reduces what you owe now.',
    totalLabel: 'Total tax already paid', totalHelp: 'TDS certificates and advance tax receipts', example: 'Example: 5,000 a month cut from salary',
    defaultPeriod: 'year', addLabel: 'Add another payment',
    lines: [
      { id: 'tdssal', label: 'Tax cut from salary (TDS)', sign: 1, period: 'month' },
      { id: 'tdsbank', label: 'Tax cut from bank interest', sign: 1, period: 'year' },
      { id: 'adv', label: 'Advance tax paid', sign: 1, period: 'year' },
      { id: 'car', label: 'Tax paid on a car or other items', help: 'Advance tax paid when you register a car or renew its fitness: 25,000 up to 1500cc, 50,000 up to 2000cc, 75,000 up to 2500cc, 2,00,000 up to 3000cc, 2,50,000 up to 3500cc, 4,00,000 up to 4500cc, 5,00,000 above.', sign: 1, period: 'year' },
    ],
  },
  {
    id: 'gains', title: 'Selling gold or a flat', intro: 'Profit from selling gold ornaments, or from a flat you received from a developer. These are taxed at their own flat rates.',
    totalLabel: 'Total profit', totalHelp: 'Sale price minus what it cost you', example: '', defaultPeriod: 'year', addLabel: 'Add another item',
    itemsOnly: true, startMode: 'items',
    lines: [
      { id: 'gold', label: 'Profit on gold ornaments sold (sale price minus cost)', help: 'Taxed at 5%, apart from your other income.', sign: 1, period: 'year' },
      { id: 'flat', label: 'Profit on a developer flat (value minus cost)', help: 'Taxed at 15%, apart from your other income.', sign: 1, period: 'year' },
    ],
  },
];

const PROFILES: { id: string; label: string; heads: string[]; note?: string }[] = [
  { id: 'none', label: 'No income now', heads: [], note: 'Student, unemployed or homemaker' },
  { id: 'govt', label: 'Government job', heads: ['salaryGovt'], note: 'Civil service, public body, state-owned bank or insurer, police, BGB' },
  { id: 'private', label: 'Other job', heads: ['salary'], note: 'Private company, bank, NGO, school and any other employer' },
  { id: 'business', label: 'Business or freelance', heads: ['business'] },
  { id: 'rent', label: 'I earn rent', heads: ['rent'] },
  { id: 'agri', label: 'Farming', heads: ['agri'] },
  { id: 'other', label: 'Pension, interest, other', heads: ['other'] },
  { id: 'gains', label: 'Selling gold or a flat', heads: ['gains'], note: 'Gold ornaments, or a flat from a developer' },
];

const TRIGGERS = [
  'I own a car or jeep',
  'I have a trade licence',
  'I own a house or flat in a city corporation area',
  'I am a member of a professional body (doctor, lawyer, engineer, accountant)',
  'I already have a TIN and filed last year',
  'I want a tax certificate for a bank loan, visa, tender or business',
  'I am a company director, or a shareholder who also works for the company',
  'I am a partner in a firm or association',
  'I work in a management or executive post in a business',
  'I took a loan of more than 20 lakh Tk',
  'I hold a fixed deposit of 10 lakh Tk or more',
  'I bought savings certificates worth more than 10 lakh Tk',
  'My child studies in an English-medium school in a city corporation, district town or municipality',
  'I have a gas or electricity connection in a city corporation or cantonment area',
  'I am a member of a registered club',
  'I have stood in a union council, municipality, city corporation or national election',
  'I import or export goods',
];

const emptyHead = (d: HeadDef): HeadState => ({
  mode: d.startMode ?? 'total', period: d.defaultPeriod, total: '',
  lines: Object.fromEntries(d.lines.map((l) => [l.id, { v: '', p: l.period }])), extras: [],
});

const headTotals = (d: HeadDef, h: HeadState) => {
  const k = (p: Period) => (p === 'month' ? 12 : 1);
  const capped = (l: LineDef | undefined, a: number) => (l?.cap ? Math.min(a, l.cap) : a);
  if (h.mode === 'total') {
    const extra = (d.totalExtras ?? []).reduce((sum, id) => sum + clean(h.lines[id]?.v ?? '') * k(h.lines[id]?.p ?? 'year'), 0);
    return { plus: clean(h.total) * k(h.period) + extra, minus: 0 };
  }
  let plus = 0;
  let minus = 0;
  d.lines.forEach((l) => {
    const a = capped(l, clean(h.lines[l.id]?.v ?? '') * k(h.lines[l.id]?.p ?? l.period));
    l.sign === 1 ? (plus += a) : (minus += a);
  });
  h.extras.forEach((x) => {
    const a = clean(x.v) * k(x.p);
    x.sign === 1 ? (plus += a) : (minus += a);
  });
  return { plus, minus };
};

const KEY = 'intaxbd-calc-v3';

const Calculator: React.FC = () => {
  const contact = ContentRepository.getContact();
  const { t, lang } = useLang();

  const initial = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      // Older saved answers had one "I have a job" option. It becomes "Private job".
      if (raw?.profiles?.includes('salary')) raw.profiles = raw.profiles.map((p: string) => (p === 'salary' ? 'private' : p));
      if (raw) return raw;
    } catch { /* ignore */ }
    return null;
  };
  const saved = useMemo(initial, []);

  const [category, setCategory] = useState<TaxpayerCategory>(saved?.category ?? 'general');
  const [firstTime, setFirstTime] = useState<boolean>(saved?.firstTime ?? false);
  const [profiles, setProfiles] = useState<string[]>(saved?.profiles ?? []);
  const [showAll, setShowAll] = useState<boolean>(saved?.showAll ?? false);
  const [heads, setHeads] = useState<Record<string, HeadState>>(
    saved?.heads ?? Object.fromEntries(HEADS.map((d) => [d.id, emptyHead(d)])),
  );
  const [triggers, setTriggers] = useState<number[]>(saved?.triggers ?? []);
  const [wealth, setWealth] = useState<string>(saved?.wealth ?? '');
  const [bigAssets, setBigAssets] = useState<boolean>(saved?.bigAssets ?? false);
  const [view, setView] = useState<'start' | 'quick' | 'full'>(saved?.view ?? 'start');
  const [copied, setCopied] = useState(false);
  const deadlineText = 'The date for individual returns this year is ' + new Date(ContentRepository.getDeadline().date + 'T12:00:00+06:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + '.';
  const [rentCommercial, setRentCommercial] = useState<boolean>(saved?.rentCommercial ?? false);
  const [dependants, setDependants] = useState<number>(saved?.dependants ?? 0);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ category, firstTime, profiles, showAll, heads, triggers, wealth, bigAssets, rentCommercial, dependants, view }));
    } catch { /* storage unavailable */ }
  }, [category, firstTime, profiles, showAll, heads, triggers, wealth, bigAssets, rentCommercial, dependants, view]);

  const reset = () => {
    setCategory('general'); setFirstTime(false); setProfiles([]); setShowAll(false);
    setHeads(Object.fromEntries(HEADS.map((d) => [d.id, emptyHead(d)]))); setTriggers([]); setWealth(''); setBigAssets(false); setRentCommercial(false); setDependants(0);
  };

  const toggleProfile = (id: string) =>
    setProfiles((p) => (id === 'none' ? (p.includes('none') ? [] : ['none']) : (p.includes(id) ? p.filter((x) => x !== id) : [...p.filter((x) => x !== 'none'), id])));

  const incomeHeadIds = ['salaryGovt', 'salary', 'business', 'rent', 'agri', 'other', 'gains'];
  const visibleIncome = showAll ? incomeHeadIds : incomeHeadIds.filter((id) => PROFILES.some((p) => profiles.includes(p.id) && p.heads.includes(id)));
  const hasIncomeProfile = visibleIncome.length > 0;
  const onlyNone = profiles.length > 0 && profiles.every((p) => p === 'none') && !showAll;

  const T = (id: string) => headTotals(HEADS.find((h) => h.id === id)!, heads[id]);
  const lineYear = (head: string, id: string) => clean(heads[head]?.lines[id]?.v ?? '') * (heads[head]?.lines[id]?.p === 'month' ? 12 : 1);
  // Guide: farming income up to 5 lakh is tax-free when farming and bank interest are the only income.
  const otherNonInterest = T('other').plus - lineYear('other', 'interest');
  const agriExemptEligible = T('agri').plus > 0 && T('salary').plus + T('salaryGovt').plus + T('business').plus + T('rent').plus + lineYear('gains', 'gold') + lineYear('gains', 'flat') + otherNonInterest <= 0;
  const input: TaxInput = {
    category, firstTime,
    salary: T('salary').plus,
    salaryGovt: T('salaryGovt').plus,
    bigAssets,
    rentCommercial,
    disabledDependants: dependants,
    goldGain: lineYear('gains', 'gold'),
    flatGain: lineYear('gains', 'flat'),
    business: Math.max(0, T('business').plus - T('business').minus),
    rentReceived: Math.max(0, T('rent').plus - lineYear('rent', 'advance') - lineYear('rent', 'premium')),
    rentAdvanceBalance: lineYear('rent', 'advance'),
    rentPremium: lineYear('rent', 'premium'),
    agriExemptEligible,
    rentInterestAndTaxes: T('rent').minus,
    agriculture: Math.max(0, T('agri').plus - T('agri').minus),
    otherIncome: T('other').plus,
    investment: T('invest').plus,
    taxPaid: T('paid').plus,
    netWealth: clean(wealth),
    mustFileTrigger: triggers.length > 0,
  };
  const r = calculateTax(input);
  const used = r.totalIncome > 0;
  useEffect(() => { if (used) track('calculator_used'); }, [used]);
  const hasIncome = r.totalIncome > 0 || r.capitalGainsTax > 0;
  const maxBand = Math.max(1, ...r.bands.map((b) => b.tax));

  const message = `Hello InTaxBD, I used the tax calculator for AY ${TAX_RULES.assessmentYear}. Total income about ${tk(r.totalIncome)}, estimated tax ${tk(r.totalTax)}. Please confirm my exact tax and help me file.`;

  const categories: [TaxpayerCategory, string][] = [
    ['general', 'None of these'], ['womanOrSenior', 'Woman or 65+'], ['disabled', 'Person with disability or third gender'], ['freedomFighter', 'War-wounded freedom fighter or July fighter (gazetted)'],
  ];

  const setHead = (id: string, patch: Partial<HeadState>) => setHeads((h) => ({ ...h, [id]: { ...h[id], ...patch } }));

  // Papers to keep, from the NBR Income Tax Guide 2026-27, pp. 16-18.
  const hasHead = (id: string) => visibleIncome.includes(id);
  const papers = [
    'Your TIN and national ID',
    'Bank statements for the income year',
    ...(hasHead('salary') || hasHead('salaryGovt') ? ['Salary statement (payslip or salary certificate)'] : []),
    ...(hasHead('rent') ? ['Rent agreement or rent receipts, and the bank statement showing rent received', 'City corporation, municipal and land tax receipts', 'Bank loan interest certificate, if you bought or built the property with a loan', 'Property insurance premium receipts'] : []),
    ...(hasHead('agri') ? ['Sharecropping papers, if you share the crop', 'Papers backing your costs, if you claim more than 60% of sales as cost'] : []),
    ...(hasHead('business') ? ['Income statement and balance sheet for the year'] : []),
    ...(hasHead('other') ? ['Bank interest certificate, dividend warrant or share broker statement'] : []),
    ...(hasHead('gains') ? ['Copy of the sale deed or developer agreement', 'Copy of the challan, if tax was paid on the sale'] : []),
    ...(input.investment > 0 ? ['Proof of each investment, for example life insurance premium receipts'] : []),
    ...(input.taxPaid > 0 ? ['Tax deduction certificates (TDS) and payment challans'] : []),
  ];

  const summaryText = [
    `InTaxBD tax estimate, assessment year ${TAX_RULES.assessmentYear}`,
    `Taxable income: ${tk(r.totalIncome)}`,
    `Tax-free limit: ${tk(r.threshold)}`,
    `Tax before rebate: ${tk(r.taxBeforeRebate)}`,
    r.rebate > 0 ? `Investment rebate: ${tk(r.rebate)}` : '',
    r.surcharge > 0 ? `Wealth surcharge: ${tk(r.surcharge)}` : '',
    r.capitalGainsTax > 0 ? `Tax on gold and flat profit: ${tk(r.capitalGainsTax)}` : '',
    `Total tax: ${tk(r.totalTax)}`,
    r.taxPaid > 0 ? `Already paid: ${tk(r.taxPaid)}` : '',
    r.balance > 0 ? `Still to pay: ${tk(r.balance)}` : r.balance < 0 ? `May get back: ${tk(-r.balance)}` : '',
    'This is an estimate. A qualified accountant will confirm your exact tax. www.intaxbd.com',
  ].filter(Boolean).join('\n');
  const copySummary = () => {
    navigator.clipboard?.writeText(summaryText).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 2000); }).catch(() => undefined);
  };

  // One question group per screen. The estimate follows the visitor along the bottom bar.
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const topRef = useRef<HTMLDivElement>(null);
  const go = (n: 1 | 2 | 3 | 4) => {
    setStep(n);
    window.setTimeout(() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
  };
  const start = ContentRepository.getStartingPrice();
  const canContinue = step !== 1 || profiles.length > 0 || showAll;
  const showEstimate = hasIncome || r.belowLimitButTriggered;

  const steps = [
    { n: 1 as const, t: t('calc.s1') },
    { n: 2 as const, t: t('calc.s2') },
    { n: 3 as const, t: t('calc.s3') },
    { n: 4 as const, t: t('calc.s4') },
  ];

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main className="mx-auto max-w-2xl px-5 pb-52 pt-24 sm:px-8 md:pt-36 lg:pb-32">
        <p className="text-sm font-semibold text-leaf-deep">Assessment Year {TAX_RULES.assessmentYear} · Income year {TAX_RULES.incomeYear}</p>
        <h1 className="mt-2 font-display text-[34px] font-semibold leading-[1.05] tracking-tight sm:text-5xl">{t('calc.title')}</h1>
        <p className="mt-3 text-[17px] text-muted">{t('calc.intro')}</p>
        <ul className="mt-4 flex flex-wrap gap-2 text-[13px] font-semibold text-ink" aria-label="Good to know">
          {['Free', 'No sign-up', 'Your answers stay on this device'].map((c) => (
            <li key={c} className="inline-flex items-center gap-1.5 rounded-full bg-leaf/20 px-3 py-1"><Check className="h-3.5 w-3.5 text-leaf-deep" aria-hidden="true" />{c}</li>
          ))}
        </ul>

        {view === 'start' && (
          <section className="pop-in-soft mt-8" aria-labelledby="start-title">
            <h2 id="start-title" className="font-display text-3xl font-semibold tracking-tight">How do you earn money?</h2>
            <p className="mt-2 text-[16px] text-muted">Pick the one that fits you best. You can add more income later.</p>
            <div className="mt-5 grid gap-3">
              <button type="button" onClick={() => setView('quick')} className="group rounded-xl border-2 border-leaf-deep bg-leaf/10 p-5 text-left transition-colors hover:bg-leaf/20">
                <span className="flex items-center justify-between gap-3">
                  <span className="font-display text-2xl font-semibold tracking-tight">I get a salary</span>
                  <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
                <span className="mt-1 block text-[16px] text-muted">Five questions and you see your tax. Best for most employees.</span>
                <span className="mt-3 inline-block rounded-full bg-leaf-deep px-3 py-1 text-[13px] font-semibold text-white">About 1 minute</span>
              </button>
              <button type="button" onClick={() => setView('full')} className="group rounded-xl border-2 border-rule bg-surface p-5 text-left transition-colors hover:border-ink/40">
                <span className="flex items-center justify-between gap-3">
                  <span className="font-display text-2xl font-semibold tracking-tight">I have other income</span>
                  <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
                <span className="mt-1 block text-[16px] text-muted">Rent, business, freelance, farming, interest, or selling gold or a flat. We guide you step by step.</span>
                <span className="mt-3 inline-block rounded-full bg-ink/10 px-3 py-1 text-[13px] font-semibold">About 3 minutes</span>
              </button>
            </div>
            <p className="mt-4 text-[15px] text-muted">Not sure? Pick the first one. You can add more income any time.</p>
            <p className="mt-6 text-[14px] text-muted">{deadlineText}</p>
          </section>
        )}
        {view !== 'start' && (
          <button type="button" onClick={() => setView('start')} className="mt-6 inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Start again
          </button>
        )}
        {view === 'quick' && <QuickTax onFull={() => setView('full')} />}

        {/* Progress: filled up to the current step, earlier steps can be tapped to go back */}
        <div ref={topRef} className={`mt-4 scroll-mt-24 ${view !== 'full' ? 'hidden' : ''}`}>
          <p className="mb-1 text-[13px] font-semibold text-muted">{`Step ${step} of 4`}</p>
          <ol className="grid grid-cols-4 gap-1.5" aria-label="Progress">
            {steps.map((s) => (
              <li key={s.n}>
                <button type="button" disabled={s.n > step} onClick={() => go(s.n)} aria-current={s.n === step ? 'step' : undefined}
                  className="block min-h-[44px] w-full text-left disabled:cursor-default">
                  <span className={`block h-1.5 rounded-full transition-colors ${s.n <= step ? 'bg-leaf-deep' : 'bg-rule'}`} />
                  <span className={`mt-1.5 block text-[12px] font-semibold ${s.n === step ? 'text-ink' : 'text-muted'}`}>{s.n}. {s.t}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        {/* Step 1 */}
        {view === 'full' && step === 1 && (
          <section className="pop-in-soft mt-6">
            <h2 className="font-display text-3xl font-semibold tracking-tight">Where does your money come from?</h2>
            <p className="mt-2 text-[16px] text-muted">Tap everything that is true. You can pick more than one. Not sure? Pick your best guess.</p>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {PROFILES.map((p) => {
                const on = profiles.includes(p.id);
                return (
                  <button key={p.id} type="button" onClick={() => toggleProfile(p.id)} aria-pressed={on}
                    className={`min-h-[64px] rounded-lg border-2 px-3 py-2 text-left text-[15px] font-semibold transition-colors ${on ? 'border-leaf-deep bg-leaf/15' : 'border-rule bg-surface hover:border-ink/40'}`}>
                    {p.label}
                    {p.note && <span className="block text-[12px] font-normal text-muted">{p.note}</span>}
                  </button>
                );
              })}
            </div>

            <p className="mt-8 text-[18px] font-semibold">Does one of these describe you?<Help text="The tax-free amount is higher for women, people 65 or older, people with disability and freedom fighters." /></p>
            <p className="mt-1 text-[14px] text-muted">This only changes how much of your income is tax-free. Most men under 65 pick "None of these".</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {categories.map(([id, label]) => (
                <button key={id} type="button" onClick={() => setCategory(id)} aria-pressed={category === id}
                  className={`min-h-[48px] rounded-lg border-2 px-3 text-[15px] font-semibold transition-colors ${category === id ? 'border-ink bg-ink text-white' : 'border-rule bg-surface hover:border-ink/40'}`}>
                  {label}
                </button>
              ))}
            </div>
            <details className="group mt-4 rounded-xl border border-rule bg-surface" open={firstTime || dependants > 0 || undefined}>
              <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 px-4 text-[16px] font-semibold">
                More about you (optional)
                <Plus className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" aria-hidden="true" />
              </summary>
              <div className="px-4 pb-4">
            <label className="flex min-h-[48px] cursor-pointer items-center gap-3 text-[16px]">
              <input type="checkbox" checked={firstTime} onChange={(e) => setFirstTime(e.target.checked)} className="h-5 w-5 accent-[#6FA832]" />
              This is my first time paying income tax
            </label>
            <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-rule bg-surface p-3">
              <p className="text-[15px] leading-snug">
                <span className="font-semibold">Disabled children or dependants you support</span>
                <span className="block text-[13px] text-muted">Each one adds 50,000 Tk to your tax-free amount.</span>
              </p>
              <div className="inline-flex shrink-0 items-center overflow-hidden rounded-md border border-ink/25" role="group" aria-label="Disabled children or dependants">
                <button type="button" onClick={() => setDependants((d) => Math.max(0, d - 1))} disabled={dependants === 0} aria-label="One fewer" className="grid h-11 w-11 place-items-center text-xl disabled:opacity-40">−</button>
                <span className="grid h-11 w-9 place-items-center text-[17px] font-semibold" aria-live="polite">{dependants}</span>
                <button type="button" onClick={() => setDependants((d) => Math.min(9, d + 1))} aria-label="One more" className="grid h-11 w-11 place-items-center text-xl">+</button>
              </div>
            </div>
              </div>
            </details>
          </section>
        )}

        {/* Step 2 */}
        {view === 'full' && step === 2 && (
          <section className="pop-in-soft mt-6">
            <h2 className="font-display text-3xl font-semibold tracking-tight">Your income this year</h2>
            <p className="mt-2 text-[16px] text-muted">Add what you earned in the income year. Rough numbers are fine.</p>
            {profiles.length === 0 && !showAll && (
              <Notice>Pick at least one option in step 1, or <button type="button" onClick={() => setShowAll(true)} className="font-semibold text-brand underline">show every income type</button>.</Notice>
            )}
            {onlyNone && (
              <Notice good>
                <b>No income means no tax to pay.</b> Your tax-free limit is {tk(r.threshold)}. You can still get a TIN and file a return, which helps with a bank account,
                loan, visa, job or a future business. Tick anything in step 3 that applies to you.
              </Notice>
            )}
            <div className="mt-5 space-y-5">
              {visibleIncome.map((id) => (
                <div key={id}>
                  <HeadCard def={HEADS.find((h) => h.id === id)!} state={heads[id]} set={(patch) => setHead(id, patch)} />
                  {id === 'rent' && (
                    <label className="mt-2 flex min-h-[48px] cursor-pointer items-start gap-3 px-1 text-[15px]">
                      <input type="checkbox" checked={rentCommercial} onChange={(e) => setRentCommercial(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#6FA832]" />
                      This is a shop, office or other business property (a 30% repair allowance applies, instead of 25% for a home)
                    </label>
                  )}
                </div>
              ))}
            </div>
            {profiles.length > 0 && !showAll && (
              <button type="button" onClick={() => setShowAll(true)} className="mt-4 min-h-[44px] text-[15px] font-semibold text-brand underline">
                I have another type of income
              </button>
            )}
            {showAll && (
              <button type="button" onClick={() => setShowAll(false)} className="mt-4 min-h-[44px] text-[15px] font-semibold text-muted underline">
                Show only my income types
              </button>
            )}
          </section>
        )}

        {/* Step 3 */}
        {view === 'full' && step === 3 && (
          <section className="pop-in-soft mt-6">
            <h2 className="font-display text-3xl font-semibold tracking-tight">Ways to pay less</h2>
            <p className="mt-2 text-[16px] text-muted">Optional. Skip anything that does not apply.</p>
            <div className="mt-5 space-y-5">
              {hasIncomeProfile || showAll ? (
                <>
                  <AskCard question="Did you put money into savings, insurance or shares this year?" def={HEADS.find((h) => h.id === 'invest')!} state={heads.invest} set={(p) => setHead('invest', p)} />
                  <AskCard question="Was any tax already cut or paid for you?" def={HEADS.find((h) => h.id === 'paid')!} state={heads.paid} set={(p) => setHead('paid', p)} />
                </>
              ) : (
                <Notice>Add income in step 2 to see investment and tax-paid options.</Notice>
              )}

              <details className="group rounded-xl border border-rule bg-surface" open={triggers.length > 0 || !!wealth || undefined}>
                <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 px-4 font-display text-lg font-semibold tracking-tight sm:px-5">
                  Other things we check (optional)
                  <Plus className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" aria-hidden="true" />
                </summary>
                <div className="space-y-6 px-4 pb-5 sm:px-5">
                  <div>
                    <p className="font-semibold">Do any of these apply to you?<Help text="Even with a low income, owning these can mean you must file a return and pay a minimum tax. This is general guidance. We confirm it for you." /></p>
                    <ul className="mt-1">
                      {TRIGGERS.map((tr, i) => (
                        <li key={tr}>
                          <label className="flex min-h-[48px] cursor-pointer items-center gap-3 py-1 text-[15px]">
                            <input type="checkbox" checked={triggers.includes(i)} onChange={() => setTriggers((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i]))} className="h-5 w-5 shrink-0 accent-[#6FA832]" />
                            {tr}
                          </label>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <label htmlFor="wealth" className="font-semibold">Net wealth (advanced)<Help text="All your assets (land, flats, cars, savings, gold) minus loans. A surcharge only applies above 4 crore Tk. Leave blank if below." /></label>
                    <MoneyInput id="wealth" value={wealth} onChange={setWealth} className="mt-2" />
                    <label className="mt-3 flex min-h-[48px] cursor-pointer items-start gap-3 text-[15px]">
                      <input type="checkbox" checked={bigAssets} onChange={(e) => setBigAssets(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#6FA832]" />
                      I own more than one car, or a house over 8,000 sq ft (this adds a 10% surcharge on your tax, even if your wealth is under 4 crore)
                    </label>
                  </div>
                </div>
              </details>
            </div>
          </section>
        )}

        {/* Step 4: the answer */}
        {view === 'full' && step === 4 && (
          <section className="pop-in-soft mt-6">
            <div className="rounded-xl border border-ink bg-surface p-5 shadow-[5px_5px_0_0_#0E1B33] sm:p-6" aria-live="polite">
              <p className="text-sm text-muted">{t('calc.result')}</p>
              <p className="mt-1 font-display text-[52px] font-semibold leading-none tracking-tight text-brand sm:text-6xl">{tk(r.totalTax)}</p>
              {r.totalTax > 0 && <p className="mt-1 text-sm text-muted">{`About ${tk(r.totalTax / 12)} a month if you set it aside.`}</p>}
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                {!hasIncome && !r.belowLimitButTriggered
                  ? 'Add your income to see your tax.'
                  : r.belowLimitButTriggered
                    ? 'Your income is within the tax-free limit, but what you ticked in step 3 may still mean you need to file. Minimum tax is shown.'
                    : r.mustFile
                      ? 'Your income is above the tax-free limit, so you need to file a return.'
                      : 'Your income is within the tax-free limit. Many people still file to keep a tax certificate.'}
              </p>
              {showEstimate && (
                <div className={`mt-4 rounded-lg p-3 text-[16px] font-semibold ${r.balance > 0 ? 'bg-brand/10 text-brand' : 'bg-leaf/20 text-ink'}`}>
                  {r.balance > 0 ? `You still need to pay ${tk(r.balance)}` : r.balance < 0 ? `You may get back ${tk(-r.balance)}` : 'Nothing more to pay'}
                </div>
              )}
            </div>

            {hasIncome && r.totalIncome > r.threshold && (
              <p className="mt-4 text-[15px] leading-relaxed text-muted">
                {`Your taxable income is ${tk(r.totalIncome)}. The first ${tk(r.threshold)} is tax-free, and the rest is taxed in steps from 10% to 30%.`}
                {r.rebate > 0 ? ` Your investments reduce the tax by ${tk(r.rebate)}.` : ''}
              </p>
            )}
            <details className="group mt-4 rounded-xl border border-rule bg-surface print:hidden">
              <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 px-4 text-[16px] font-semibold">
                Words explained in plain language
                <Plus className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" aria-hidden="true" />
              </summary>
              <dl className="space-y-3 px-4 pb-4 text-[15px] leading-relaxed">
                {GLOSSARY.map(([w, d]) => (
                  <div key={w}><dt className="font-semibold">{w}</dt><dd className="text-muted">{d}</dd></div>
                ))}
              </dl>
            </details>
            <div className="mt-4 flex flex-wrap gap-2 print:hidden">
              <button type="button" onClick={() => window.print()} className="inline-flex min-h-[44px] items-center rounded-lg border-2 border-rule px-4 text-[15px] font-semibold hover:border-ink/40">Print or save as PDF</button>
              <button type="button" onClick={copySummary} className="inline-flex min-h-[44px] items-center rounded-lg border-2 border-rule px-4 text-[15px] font-semibold hover:border-ink/40">{copied ? 'Copied' : 'Copy summary'}</button>
            </div>

            {/* What to do with the number */}
            <div className="on-dark mt-5 rounded-xl bg-night p-5 text-white sm:p-6">
              <h2 className="font-display text-2xl font-semibold leading-tight tracking-tight">Want us to file it for you?</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-white/70">
                <span>We confirm your exact tax and file within 48 hours.</span> <span>{`Fees start from ${start.amount} for ${start.audience}.`}</span>
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <Button variant="accent" href={`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`}>
                  <MessageCircle className="h-5 w-5" aria-hidden="true" /> {t('calc.expert')}
                </Button>
                <Button variant="light" href={contact.phoneHref}>
                  <Phone className="h-4 w-4" aria-hidden="true" /> Call
                </Button>
              </div>
            </div>

            {r.extraRebateAvailable > 0 && (
              <p className="mt-5 flex items-start gap-2.5 rounded-lg bg-leaf/15 p-3 text-[14px] leading-snug">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-leaf-deep" aria-hidden="true" />
                <span>Invest about <b>{tk(r.extraRebateAvailable / TAX_RULES.rebate.investmentRate)}</b> more in approved savings and your tax could drop by up to <b>{tk(r.extraRebateAvailable)}</b>.</span>
              </p>
            )}
            {(visibleIncome.includes('salary') || visibleIncome.includes('salaryGovt')) && input.taxPaid === 0 && input.salary + (input.salaryGovt ?? 0) > r.threshold && (
              <p className="mt-3 text-[13px] text-muted">Tip: tax is often already cut from salary. Add it under "Tax you already paid" so you do not pay twice.</p>
            )}

            {/* The working, tucked away so the answer stays clear */}
            <details className="group mt-5 rounded-xl border border-rule bg-surface">
              <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 px-4 font-display text-lg font-semibold tracking-tight sm:px-5">
                See how we worked this out
                <Plus className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" aria-hidden="true" />
              </summary>
              <div className="px-4 pb-5 sm:px-5">
                <dl className="space-y-2 text-[15px]">
                  <Row label="Taxable income" value={tk(r.totalIncome)} />
                  {r.salaryExempt > 0 && <Row label="Salary part not taxed" value={`− ${tk(r.salaryExempt)}`} muted />}
                  {r.agriExempt > 0 && <Row label="Farming income tax-free (up to 5 lakh Tk)" value={`− ${tk(r.agriExempt)}`} muted />}
                  <Row label="Tax-free limit" value={tk(r.threshold)} muted />
                  <Row label="Tax on slabs" value={tk(r.taxBeforeRebate)} />
                  {r.rebate > 0 && <Row label="Investment rebate" value={`− ${tk(r.rebate)}`} good />}
                  {r.minimumApplied && <Row label="Minimum tax applied" value={tk(r.taxAfterRebate)} />}
                  {r.capitalGainsTax > 0 && <Row label="Tax on gold and flat profit (5% and 15%)" value={`+ ${tk(r.capitalGainsTax)}`} />}
                  {r.surcharge > 0 && <Row label={`Wealth surcharge (${r.surchargeRate * 100}%)`} value={`+ ${tk(r.surcharge)}`} />}
                  <Row label={t('calc.total')} value={tk(r.totalTax)} bold />
                  {r.taxPaid > 0 && <Row label="Already paid" value={`− ${tk(r.taxPaid)}`} muted />}
                </dl>
                {r.bands.some((b) => b.amount > 0) && (
                  <div className="mt-5 border-t border-rule pt-4">
                    <p className="text-sm font-semibold">How your tax builds up</p>
                    <ul className="mt-3 space-y-3">
                      {r.bands.filter((b) => b.amount > 0).map((b) => (
                        <li key={b.label}>
                          <div className="flex justify-between gap-3 text-[13px]">
                            <span className="min-w-0 text-muted">{(b.rate * 100).toFixed(0)}% on {tk(b.amount)}</span>
                            <span className="shrink-0 font-semibold">{tk(b.tax)}</span>
                          </div>
                          <div className="mt-1 h-2 overflow-hidden rounded-full bg-rule">
                            <div className="h-full rounded-full bg-leaf-deep transition-[width] duration-500 ease-out motion-reduce:transition-none" style={{ width: `${(b.tax / maxBand) * 100}%` }} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </details>

            {hasIncome && (
              <div className="mt-5 rounded-xl bg-leaf/10 p-4">
                <p className="font-display text-lg font-semibold tracking-tight">Papers to keep ready</p>
                <ul className="mt-2 space-y-1 text-[15px]">
                  {papers.map((p) => <li key={p} className="flex gap-2"><span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-leaf-deep" aria-hidden="true" />{p}</li>)}
                </ul>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1">
              <button type="button" onClick={() => go(1)} className="inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-brand underline">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Change my answers
              </button>
              <button type="button" onClick={() => { reset(); go(1); }} className="inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-muted hover:text-ink">
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Start over
              </button>
            </div>

            <p className="mt-4 flex items-start gap-2.5 text-[13px] leading-relaxed text-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                An estimate for common cases. It does not cover company tax, partnership shares, foreign income or special exemptions.
                Rates can change with each Finance Act. A qualified accountant will confirm your exact tax.
              </span>
            </p>

            <h2 className="mt-12 font-display text-2xl font-semibold tracking-tight">{t('calc.next')}</h2>
            <ol className="mt-4 grid gap-3">
              {[
                ['Send your papers', 'Photos or PDFs on WhatsApp are fine.'],
                ['We confirm your exact tax', 'A qualified accountant checks every figure and shows you before filing.'],
                ['We file within 48 hours', 'We submit to the NBR and send your acknowledgement receipt.'],
              ].map(([a, b], i) => (
                <li key={a} className="flex gap-3 rounded-xl border border-rule bg-surface p-4">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-leaf font-bold text-ink">{i + 1}</span>
                  <span><span className="block font-semibold">{a}</span><span className="block text-[14px] text-muted">{b}</span></span>
                </li>
              ))}
            </ol>

            <div className="mt-12"><Glossary /></div>
            <NbrNews className="mt-12 border-t border-rule pt-10" />
          </section>
        )}
      </main>

      {/* Steps 1 to 3: the estimate and the next move stay in reach */}
      {view === 'full' && step < 4 && (
        <div data-bottom-bar className="fixed inset-x-3 bottom-[calc(84px+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-2xl items-center justify-between gap-3 rounded-2xl bg-ink px-4 py-3 text-white shadow-lg lg:bottom-5">
          <div className="min-w-0" aria-live="polite">
            {step === 1 || !showEstimate ? (
              <span className="block text-[14px] leading-snug text-white/80">{step === 1 ? 'Pick what fits you, then continue.' : 'Add your income to see your tax.'}</span>
            ) : (
              <>
                <span className="block text-[12px] text-white/70">Your tax so far</span>
                <span className="block font-display text-2xl font-semibold leading-tight text-leaf">{tk(r.totalTax)}</span>
              </>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {step > 1 && (
              <button type="button" onClick={() => go((step - 1) as 1 | 2 | 3)} aria-label="Back" className="grid h-11 w-11 place-items-center rounded-full bg-white/10 hover:bg-white/20">
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
            <button type="button" disabled={!canContinue} onClick={() => go((step + 1) as 2 | 3 | 4)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-leaf px-5 text-[15px] font-semibold text-ink disabled:opacity-40">
              {step === 3 ? 'See my tax' : 'Continue'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <TabBar active="calc" waText={message} />

      <ChatBubble hide={step < 4} title="Not sure about your numbers?" body="Send us what you have. We will work it out with you." waText={message} />
    </div>
  );
};

// A yes / no question that opens the full card only when the answer is yes.
const AskCard: React.FC<{ question: string; def: HeadDef; state: HeadState; set: (p: Partial<HeadState>) => void }> = ({ question, def, state, set }) => {
  const has = headTotals(def, state).plus > 0;
  const [open, setOpen] = useState(has);
  const show = open || has;
  const clear = () => { set(emptyHead(def)); setOpen(false); };
  return (
    <div className="rounded-xl border border-rule bg-surface p-4 sm:p-5">
      <p className="font-display text-lg font-semibold leading-snug tracking-tight">{question}</p>
      {!show ? (
        <div className="mt-3 flex gap-2">
          <button type="button" onClick={() => setOpen(true)} className="min-h-[44px] rounded-lg border-2 border-rule bg-surface px-4 text-[15px] font-semibold hover:border-ink/40">Yes, add it</button>
          <span className="inline-flex min-h-[44px] items-center rounded-lg border-2 border-ink bg-ink px-4 text-[15px] font-semibold text-white">No or not sure</span>
        </div>
      ) : (
        <div className="mt-3">
          <HeadCard def={def} state={state} set={set} />
          <button type="button" onClick={clear} className="mt-2 min-h-[44px] text-[14px] font-semibold text-muted underline">I do not have this</button>
        </div>
      )}
    </div>
  );
};

const GLOSSARY: [string, string][] = [
  ['Tax-free limit', 'The part of your yearly income that is not taxed at all.'],
  ['Rebate', 'A discount on your tax when you save or invest in approved things, such as DPS, savings certificates or life insurance.'],
  ['TIN', 'Your Taxpayer Identification Number. Every person who files needs one.'],
  ['TDS', 'Tax that your employer or bank cuts before paying you. It counts as tax you already paid.'],
  ['Return', 'The yearly form you send to the tax office to show your income and tax.'],
];

const Notice: React.FC<{ good?: boolean; children: React.ReactNode }> = ({ good, children }) => (
  <p className={`mt-3 rounded-lg border p-3.5 text-[15px] leading-relaxed ${good ? 'border-leaf/60 bg-leaf/10' : 'border-rule bg-surface text-muted'}`}>{children}</p>
);

const Help: React.FC<{ text: string }> = ({ text }) => {
  const [open, setOpen] = useState(false);
  return (
    <span className="inline">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="What does this mean?" className="ml-1.5 inline-grid h-6 w-6 translate-y-1 place-items-center rounded-full text-brand">
        <HelpCircle className="h-[18px] w-[18px]" aria-hidden="true" />
      </button>
      {open && <span className="mt-1.5 block rounded-md bg-brand/10 p-2.5 text-[13px] font-normal leading-snug text-ink">{text}</span>}
    </span>
  );
};

const MoneyInput: React.FC<{ id: string; value: string; onChange: (v: string) => void; className?: string; placeholder?: string; label?: string }> = ({ id, value, onChange, className = '', placeholder = '0', label }) => (
  <div className={`relative ${className}`}>
    <input id={id} aria-label={label} type="text" inputMode="numeric" autoComplete="off" placeholder={placeholder} value={fmt(value)} onChange={(e) => onChange(e.target.value)}
      className="block w-full min-w-0 rounded-md border border-ink/25 bg-surface py-3 pl-4 pr-12 text-[18px] outline-none focus:border-brand" />
    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted">Tk</span>
  </div>
);

const PeriodToggle: React.FC<{ value: Period; onChange: (p: Period) => void }> = ({ value, onChange }) => (
  <div className="inline-flex shrink-0 overflow-hidden rounded-md border border-ink/25 text-[13px] font-semibold" role="group" aria-label="Per month or per year">
    {(['month', 'year'] as Period[]).map((p) => (
      <button key={p} type="button" onClick={() => onChange(p)} aria-pressed={value === p}
        className={`min-h-[36px] px-2.5 ${value === p ? 'bg-ink text-white' : 'bg-surface text-ink'}`}>
        {p === 'month' ? 'Monthly' : 'Yearly'}
      </button>
    ))}
  </div>
);

const HeadCard: React.FC<{ def: HeadDef; state: HeadState; set: (p: Partial<HeadState>) => void }> = ({ def, state, set }) => {
  const t = headTotals(def, state);
  const net = def.hasCosts ? t.plus - t.minus : t.plus;
  const setLine = (id: string, patch: Partial<{ v: string; p: Period }>) => set({ lines: { ...state.lines, [id]: { ...state.lines[id], ...patch } } });
  const setExtra = (id: string, patch: Partial<Extra>) => set({ extras: state.extras.map((x) => (x.id === id ? { ...x, ...patch } : x)) });

  const renderLine = (l: LineDef) => (
    <div key={l.id}>
      <label htmlFor={`${def.id}-${l.id}`} className="block text-[15px] font-semibold">
        {l.label}{l.sign === -1 && <span className="ml-1.5 rounded bg-ink/10 px-1.5 py-0.5 text-[11px] font-bold text-ink/70">minus</span>}
      </label>
      {l.help && <p className="text-[13px] text-muted">{l.help}</p>}
      <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center">
        <MoneyInput id={`${def.id}-${l.id}`} value={state.lines[l.id].v} onChange={(v) => setLine(l.id, { v })} className="min-w-0 flex-1" />
        <PeriodToggle value={state.lines[l.id].p} onChange={(p) => setLine(l.id, { p })} />
      </div>
      {state.lines[l.id].p === 'month' && clean(state.lines[l.id].v) > 0 && (
        <p className="mt-1 text-[13px] text-muted">{fmt(state.lines[l.id].v)} × 12 = {tk(clean(state.lines[l.id].v) * 12)} a year</p>
      )}
    </div>
  );
  const extraLines = def.lines.filter((l) => def.totalExtras?.includes(l.id));
  const basicEntered = !def.requiredLine || (state.mode === 'total' ? clean(state.total) > 0 : clean(state.lines[def.requiredLine.id]?.v ?? '') > 0);
  const extrasSum = state.mode === 'total' ? t.plus - clean(state.total) * (state.period === 'month' ? 12 : 1) : 0;

  return (
    <div className="rounded-xl border border-rule bg-surface p-4 sm:p-5">
      <h3 className="font-display text-xl font-semibold tracking-tight">{def.title}</h3>
      <p className="text-[14px] text-muted">{def.intro}</p>
      {def.notTaxed && (
        <p className="mt-2 flex items-start gap-2 rounded-lg bg-leaf/10 p-3 text-[14px] leading-snug">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-leaf-deep" aria-hidden="true" />
          {def.notTaxed}
        </p>
      )}

      {state.mode === 'total' ? (
        <div className="mt-4">
          <label className="block text-[15px] font-semibold">{def.totalLabel}<Help text={def.totalHelp} /></label>
          <div className="mt-1.5 flex flex-col gap-2 sm:flex-row sm:items-center">
            <MoneyInput id={`${def.id}-total`} label={def.totalLabel} value={state.total} onChange={(v) => set({ total: v })} className="min-w-0 flex-1" />
            <PeriodToggle value={state.period} onChange={(p) => set({ period: p })} />
          </div>
          <p className="mt-1.5 text-[13px] text-muted">{def.example}</p>
          {extraLines.length > 0 && (
            <div className="mt-4 space-y-3.5 border-t border-rule pt-4">
              <p className="text-[14px] font-semibold text-muted">Also add, if you get them (not in the total above)</p>
              {extraLines.map(renderLine)}
            </div>
          )}
          <button type="button" onClick={() => set({ mode: 'items' })} className="mt-1 min-h-[44px] text-[14px] font-semibold text-brand underline">Not sure of the total? Break it down</button>
        </div>
      ) : (
        <div className="mt-4 space-y-3.5">
          {def.lines.map(renderLine)}

          {state.extras.map((x) => (
            <div key={x.id} className="rounded-lg border border-dashed border-ink/30 p-3">
              <div className="flex items-center gap-2">
                <input type="text" value={x.label} onChange={(e) => setExtra(x.id, { label: e.target.value })} placeholder="What is it?" aria-label="Item name"
                  className="min-w-0 flex-1 rounded-md border border-ink/25 bg-surface px-3 py-2.5 text-[16px] outline-none focus:border-brand" />
                <button type="button" onClick={() => set({ extras: state.extras.filter((e) => e.id !== x.id) })} aria-label="Remove this item" className="grid h-10 w-10 shrink-0 place-items-center rounded-md text-muted hover:bg-ink/5">
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              {def.hasCosts && (
                <div className="mt-2 inline-flex overflow-hidden rounded-md border border-ink/25 text-[13px] font-semibold" role="group" aria-label="Adds or subtracts">
                  {([[1, 'Adds to income'], [-1, 'Is a cost']] as const).map(([sg, label]) => (
                    <button key={sg} type="button" onClick={() => setExtra(x.id, { sign: sg })} aria-pressed={x.sign === sg}
                      className={`min-h-[34px] px-2.5 ${x.sign === sg ? 'bg-ink text-white' : 'bg-surface'}`}>{label}</button>
                  ))}
                </div>
              )}
              <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
                <MoneyInput id={`${def.id}-${x.id}`} label={x.label || 'Amount'} value={x.v} onChange={(v) => setExtra(x.id, { v })} className="min-w-0 flex-1" />
                <PeriodToggle value={x.p} onChange={(p) => setExtra(x.id, { p })} />
              </div>
            </div>
          ))}

          {!def.itemsOnly && <button type="button" onClick={() => set({ mode: 'total' })} className="block min-h-[44px] text-[14px] font-semibold text-muted underline">Back to one total</button>}
          <button type="button" onClick={() => set({ extras: [...state.extras, { id: uid(), label: '', v: '', p: def.defaultPeriod, sign: def.hasCosts ? -1 : 1 }] })}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-brand">
            <Plus className="h-4 w-4" aria-hidden="true" /> {def.addLabel}
          </button>
        </div>
      )}

      {def.requiredLine && t.plus > 0 && !basicEntered && (
        <p role="alert" className="mt-4 rounded-md border border-ink/20 bg-surface px-3 py-2 text-[14px] font-semibold">{def.requiredLine.hint}</p>
      )}

      {net !== 0 && (
        <p className="mt-4 rounded-md bg-leaf/15 px-3 py-2 text-[15px] font-semibold">
          {def.hasCosts && t.minus > 0 ? `${tk(t.plus)} − ${tk(t.minus)} = ` : state.mode === 'items' ? 'Sum: ' : state.period === 'month' && state.mode === 'total' && extrasSum === 0 ? `${tk(clean(state.total))} × 12 = ` : 'Yearly total: '}
          {tk(net)}{def.hasCosts && net < 0 ? ' (a loss counts as zero)' : ''}
        </p>
      )}
      {def.tip && <p className="mt-3 flex items-start gap-2 text-[13px] text-muted"><Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />{def.tip}</p>}
    </div>
  );
};

const GLOSS: [string, string][] = [
  ['Tax-free limit', 'The part of your yearly income that is not taxed at all. Tax starts only on income above it.'],
  ['Slab', 'Income is taxed in steps. Each step has its own rate, so only the part inside a step is taxed at that rate.'],
  ['TDS', 'Tax Deducted at Source. Your employer or bank cuts it before paying you. It counts as tax you already paid.'],
  ['Advance tax', 'Tax you pay during the year before you file. It is also deducted from what you owe.'],
  ['Rebate', 'A reduction on your tax for investing in approved savings.'],
  ['Minimum tax', 'The least tax a person above the limit must pay, even if the slabs give a smaller number.'],
  ['TIN', 'Taxpayer Identification Number. You need one to file a return. We can help you get it.'],
  ['Assessment year', 'The year in which you file. It follows the income year, which is the year you earned the money.'],
];

const Glossary: React.FC = () => (
  <section>
    <h2 className="font-display text-2xl font-semibold tracking-tight">Words explained</h2>
    <div className="mt-3 divide-y divide-rule rounded-xl border border-rule bg-surface">
      {GLOSS.map(([t, d]) => (
        <details key={t} className="group px-4">
          <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 text-[16px] font-semibold">
            {t}<Plus className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" aria-hidden="true" />
          </summary>
          <p className="pb-4 text-[15px] text-muted">{d}</p>
        </details>
      ))}
    </div>
  </section>
);

const Row: React.FC<{ label: string; value: string; bold?: boolean; muted?: boolean; good?: boolean }> = ({ label, value, bold, muted, good }) => (
  <div className={`flex items-baseline justify-between gap-3 ${bold ? 'border-t border-rule pt-2 text-[17px] font-bold' : ''} ${muted ? 'text-muted' : ''} ${good ? 'text-leaf-deep' : ''}`}>
    <dt className="min-w-0">{label}</dt>
    <dd className="shrink-0 font-semibold">{value}</dd>
  </div>
);

export default Calculator;
