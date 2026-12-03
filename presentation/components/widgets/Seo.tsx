import React, { useEffect } from 'react';
import { useLang } from '../../i18n/lang';
import { translateBn } from '../../i18n/bn';
import { ContentRepository } from '../../../data/repositories/contentRepository';
import { withLang, type Page } from '../../router';
import { SEO_META, SEO_ORIGIN } from '../../seoMeta';

const setMeta = (sel: string, attr: string, value: string) => {
  const el = document.head.querySelector<HTMLMetaElement | HTMLLinkElement>(sel);
  if (el) el.setAttribute(attr, value);
};

const setAlternates = (basePath: string) => {
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((n) => n.remove());
  const add = (hreflang: string, path: string) => {
    const l = document.createElement('link');
    l.rel = 'alternate';
    l.hreflang = hreflang;
    l.href = `${SEO_ORIGIN}${path}`;
    document.head.appendChild(l);
  };
  add('en', withLang(basePath, 'en'));
  add('bn', withLang(basePath, 'bn'));
  add('x-default', withLang(basePath, 'en'));
};

// Keeps the page title, description, canonical, hreflang and social tags in step with the current
// page and language, and adds structured data. Every language has its own URL (/ and /bn/).
const Seo: React.FC<{ page: Page }> = ({ page }) => {
  const { lang } = useLang();

  useEffect(() => {
    const m = SEO_META[page === 'home' ? 'home' : page];
    const text = m[lang];
    const url = `${SEO_ORIGIN}${withLang(m.path, lang)}`;
    document.title = text.title;
    setMeta('meta[name="description"]', 'content', text.desc);
    setMeta('link[rel="canonical"]', 'href', url);
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('meta[property="og:title"]', 'content', text.title);
    setMeta('meta[property="og:description"]', 'content', text.desc);
    setMeta('meta[name="twitter:title"]', 'content', text.title);
    setMeta('meta[name="twitter:description"]', 'content', text.desc);
    setMeta('meta[property="og:locale"]', 'content', lang === 'bn' ? 'bn_BD' : 'en_BD');
    setMeta('meta[property="og:locale:alternate"]', 'content', lang === 'bn' ? 'en_BD' : 'bn_BD');
    setAlternates(m.path);
  }, [page, lang]);

  // FAQ rich results (landing and notice pages), in the page language.
  useEffect(() => {
    const id = 'ld-faq';
    document.getElementById(id)?.remove();
    if (page === 'calc' || page === 'tdsvds') return;
    const tr = (s: string) => (lang === 'bn' ? translateBn(s) : s);
    if (page === 'guides' || page === 'tdsvds') return;
    const faq = page === 'notice' ? ContentRepository.getNoticeFaq() : page === 'corporate' ? ContentRepository.getCorporateFaq() : ContentRepository.getFaq();
    const s = document.createElement('script');
    s.id = id;
    s.type = 'application/ld+json';
    s.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: lang === 'bn' ? 'bn-BD' : 'en-BD',
      mainEntity: faq.map((f) => ({ '@type': 'Question', name: tr(f.question), acceptedAnswer: { '@type': 'Answer', text: tr(f.answer) } })),
    });
    document.head.appendChild(s);
    return () => s.remove();
  }, [page, lang]);

  // Calculator: WebApplication schema.
  useEffect(() => {
    const id = 'ld-calc';
    document.getElementById(id)?.remove();
    if (page !== 'calc' && page !== 'tdsvds') return;
    const tds = page === 'tdsvds';
    const s = document.createElement('script');
    s.id = id;
    s.type = 'application/ld+json';
    s.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: tds
        ? (lang === 'bn' ? 'বাংলাদেশের TDS ও VDS ক্যালকুলেটর' : 'Bangladesh TDS and VDS Calculator')
        : (lang === 'bn' ? 'বাংলাদেশ আয়কর ক্যালকুলেটর' : 'Bangladesh Income Tax Calculator'),
      url: `${SEO_ORIGIN}${withLang(tds ? '/tds-vds-calculator' : '/calculator', lang)}`,
      inLanguage: lang === 'bn' ? 'bn-BD' : 'en-BD',
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Any',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'BDT' },
      provider: { '@type': 'Organization', name: 'InTaxBD', url: SEO_ORIGIN },
    });
    document.head.appendChild(s);
    return () => s.remove();
  }, [page, lang]);

  // Notice help and corporate pages: Service schema.
  useEffect(() => {
    const id = 'ld-notice';
    document.getElementById(id)?.remove();
    if (page !== 'notice' && page !== 'corporate') return;
    const corp = page === 'corporate';
    const s = document.createElement('script');
    s.id = id;
    s.type = 'application/ld+json';
    s.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: corp
        ? (lang === 'bn' ? 'কোম্পানির কর, VAT ও RJSC সেবা' : 'Corporate tax, VAT and RJSC services')
        : (lang === 'bn' ? 'NBR আয়কর নোটিশ ও অডিট সহায়তা' : 'NBR income tax notice and audit support'),
      serviceType: corp ? 'Corporate tax, VAT and company compliance' : 'Tax notice and audit support',
      url: `${SEO_ORIGIN}${withLang(corp ? '/corporate-tax' : '/notice', lang)}`,
      inLanguage: lang === 'bn' ? 'bn-BD' : 'en-BD',
      areaServed: { '@type': 'Country', name: 'Bangladesh' },
      provider: { '@type': 'AccountingService', name: 'InTaxBD', url: SEO_ORIGIN },
    });
    document.head.appendChild(s);
    return () => s.remove();
  }, [page, lang]);

  // Breadcrumbs on inner pages (Home > Page) so Google can show the path in results.
  useEffect(() => {
    const id = 'ld-crumbs';
    document.getElementById(id)?.remove();
    if (page === 'home') return;
    const m = SEO_META[page];
    const s = document.createElement('script');
    s.id = id;
    s.type = 'application/ld+json';
    s.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'InTaxBD', item: `${SEO_ORIGIN}${withLang('/', lang)}` },
        { '@type': 'ListItem', position: 2, name: m[lang].title.split(' | ')[0], item: `${SEO_ORIGIN}${withLang(m.path, lang)}` },
      ],
    });
    document.head.appendChild(s);
    return () => s.remove();
  }, [page, lang]);

  // Guides: each guide as an Article by InTaxBD.
  useEffect(() => {
    const id = 'ld-guides';
    document.getElementById(id)?.remove();
    if (page !== 'guides') return;
    const tr = (x: string) => (lang === 'bn' ? translateBn(x) : x);
    const s = document.createElement('script');
    s.id = id;
    s.type = 'application/ld+json';
    s.text = JSON.stringify(
      ContentRepository.getGuides().map((g) => ({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: tr(g.title),
        description: tr(g.summary),
        inLanguage: lang === 'bn' ? 'bn-BD' : 'en-BD',
        url: `${SEO_ORIGIN}${withLang('/guides', lang)}#${g.id}`,
        author: { '@type': 'Organization', name: 'InTaxBD', url: SEO_ORIGIN },
        publisher: { '@type': 'Organization', name: 'InTaxBD', url: SEO_ORIGIN },
      })),
    );
    document.head.appendChild(s);
    return () => s.remove();
  }, [page, lang]);

  return null;
};

export default Seo;
