// Page titles and descriptions for search engines, in both languages.
// Shared by the running app (Seo.tsx) and the build step (vite.config.ts) that writes the static
// HTML for each URL, so crawlers and link previews see the right text without running JavaScript.
export const SEO_ORIGIN = 'https://intaxbd.online';

export const SEO_META = {
  home: {
    en: {
      title: 'Income Tax Return Filing in Bangladesh | File in 48 Hours | InTaxBD',
      desc: 'File your Bangladesh income tax return for assessment year 2026-27 with CA professionals and Income Tax Practitioners (ITP). 48-hour preparation, fee confirmed before we start, from 999 Tk for TIN holders. For individuals, freelancers, NRBs and businesses.',
    },
    bn: {
      title: 'বাংলাদেশে আয়কর রিটার্ন জমা, ৪৮ ঘণ্টায় | InTaxBD',
      desc: 'CA ও আয়কর প্র্যাকটিশনারদের (ITP) সাহায্যে করবর্ষ ২০২৬-২৭-এর আয়কর রিটার্ন জমা দিন। ৪৮ ঘণ্টায় প্রস্তুত, কাজ শুরুর আগেই ফি জানানো হয়, TIN আছে এমনদের জন্য ৯৯৯ টাকা থেকে। চাকরিজীবী, ফ্রিল্যান্সার, প্রবাসী ও ব্যবসার জন্য।',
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
} as const;

// Plain-HTML body shown to crawlers and before JavaScript loads. React replaces it.
export const SEO_FALLBACK = {
  home: {
    en: {
      h1: 'Income tax return filing in Bangladesh, in 48 hours',
      p: 'InTaxBD helps individuals, freelancers, NRBs and businesses file their income tax return for assessment year 2026-27. CA professionals, Income Tax Practitioners (ITP) and income tax lawyers prepare your return, confirm the figures with you and submit to the NBR. Fees start from 999 Tk for existing TIN holders. Message us your income range and we confirm a fixed fee before we start.',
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
      p: 'চাকরিজীবী, ফ্রিল্যান্সার, প্রবাসী ও ব্যবসার করবর্ষ ২০২৬-২৭-এর আয়কর রিটার্ন জমা দিতে সাহায্য করে InTaxBD। CA, আয়কর প্র্যাকটিশনার (ITP) ও আয়কর আইনজীবীরা আপনার রিটার্ন তৈরি করেন, অঙ্কগুলো আপনার সাথে মিলিয়ে নেন এবং NBR-এ জমা দেন। যাদের TIN আছে তাদের জন্য ফি ৯৯৯ টাকা থেকে শুরু। আপনার আয়ের পরিসীমা মেসেজ করুন, কাজ শুরুর আগেই আমরা নির্দিষ্ট ফি জানিয়ে দেব।',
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
} as const;
