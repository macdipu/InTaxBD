// Portraits are pre-shrunk to display sizes: browsers shrink the full-size originals badly (white specks in hair and beards).
import reyad176 from '@/assets/jpg/reyad-chowdhury-176.jpg';
import reyad264 from '@/assets/jpg/reyad-chowdhury-264.jpg';
import reyad352 from '@/assets/jpg/reyad-chowdhury-352.jpg';
import reyad528 from '@/assets/jpg/reyad-chowdhury-528.jpg';
import saddam176 from '@/assets/jpg/saddam-hossain-176.jpg';
import saddam264 from '@/assets/jpg/saddam-hossain-264.jpg';
import saddam352 from '@/assets/jpg/saddam-hossain-352.jpg';
import saddam528 from '@/assets/jpg/saddam-hossain-528.jpg';
import { ServiceItem, PricingTier, StartingPrice, PackageType, PackageLevel, PackageFeature, HowItWorksStep, DocRequirement, FaqItem, Stat, TeamMember } from '../../domain/entities/models';
import { getGuides as buildGuides, DEADLINE, Guide } from '../content/guides';

// Specialized services, grouped so the long list reads as four short ones.
const SPECIAL_GROUPS: { label: string; items: string[] }[] = [
  {
    label: 'Tax advisory',
    items: ['Freelancer income tax', 'Investment & asset disclosure', 'Tax certificate support', 'Tax planning', 'Rebate planning', 'Tax due diligence & review'],
  },
  {
    label: 'VAT & company compliance',
    items: ['Company registration', 'RJSC return', 'VAT return', 'WHT/VAT computation & return'],
  },
  {
    label: 'Accounting & finance',
    items: ['Accounting & bookkeeping', 'Financial statements preparation', 'Payroll management', 'Business & asset valuation'],
  },
  {
    label: 'Audit, controls & training',
    items: ['Internal audit & process development', 'Interim review & internal audit', 'Internal control outsourcing', 'SOP development', 'Training on tax, VAT & regulatory compliance'],
  },
];

// This repository acts as the single source of truth for content, 
// adhering to the "Clean Architecture" data layer principle.

export const ContentRepository = {
  getHeroStats: (): Stat[] => [
    { id: '1', value: '48h', label: 'Processing', description: 'To prepare your return once documents arrive' },
    { id: '2', value: '500+', label: 'Clients', description: 'Individuals and businesses filed for' },
    { id: '3', value: 'Expert', label: 'Team', description: 'CA professionals, Income Tax Practitioners (ITP), tax lawyers and accountants' },
    { id: '4', value: '100%', label: 'Compliance', description: 'Filed in line with the Income Tax Act 2023' },
  ],

  getServices: (): ServiceItem[] => [
    {
      id: 'individual',
      title: 'Individual Tax Return',
      iconName: 'User',
      description: ['Salaried employees', 'Professionals', 'NRBs (Non-Resident Bangladeshis)'],
    },
    {
      id: 'business',
      title: 'Business Tax Services',
      iconName: 'Building',
      description: ['Proprietorship', 'Partnership firms', 'Company', 'Financial statements review'],
    },
    {
      id: 'special',
      title: 'Specialized Services',
      iconName: 'Briefcase',
      description: SPECIAL_GROUPS.flatMap((g) => g.items),
      groups: SPECIAL_GROUPS,
    },
  ],

  getAdditionalServices: (): string[] => ['regulatory compliance', 'audit support'],

  // Bangladesh income year runs 1 July to 30 June. Returns for an income year are
  // filed from the following July, so the year rolls over automatically each 1 July.
  // e.g. any date from 1 July 2026 to 30 June 2027 gives:
  //   Income Year 01 July 2025 to 30 June 2026, Assessment Year 2026-2027
  getTaxYear: (today: Date = new Date()) => {
    const y = today.getFullYear();
    const assessmentStart = today.getMonth() >= 6 ? y : y - 1; // month 6 = July
    return {
      assessmentYear: `${assessmentStart}-${assessmentStart + 1}`,
      incomeYear: `01 July ${assessmentStart - 1} to 30 June ${assessmentStart}`,
    };
  },

  getContact: () => ({
    phoneDisplay: '01717170575',
    phoneHref: 'tel:01717170575',
    whatsappNumber: '8801717170575',
    email: 'intaxbd.ca@gmail.com',
    website: 'www.intaxbd.com',
    websiteHref: 'https://www.intaxbd.com',
    facebookHref: 'https://www.facebook.com/intaxbd',
  }),

  // Individual return deadline, set by the site owner. The NBR feed overrides it if a notice states a date.
  getDeadline: () => DEADLINE,

  // The only public price. Change it here and it updates everywhere on the page.
  // Everything else is quoted per client, by income and the work involved.
  getStartingPrice: (): StartingPrice => ({ amount: '500 Tk', audience: 'existing TIN holders' }),

  // Income bands people pick to tell us their range. No fees attached.
  getPricing: (): PricingTier[] => [
    { id: 'p1', label: 'Below 4,00,000 Tk', startFrom: '500 Tk' },
    { id: 'p2', label: '4–10 lacs Tk', startFrom: '1,000 Tk' },
    { id: 'p3', label: '10–25 lacs Tk' },
    { id: 'p4', label: '25–40 lacs Tk' },
    { id: 'p5', label: '40–60 lacs Tk' },
    { id: 'p6', label: '60 lacs–1 crore Tk' },
    { id: 'p7', label: 'More than 1 crore Tk' },
  ],

  getProcessSteps: (): HowItWorksStep[] => [
    { id: 's1', stepNumber: '01', title: 'Get in touch', description: 'Call, WhatsApp us, or send the form below.' },
    { id: 's2', stepNumber: '02', title: 'Send your documents', description: 'Photos or PDFs on WhatsApp or email are fine.' },
    { id: 's3', stepNumber: '03', title: 'We review and calculate', description: 'A qualified accountant prepares your return and works out the tax.' },
    { id: 's4', stepNumber: '04', title: 'You confirm the figures', description: 'We show you the numbers. Nothing is filed until you approve.' },
    { id: 's5', stepNumber: '05', title: 'We submit to the NBR', description: 'Your return is filed and you get the acknowledgement receipt.' },
    { id: 's6', stepNumber: '06', title: 'Support after filing', description: 'Help with tax certificates or notices, all year.' },
  ],

  getDocuments: (): DocRequirement[] => [
    {
      id: 'all',
      category: 'For All Clients',
      whoFor: 'Everyone needs these',
      items: ['Bank statements', 'Investment documents', 'Loan & gift documents', 'Other income details'],
    },
    {
      id: 'employees',
      category: 'Employees',
      whoFor: 'Only if you have a job',
      items: ['Salary certificate'],
    },
    {
      id: 'business',
      category: 'Business Owners',
      whoFor: 'Only if you run a business',
      items: ['Income & expense statement', 'Bank statement'],
    },
    {
      id: 'new',
      category: 'New Clients',
      whoFor: 'Only if this is your first time with us',
      items: ['Last year tax return', 'TIN certificate', 'NID & photo'],
    },
    {
      id: 'additional',
      category: 'Additional',
      whoFor: 'Only if they apply to you',
      items: ['TDS certificates', 'Advance tax challan', 'Inherited property documents'],
    },
  ],

  getFaq: (): FaqItem[] => [
    { 
      id: 'f1', 
      question: 'Who needs to file income tax return in Bangladesh?', 
      answer: 'Generally, if you have a taxable income above the threshold (Tk 4,00,000 for general individuals), own a car, have a trade license, or own specific assets, you must file a return.' 
    },
    {
      id: 'f1b',
      question: 'How much does it cost?',
      answer: 'It starts from 500 Tk for existing TIN holders. Your exact fee depends on your income and the work involved, so message us your income range and we will confirm a fixed fee before we start. Fees exclude VAT.'
    },
    {
      id: 'f2',
      question: 'What happens if I file late?',
      answer: 'Late filing can result in penalties, interest on tax payable, and inability to access certain government services requiring a tax certificate.' 
    },
    { 
      id: 'f3', 
      question: 'Is it safe to send my documents online?', 
      answer: 'We use secure, encrypted channels for document transfer and ensure your data is handled with strict confidentiality.' 
    },
    { 
      id: 'f4', 
      question: 'Do you handle freelancers and NRBs?', 
      answer: 'Yes, we specialize in foreign remittance declaration for freelancers and NRBs to ensure you get legal tax exemptions.' 
    },
    { 
      id: 'f5', 
      question: 'Who sees my financial information?', 
      answer: 'Your financial data is strictly confidential and shared only with the NBR for filing purposes.' 
    },
    { 
      id: 'f6', 
      question: 'How long does it take?', 
      answer: 'Typically, we prepare your return within 48 hours of receiving all necessary documents.' 
    },
    { 
      id: 'f7', 
      question: 'What do I get after filing?', 
      answer: 'We provide the acknowledgment receipt immediately and help you with tax clearance certificates or audit notices if they arise.' 
    },
  ],

  // Other named team members, shown beside the leader under "The people behind InTaxBD".
  getTeamMembers: (): TeamMember[] => [
    {
      name: 'Md Saddam Hossain',
      role: 'Partner',
      qualifications: [
        'Income Tax Practitioner (ITP), certified by the NBR',
        'MBA & BBA (Finance, University of Dhaka)',
        'LLB, National University',
        'CACC, M. Shahidul Islam & Co. (Professional Level in progress)',
      ],
      photo: saddam528,
      photoSrcSet: `${saddam176} 176w, ${saddam264} 264w, ${saddam352} 352w, ${saddam528} 528w`,
      bio: [
        'Md Saddam Hossain is a seasoned Tax, VAT, and Corporate Consultant with over five years of practical experience helping businesses and individuals navigate complex regulatory landscapes. Certified as an Income Tax Practitioner (ITP) by the National Board of Revenue (NBR), he specializes in comprehensive tax planning, VAT compliance, and Registrar of Joint Stock Companies and Firms (RJSC) affairs.',
        'Saddam holds both a BBA and an MBA in Finance from the University of Dhaka, alongside an LLB from National University, a multidisciplinary background that bridges financial acumen with legal precision. Further strengthening his accounting and auditing expertise, he completed his Chartered Accountancy Course (CACC) at M. Shahidul Islam & Co., having cleared the Certificate Level and currently advancing through the Professional Level.',
      ],
    },
  ],

  getNoticeFaq: (): FaqItem[] => [
    { id: 'n1', question: 'I got a notice from the NBR. What should I do first?', answer: 'Do not ignore it. Notices carry a deadline. Send us a photo of the notice on WhatsApp as soon as you get it, so we have time to read it and prepare your reply.' },
    { id: 'n2', question: 'What do I need to send you?', answer: 'The notice itself, your TIN, your last return if you have it, and any papers the notice mentions. If you are missing something, send what you have and we will tell you what else is needed.' },
    { id: 'n3', question: 'How much does it cost?', answer: 'After we read your notice, we tell you whether the first review is free. If you want us to handle it, the fee depends on the notice and the work needed, and we give you a fixed fee before we start any work.' },
    { id: 'n4', question: 'Will you explain the notice in simple words?', answer: 'Yes. We explain what the NBR is asking, what it means for you and what the options are, in Bangla or English.' },
  ],

  // Packages: pick a client type, then a level. Only add a price under `from` when you want one shown.
  // Anything without a price is quoted on WhatsApp.
  getPackageTypes: (): PackageType[] => [
    {
      id: 'salaried',
      label: 'Salaried or TIN holder',
      blurb: 'Employees and professionals with a salary or simple income',
      extras: ['Salary certificate and payslip review', 'Rebate planning for your savings'],
      extraFrom: { 'Salary certificate and payslip review': 2, 'Rebate planning for your savings': 2 },
      from: { basic: '500 Tk' },
    },
    {
      id: 'freelancer',
      label: 'Freelancer or NRB',
      blurb: 'Income from abroad, remittance and foreign assets',
      extras: ['Foreign remittance declaration', 'Investment and asset disclosure'],
    },
    {
      id: 'business',
      label: 'Business owner',
      blurb: 'Proprietorship and partnership firms',
      extras: ['Income and expense statement', 'Financial statements review'],
    },
    {
      id: 'company',
      label: 'Company',
      blurb: 'Private and public limited companies',
      leadExtra: 'Company income tax return',
      extras: ['RJSC annual return', 'VAT return', 'Financial statements'],
      extraFrom: { 'RJSC annual return': 2, 'VAT return': 2, 'Financial statements': 2 },
    },
  ],

  getPackageLevels: (): PackageLevel[] => [
    { id: 'basic', label: 'Basic', tagline: 'We file it online for you' },
    { id: 'standard', label: 'Standard', tagline: 'Filing plus tax certificate' },
    { id: 'complete', label: 'Complete', tagline: 'Filing plus year-round support' },
    { id: 'custom', label: 'Custom', tagline: 'Tick only what you need' },
  ],

  // Rows of the comparison table. "level" is the first level (0 Basic, 1 Standard, 2 Complete) that includes it.
  getPackageFeatures: (): PackageFeature[] => [
    { label: 'Tax calculation by a qualified accountant', level: 0 },
    { label: 'Return prepared for you', level: 0 },
    { label: 'You confirm every figure', level: 0 },
    { label: 'Filed online with the NBR', level: 0, hideFor: ['company'] },
    { label: 'Acknowledgement receipt', level: 0 },
    { label: 'Tax certificate support', level: 1 },
    { label: 'Help if the NBR sends a notice', level: 2 },
    { label: 'Tax planning advice', level: 2 },
  ],

  getGuides: (): Guide[] => buildGuides(ContentRepository.getDeadline().label),

  getCorporateFaq: (): FaqItem[] => [
    { id: 'c1', question: 'Which services do you offer for companies and businesses?', answer: 'Company income tax return, VAT return, TDS and VDS returns, RJSC annual returns and company registration, financial statements and bookkeeping, internal audit and SOP development, and tax planning and compliance reviews.' },
    { id: 'c2', question: 'Can you handle our monthly VAT and TDS?', answer: 'Yes. We can prepare and file monthly VAT and TDS returns and keep your books on a regular basis. Tell us roughly how much activity you have and we quote a fixed monthly fee.' },
    { id: 'c3', question: 'How do you quote?', answer: 'We ask your company type, size and the services you need, then send a fixed quote. You pay nothing until you accept it.' },
    { id: 'c4', question: 'What do we need to start?', answer: 'Your trade licence, TIN and BIN if you have them, last year’s return and financial statements, and bank statements. Missing something? Send what you have and we tell you what else is needed.' },
  ],

  getLeadership: (): TeamMember => ({
    name: 'MD. Reyad Chowdhury',
    role: 'Managing Partner',
    qualifications: [
      'CA Professional Level, ICAB',
      'MBA & BBA (Finance, University of Dhaka)',
      'Head of Internal Control & Compliance, ICAB',
    ],
    photo: reyad528,
    photoSrcSet: `${reyad176} 176w, ${reyad264} 264w, ${reyad352} 352w, ${reyad528} 528w`,
    website: 'https://reyad.intaxbd.com/',
    bio: [
      "Md. Reyad Chowdhury is a Finance, Taxation, Internal Control, and Compliance professional with over seven years of experience across institutional governance, financial services, regulatory compliance, and business advisory. He is currently Assistant Director and Head of the Internal Control & Compliance Department at the Institute of Chartered Accountants of Bangladesh (ICAB), where he leads internal audit, risk management, regulatory compliance, and the organisation's internal control framework.",
      'Alongside his role at ICAB, Reyad has been serving for over five years as Managing Partner of IntaxBD, a consultancy firm providing tax, VAT, and corporate advisory services to individuals and businesses. His practice covers personal and corporate Income Tax planning, return preparation, Tax and VAT compliance, and corporate regulatory services, including filings with the Registrar of Joint Stock Companies and Firms (RJSC). He helps clients meet their statutory obligations with confidence and manage complex regulatory requirements.',
      'Reyad began his career in 2018 as a Territory Officer at bKash Limited, where he gained hands-on experience in financial services, business development, commercial operations, and distribution network management. He then moved into institutional administration, governance, and regulatory compliance, building the expertise he applies today.',
      'He holds a Bachelor of Business Administration (BBA) and a Master of Business Administration (MBA), both in Finance, from the University of Dhaka. He is also pursuing the Chartered Accountancy qualification with ICAB and has completed 12 of 17 examination papers. His multidisciplinary background combines financial expertise, practical tax and corporate advisory experience, and institutional governance, providing a comprehensive understanding of both business and regulatory environments.',
    ],
  })
};