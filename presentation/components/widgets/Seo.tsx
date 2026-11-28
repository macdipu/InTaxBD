import React, { useEffect } from 'react';
import { useLang } from '../../i18n/lang';
import { ContentRepository } from '../../../data/repositories/contentRepository';

const ORIGIN = 'https://intaxbd.online';

const META = {
  home: {
    en: {
      title: 'Income Tax Return Filing in Bangladesh | File in 48 Hours | InTaxBD',
      desc: 'File your Bangladesh income tax return for assessment year 2026-27 with CA professionals and Income Tax Practitioners (ITP). Clear fees from 1,500 Tk, 48-hour preparation, for individuals, freelancers, NRBs and businesses.',
    },
    bn: {
      title: 'বাংলাদেশে আয়কর রিটার্ন জমা, ৪৮ ঘণ্টায় | InTaxBD',
      desc: 'CA ও আয়কর প্র্যাকটিশনারদের (ITP) সাহায্যে করবর্ষ ২০২৬-২৭-এর আয়কর রিটার্ন জমা দিন। ফি শুরু ১,৫০০ টাকা থেকে, ৪৮ ঘণ্টায় প্রস্তুত। ব্যক্তি, ফ্রিল্যান্সার, প্রবাসী ও ব্যবসার জন্য।',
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

const setMeta = (sel: string, attr: string, value: string) => {
  const el = document.head.querySelector<HTMLMetaElement | HTMLLinkElement>(sel);
  if (el) el.setAttribute(attr, value);
};

// Keeps the page title, description, canonical and social tags in step with the current page,
// and adds FAQ structured data on the landing page.
const Seo: React.FC<{ calc: boolean }> = ({ calc }) => {
  const { lang } = useLang();

  useEffect(() => {
    const m = META[calc ? 'calc' : 'home'];
    const text = m[lang];
    const url = `${ORIGIN}${m.path}`;
    document.title = text.title;
    setMeta('meta[name="description"]', 'content', text.desc);
    setMeta('link[rel="canonical"]', 'href', url);
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('meta[property="og:title"]', 'content', text.title);
    setMeta('meta[property="og:description"]', 'content', text.desc);
    setMeta('meta[name="twitter:title"]', 'content', text.title);
    setMeta('meta[name="twitter:description"]', 'content', text.desc);
    setMeta('meta[property="og:locale"]', 'content', lang === 'bn' ? 'bn_BD' : 'en_BD');
  }, [calc, lang]);

  // FAQ rich results (landing page only).
  useEffect(() => {
    const id = 'ld-faq';
    document.getElementById(id)?.remove();
    if (calc) return;
    const faq = ContentRepository.getFaq();
    const s = document.createElement('script');
    s.id = id;
    s.type = 'application/ld+json';
    s.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
    });
    document.head.appendChild(s);
    return () => s.remove();
  }, [calc]);

  // Calculator: WebApplication schema.
  useEffect(() => {
    const id = 'ld-calc';
    document.getElementById(id)?.remove();
    if (!calc) return;
    const s = document.createElement('script');
    s.id = id;
    s.type = 'application/ld+json';
    s.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Bangladesh Income Tax Calculator',
      url: `${ORIGIN}/calculator`,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Any',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'BDT' },
      provider: { '@type': 'Organization', name: 'InTaxBD', url: ORIGIN },
    });
    document.head.appendChild(s);
    return () => s.remove();
  }, [calc]);

  return null;
};

export default Seo;
