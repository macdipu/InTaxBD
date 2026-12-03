// Page titles and descriptions for search engines, in both languages.
// Shared by the running app (Seo.tsx) and the build step (vite.config.ts) that writes the static
// HTML for each URL, so crawlers and link previews see the right text without running JavaScript.
export const SEO_ORIGIN = 'https://intaxbd.com';
// GitHub Pages serves every page folder at a trailing-slash URL (/notice redirects to /notice/), so
// canonicals, hreflang pairs, structured data and the sitemap all use that final URL.
export const absUrl = (path: string) => SEO_ORIGIN + (path.endsWith('/') ? path : `${path}/`);

export const SEO_META = {
  home: {
    en: {
      title: 'Income Tax Return Filing in Bangladesh | File in 48 Hours | InTaxBD',
      desc: 'File your Bangladesh income tax return for assessment year 2026-27 with CA professionals and Income Tax Practitioners (ITP). 48-hour preparation, fee confirmed before we start, from 500 Tk for TIN holders. For individuals, freelancers, NRBs and businesses.',
    },
    bn: {
      title: 'বাংলাদেশে আয়কর রিটার্ন জমা, ৪৮ ঘণ্টায় | InTaxBD',
      desc: 'CA ও আয়কর প্র্যাকটিশনারদের (ITP) সাহায্যে করবর্ষ ২০২৬-২৭-এর আয়কর রিটার্ন জমা দিন। ৪৮ ঘণ্টায় প্রস্তুত, কাজ শুরুর আগেই ফি জানানো হয়, TIN আছে এমনদের জন্য ৫০০ টাকা থেকে। চাকরিজীবী, ফ্রিল্যান্সার, প্রবাসী ও ব্যবসার জন্য।',
    },
    path: '/',
  },
  calc: {
    en: {
      title: 'Income Tax Calculator Bangladesh 2026-27 (Free) | InTaxBD',
      desc: 'Free income tax calculator for Bangladesh, assessment year 2026-27. For salary, business, freelance, rent and more. See slabs, rebate, minimum tax and what you still owe.',
    },
    bn: {
      title: 'বাংলাদেশ আয়কর ক্যালকুলেটর ২০২৬-২৭ (ফ্রি) | InTaxBD',
      desc: 'করবর্ষ ২০২৬-২৭-এর জন্য ফ্রি আয়কর ক্যালকুলেটর। বেতন, ব্যবসা, ফ্রিল্যান্স, ভাড়া ও আরও আয়ের জন্য। স্ল্যাব, রিবেট, ন্যূনতম কর ও বাকি কর দেখুন।',
    },
    path: '/calculator',
  },
  notice: {
    en: {
      title: 'NBR Income Tax Notice Help in Bangladesh | Audit and Notice Support | InTaxBD',
      desc: 'Got a notice from the NBR? Send us a photo. After we read it, we tell you if the first review is free. CA professionals, ITPs and income tax lawyers explain it in plain words and quote a fixed fee before any work. Bangla and English.',
    },
    bn: {
      title: 'NBR আয়কর নোটিশ সহায়তা | অডিট ও নোটিশ সাপোর্ট | InTaxBD',
      desc: 'NBR থেকে নোটিশ পেয়েছেন? ছবি তুলে পাঠান। পড়ার পর আমরা জানাব প্রথম পর্যালোচনা ফ্রি কিনা। CA, ITP ও আয়কর আইনজীবীরা সহজ ভাষায় বুঝিয়ে দেবেন, কাজ শুরুর আগেই নির্দিষ্ট ফি জানাবেন। বাংলা ও ইংরেজিতে।',
    },
    path: '/notice',
  },
  corporate: {
    en: {
      title: 'Corporate Tax, VAT and RJSC Services in Bangladesh | InTaxBD',
      desc: 'Company income tax return, VAT, TDS and VDS, RJSC annual returns, financial statements and bookkeeping for companies and businesses in Bangladesh. Tell us your company type and size and get a fixed quote.',
    },
    bn: {
      title: 'কোম্পানির কর, VAT ও RJSC সেবা, বাংলাদেশ | InTaxBD',
      desc: 'বাংলাদেশের কোম্পানি ও ব্যবসার জন্য কোম্পানির আয়কর রিটার্ন, VAT, TDS ও VDS, RJSC বার্ষিক রিটার্ন, আর্থিক বিবরণী ও বুককিপিং। আপনার কোম্পানির ধরন ও আকার জানান, নির্দিষ্ট ফি পেয়ে যান।',
    },
    path: '/corporate-tax',
  },
  guides: {
    en: {
      title: 'Income Tax Guides for Bangladesh 2026-27 | Who Must File, TIN, Slabs | InTaxBD',
      desc: 'Plain-language guides for Bangladesh income tax: who must file a return, what a TIN is, tax slabs for 2026-27, late filing penalties, and tax for freelancers and NRBs. In Bangla and English.',
    },
    bn: {
      title: 'বাংলাদেশের আয়কর গাইড ২০২৬-২৭ | কারা রিটার্ন দেবেন, TIN, স্ল্যাব | InTaxBD',
      desc: 'বাংলাদেশের আয়করের সহজ গাইড: কারা রিটার্ন দিতে হবে, TIN কী, ২০২৬-২৭ এর কর স্ল্যাব, দেরিতে রিটার্নের জরিমানা, আর ফ্রিল্যান্সার ও প্রবাসীদের কর। বাংলা ও ইংরেজিতে।',
    },
    path: '/guides',
  },
  tdsvds: {
    en: {
      title: 'TDS and VDS Calculator Bangladesh (Free) | InTaxBD',
      desc: 'Free TDS and VDS calculator for Bangladesh. Enter the bill and rates to see TDS, VDS, net payable to the vendor and the amount to deposit to the government.',
    },
    bn: {
      title: 'TDS ও VDS ক্যালকুলেটর, বাংলাদেশ (ফ্রি) | InTaxBD',
      desc: 'ফ্রি TDS ও VDS ক্যালকুলেটর। বিলের পরিমাণ ও হার দিন, বিল কীভাবে করা তা বেছে নিন, আর দেখুন TDS, VDS, ভেন্ডরকে দেয় টাকা ও সরকারি কোষাগারে জমার পরিমাণ।',
    },
    path: '/tds-vds-calculator',
  },
} as const;

// Plain-HTML body shown to crawlers and before JavaScript loads. React replaces it.
export const SEO_FALLBACK = {
  home: {
    en: {
      h1: 'Income tax return filing in Bangladesh, in 48 hours',
      p: 'InTaxBD helps individuals, freelancers, NRBs and businesses file their income tax return for assessment year 2026-27. CA professionals, Income Tax Practitioners (ITP) and income tax lawyers prepare your return, confirm the figures with you and submit to the NBR. Fees start from 500 Tk for existing TIN holders. Message us your income range and we confirm a fixed fee before we start.',
      items: [
        'Individual tax return: salaried employees, professionals, NRBs',
        'Business tax: proprietorship, partnership, company',
        'VAT return, RJSC return, company registration',
        'Financial statements, internal audit, SOP development',
        'Training on tax, VAT and regulatory compliance',
      ],
      link: 'Free income tax calculator for Bangladesh',
      contact: 'Call 01717170575',
      switch: 'বাংলায় দেখুন',
    },
    bn: {
      h1: 'বাংলাদেশে আয়কর রিটার্ন জমা, ৪৮ ঘণ্টায়',
      p: 'চাকরিজীবী, ফ্রিল্যান্সার, প্রবাসী ও ব্যবসার করবর্ষ ২০২৬-২৭-এর আয়কর রিটার্ন জমা দিতে সাহায্য করে InTaxBD। CA, আয়কর প্র্যাকটিশনার (ITP) ও আয়কর আইনজীবীরা আপনার রিটার্ন তৈরি করেন, অঙ্কগুলো আপনার সাথে মিলিয়ে নেন এবং NBR-এ জমা দেন। যাদের TIN আছে তাদের জন্য ফি ৫০০ টাকা থেকে শুরু। আপনার আয়ের পরিসীমা মেসেজ করুন, কাজ শুরুর আগেই আমরা নির্দিষ্ট ফি জানিয়ে দেব।',
      items: [
        'ব্যক্তিগত কর রিটার্ন: চাকরিজীবী, পেশাজীবী, প্রবাসী (NRB)',
        'ব্যবসার কর: একক মালিকানা, অংশীদারি, কোম্পানি',
        'VAT রিটার্ন, RJSC রিটার্ন, কোম্পানি নিবন্ধন',
        'আর্থিক বিবরণী, ইন্টারনাল অডিট, SOP তৈরি',
        'কর, VAT ও আইনি কমপ্লায়েন্স ট্রেনিং',
      ],
      link: 'বাংলাদেশের জন্য ফ্রি আয়কর ক্যালকুলেটর',
      contact: 'কল করুন 01717170575',
      switch: 'View in English',
    },
  },
  calc: {
    en: {
      h1: 'Income tax calculator for Bangladesh, 2026-27',
      p: 'Free calculator for assessment year 2026-27. Works for salary, business, freelance and rental income. See your slabs, rebate, minimum tax and the tax you still owe.',
      items: [] as string[],
      link: 'Back to InTaxBD',
      contact: 'Call 01717170575',
      switch: 'বাংলায় দেখুন',
    },
    bn: {
      h1: 'বাংলাদেশের আয়কর ক্যালকুলেটর, ২০২৬-২৭',
      p: 'করবর্ষ ২০২৬-২৭-এর জন্য ফ্রি ক্যালকুলেটর। বেতন, ব্যবসা, ফ্রিল্যান্স ও ভাড়া আয়ের জন্য। স্ল্যাব, রিবেট, ন্যূনতম কর আর বাকি থাকা কর দেখে নিন।',
      items: [] as string[],
      link: 'InTaxBD-তে ফিরে যান',
      contact: 'কল করুন 01717170575',
      switch: 'View in English',
    },
  },
  notice: {
    en: {
      h1: 'Got a notice from the NBR? We read it, explain it and handle it',
      p: 'Send a photo of your income tax notice on WhatsApp. CA professionals, Income Tax Practitioners (ITP) and income tax lawyers read it, explain it in plain words. After we read it, we tell you whether the first review is free, and you get a fixed fee before any work starts. Covers audit notices, requests for documents, revised returns and late filing penalties.',
      items: [
        'Audit selection notice',
        'Notice asking for documents or an explanation',
        'Revised return after a mistake',
        'Late filing penalty or interest',
        'Advice on disputes and appeals by income tax lawyers',
      ],
      link: 'Back to InTaxBD',
      contact: 'Call 01717170575',
      switch: 'বাংলায় দেখুন',
    },
    bn: {
      h1: 'NBR থেকে নোটিশ পেয়েছেন? আমরা পড়ি, বুঝিয়ে দিই, সামলে নিই',
      p: 'আপনার আয়কর নোটিশের ছবি WhatsApp-এ পাঠান। CA, আয়কর প্র্যাকটিশনার (ITP) ও আয়কর আইনজীবীরা সেটা পড়ে সহজ ভাষায় বুঝিয়ে দেন। নোটিশ পড়ার পর আমরা জানাই প্রথম পর্যালোচনা ফ্রি কিনা, আর কাজ শুরুর আগেই নির্দিষ্ট ফি জানান। অডিটের নোটিশ, কাগজ চেয়ে নোটিশ, সংশোধিত রিটার্ন ও দেরিতে রিটার্নের জরিমানা, সবকিছুতে।',
      items: [
        'অডিটের জন্য নির্বাচনের নোটিশ',
        'কাগজপত্র বা ব্যাখ্যা চেয়ে নোটিশ',
        'ভুলের পর সংশোধিত রিটার্ন',
        'দেরিতে রিটার্নের জরিমানা বা সুদ',
        'বিরোধ ও আপিল নিয়ে আয়কর আইনজীবীর পরামর্শ',
      ],
      link: 'InTaxBD-তে ফিরে যান',
      contact: 'কল করুন 01717170575',
      switch: 'View in English',
    },
  },
  corporate: {
    en: {
      h1: 'Corporate tax, VAT and RJSC services for companies and businesses',
      p: 'InTaxBD handles company income tax returns, VAT returns, TDS and VDS returns, RJSC annual returns and company registration, financial statements, bookkeeping, internal audit and SOP development. Tell us your company type, size and the services you need and we send a fixed quote. You pay nothing until you accept it.',
      items: [
        'Company income tax return',
        'VAT return and monthly VAT',
        'TDS and VDS returns',
        'RJSC annual return and company registration',
        'Financial statements and bookkeeping',
        'Internal audit and SOP development',
      ],
      link: 'Back to InTaxBD',
      contact: 'Call 01717170575',
      switch: 'বাংলায় দেখুন',
    },
    bn: {
      h1: 'কোম্পানি ও ব্যবসার জন্য কর, VAT ও RJSC সেবা',
      p: 'InTaxBD কোম্পানির আয়কর রিটার্ন, VAT রিটার্ন, TDS ও VDS রিটার্ন, RJSC বার্ষিক রিটার্ন ও কোম্পানি নিবন্ধন, আর্থিক বিবরণী, বুককিপিং, ইন্টারনাল অডিট ও SOP তৈরি সামলায়। আপনার কোম্পানির ধরন, আকার আর কী কী সেবা লাগবে জানান, আমরা নির্দিষ্ট দর পাঠাব। রাজি না হওয়া পর্যন্ত কোনো টাকা লাগবে না।',
      items: [
        'কোম্পানির আয়কর রিটার্ন',
        'VAT রিটার্ন ও মাসিক VAT',
        'TDS ও VDS রিটার্ন',
        'RJSC বার্ষিক রিটার্ন ও কোম্পানি নিবন্ধন',
        'আর্থিক বিবরণী ও বুককিপিং',
        'ইন্টারনাল অডিট ও SOP তৈরি',
      ],
      link: 'InTaxBD-তে ফিরে যান',
      contact: 'কল করুন 01717170575',
      switch: 'View in English',
    },
  },
  guides: {
    en: {
      h1: 'Income tax guides for Bangladesh, 2026-27',
      p: 'Plain-language guides from InTaxBD: who must file an income tax return, what a TIN is, income tax slabs for assessment year 2026-27, what happens if you file late, and tax for freelancers and Non-Resident Bangladeshis.',
      items: [
        'Who must file an income tax return in Bangladesh?',
        'What is a TIN and why do you need one?',
        'Income tax slabs for assessment year 2026-2027, explained',
        'What happens if you file late?',
        'Tax for freelancers and Non-Resident Bangladeshis',
      ],
      link: 'Back to InTaxBD',
      contact: 'Call 01717170575',
      switch: 'বাংলায় দেখুন',
    },
    bn: {
      h1: 'বাংলাদেশের আয়কর গাইড, ২০২৬-২৭',
      p: 'InTaxBD-র সহজ ভাষার গাইড: কারা আয়কর রিটার্ন দিতে হবে, TIN কী, করবর্ষ ২০২৬-২৭ এর আয়কর স্ল্যাব, দেরিতে রিটার্ন দিলে কী হয়, আর ফ্রিল্যান্সার ও প্রবাসী বাংলাদেশিদের কর।',
      items: [
        'বাংলাদেশে কারা আয়কর রিটার্ন দেবেন?',
        'TIN কী আর কেন লাগে?',
        'করবর্ষ ২০২৬-২০২৭ এর আয়কর স্ল্যাব, সহজ ভাষায়',
        'দেরিতে রিটার্ন দিলে কী হয়?',
        'ফ্রিল্যান্সার ও প্রবাসী বাংলাদেশিদের কর',
      ],
      link: 'InTaxBD-তে ফিরে যান',
      contact: 'কল করুন 01717170575',
      switch: 'View in English',
    },
  },
  tdsvds: {
    en: {
      h1: 'TDS and VDS calculator for Bangladesh',
      p: 'Enter the bill amount, the TDS rate and the VDS rate, then choose how the bill is quoted: including or excluding tax and VAT. The calculator shows the TDS, the VDS, the net amount payable to the vendor, the total payable and the amount to deposit to the government. Rates depend on the payment type, so confirm them against the latest NBR provisions.',
      items: [
        'Including Tax & Excluding VAT',
        'Including Tax & VAT',
        'Excluding Tax & VAT',
        'Including VAT and Excluding Tax',
      ],
      link: 'Back to InTaxBD',
      contact: 'Call 01717170575',
      switch: 'বাংলায় দেখুন',
    },
    bn: {
      h1: 'বাংলাদেশের TDS ও VDS ক্যালকুলেটর',
      p: 'বিলের পরিমাণ, TDS হার ও VDS হার দিন, তারপর বেছে নিন বিলে ট্যাক্স ও VAT ধরা আছে কিনা। ক্যালকুলেটর দেখাবে TDS, VDS, ভেন্ডরকে দেয় নিট টাকা, মোট প্রদেয় ও সরকারি কোষাগারে জমার পরিমাণ। হার পেমেন্টের ধরনের উপর নির্ভর করে, তাই সর্বশেষ NBR বিধান মিলিয়ে নিন।',
      items: [
        'ট্যাক্স সহ ও VAT ছাড়া',
        'ট্যাক্স ও VAT সহ',
        'ট্যাক্স ও VAT ছাড়া',
        'VAT সহ ও ট্যাক্স ছাড়া',
      ],
      link: 'InTaxBD-তে ফিরে যান',
      contact: 'কল করুন 01717170575',
      switch: 'View in English',
    },
  },
} as const;
