import React, { useEffect } from 'react';
import { useLang } from '../../i18n/lang';
import { translateBn } from '../../i18n/bn';
import { ContentRepository } from '../../../data/repositories/contentRepository';
import { withLang, type Page } from '../../router';
import { guideMeta } from '../../guideSeo';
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
const Seo: React.FC<{ page: Page; guideId?: string }> = ({ page, guideId = '' }) => {
  const { lang } = useLang();

  useEffect(() => {
    const gid = page === 'guide' ? guideId : '';
    const gm = gid ? guideMeta(gid, lang) : null;
    const m = page === 'guide' ? { ...SEO_META.guides, path: `/guides/${gid}` } : SEO_META[page];
    const text = gm ? { title: gm.title, desc: gm.desc } : m[lang];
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
  }, [page, lang, guideId]);

  // FAQ rich results (landing and notice pages), in the page language.
  useEffect(() => {
    const id = 'ld-faq';
    document.getElementById(id)?.remove();
    if (page === 'calc' || page === 'tdsvds') return;
    const tr = (s: string) => (lang === 'bn' ? translateBn(s) : s);
    if (page === 'guides' || page === 'guide' || page === 'tdsvds') return;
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
  }, [page, lang, guideId]);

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
  }, [page, lang, guideId]);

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
  }, [page, lang, guideId]);

  // Breadcrumbs on inner pages (Home > Page) so Google can show the path in results.
  useEffect(() => {
    const id = 'ld-crumbs';
    document.getElementById(id)?.remove();
    if (page === 'home') return;
    const gid = page === 'guide' ? guideId : '';
    const gm = gid ? guideMeta(gid, lang) : null;
    const m = SEO_META[page === 'guide' ? 'guides' : page];
    const crumbs = [
      { name: 'InTaxBD', path: '/' },
      { name: m[lang].title.split(' | ')[0], path: m.path },
      ...(gm ? [{ name: gm.title.split(' | ')[0], path: `/guides/${gid}` }] : []),
    ];
    const s = document.createElement('script');
    s.id = id;
    s.type = 'application/ld+json';
    s.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${SEO_ORIGIN}${withLang(c.path, lang)}` })),
    });
    document.head.appendChild(s);
    return () => s.remove();
  }, [page, lang, guideId]);

  // Guides: each guide as an Article by InTaxBD.
  useEffect(() => {
    const id = 'ld-guides';
    document.getElementById(id)?.remove();
    if (page !== 'guides' && page !== 'guide') return;
    const only = page === 'guide' ? guideId : '';
    const tr = (x: string) => (lang === 'bn' ? translateBn(x) : x);
    const s = document.createElement('script');
    s.id = id;
    s.type = 'application/ld+json';
    s.text = JSON.stringify(
      ContentRepository.getGuides().filter((g) => !only || g.id === only).map((g) => ({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: tr(g.title),
        description: tr(g.summary),
        inLanguage: lang === 'bn' ? 'bn-BD' : 'en-BD',
        url: `${SEO_ORIGIN}${withLang(`/guides/${g.id}`, lang)}`,
        author: { '@type': 'Organization', name: 'InTaxBD', url: SEO_ORIGIN },
        publisher: { '@type': 'Organization', name: 'InTaxBD', url: SEO_ORIGIN },
      })),
    );
    document.head.appendChild(s);
    return () => s.remove();
  }, [page, lang, guideId]);

  return null;
};

export default Seo;
