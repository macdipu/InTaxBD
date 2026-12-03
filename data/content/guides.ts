import { TAX_RULES } from '../../domain/tax/bangladeshTax';

// Plain-language guides, in English. Bangla comes from presentation/i18n/bn.ts (keys are the exact English text).
// Numbers come from TAX_RULES, so the guides and the calculator always agree.

// Individual return deadline, set by the site owner. Lives here so the build step can read it without the app's asset imports.
export const DEADLINE = { date: '2026-12-31', label: '31 December 2026' };

export type Block = { p: string } | { ul: string[] } | { note: string };

export interface Guide {
  id: string;
  title: string;
  summary: string;
  blocks: Block[];
}

const lakh = (v: number) => {
  const s = Math.round(v).toLocaleString('en-IN');
  return `Tk ${s}`;
};

export const getGuides = (deadlineLabel: string): Guide[] => {
  const t = TAX_RULES.threshold;
  const slabLines = [
    `Tax-free: the first ${lakh(t.general)} for most people`,
    ...TAX_RULES.bands.map((b) =>
      b.width === null ? `${Math.round(b.rate * 100)}% on the rest` : `${Math.round(b.rate * 100)}% on the next ${lakh(b.width)}`,
    ),
  ];

  return [
    {
      id: 'who-must-file',
      title: 'Who must file an income tax return in Bangladesh?',
      summary: 'Income is not the only reason. Owning certain things can also mean you must file.',
      blocks: [
        { p: 'You generally need to file a return if any of these is true:' },
        {
          ul: [
            `Your taxable income is above the tax-free limit: ${lakh(t.general)} for most people, ${lakh(t.womanOrSenior)} for women and people aged 65 or more, ${lakh(t.disabled)} for people with disability and freedom fighters`,
            'You own a car or jeep',
            'You have a trade licence',
            'You own a house or flat in a city corporation area',
            'You are a member of a professional body such as doctors, lawyers, engineers or accountants',
          ],
        },
        { p: 'Many people with a low income file anyway, because a tax certificate helps with a bank loan, visa, tender or business.' },
        { note: 'This is general guidance. We confirm it for your own case.' },
      ],
    },
    {
      id: 'what-is-a-tin',
      title: 'What is a TIN and why do you need one?',
      summary: 'The Taxpayer Identification Number is your number with the NBR.',
      blocks: [
        { p: 'A TIN (Taxpayer Identification Number) is the number the NBR uses to identify you as a taxpayer. You need one to file an income tax return.' },
        { p: 'Many people also need a TIN certificate for a bank account, loan, visa, job or a future business.' },
        {
          ul: [
            'Get a TIN once. It stays with you',
            'File a return every year, even when you owe no tax',
            'Keep your acknowledgement receipt and tax certificate safe',
          ],
        },
        { note: 'No TIN yet? Message us and we will guide you.' },
      ],
    },
    {
      id: 'tax-slabs',
      title: `Income tax slabs for assessment year ${TAX_RULES.assessmentYear}, explained`,
      summary: 'Income is taxed in steps. Only the part inside a step is taxed at that step’s rate.',
      blocks: [
        { p: 'Here is how our calculator works out tax for an individual, based on the Income Tax Act 2023 as amended:' },
        { ul: slabLines },
        { p: `If your income is above the tax-free limit, a minimum tax applies even when the slabs give a smaller number: ${lakh(TAX_RULES.minimumTax)}, or ${lakh(TAX_RULES.minimumTaxFirstTime)} if it is your first time.` },
        { p: 'Money you invest in approved savings can give you a rebate on your tax.' },
        { note: 'Rates can change with each Finance Act. Use the free calculator for an estimate, and we confirm your exact tax.' },
      ],
    },
    {
      id: 'late-filing',
      title: 'What happens if you file late?',
      summary: `The date for individual returns this year is ${deadlineLabel}.`,
      blocks: [
        { p: `The date for individual returns this year is ${deadlineLabel}. Filing after it can cost you:` },
        {
          ul: [
            'A penalty',
            'Interest on the tax you owe',
            'Trouble getting government services that need a tax certificate',
          ],
        },
        { p: 'If the date has passed, file as soon as you can. Every extra day can add to the cost.' },
        { note: 'We can still help after the date. Send us your documents on WhatsApp.' },
      ],
    },
    {
      id: 'freelancers-and-nrbs',
      title: 'Tax for freelancers and Non-Resident Bangladeshis',
      summary: 'Money from abroad needs to be declared the right way.',
      blocks: [
        { p: 'If you earn from abroad as a freelancer, or you are a Non-Resident Bangladeshi (NRB), you may need to declare foreign remittance and report your assets.' },
        { p: 'Done correctly, this can help you get the legal tax exemptions you are entitled to.' },
        {
          ul: [
            'Bank statements and remittance records',
            'Details of investments and assets',
            'Your TIN, if you have one, and your NID and photo',
          ],
        },
        { note: 'We prepare the declaration for you and show you every figure before filing.' },
      ],
    },
  ];
};
