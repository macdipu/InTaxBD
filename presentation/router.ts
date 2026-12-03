import type React from 'react';
import { guideIds } from './guideSeo';
// Tiny path router. Each language has its own real URL so search engines can index both:
//   /            English landing page      /calculator       English calculator
//   /bn/         Bangla landing page       /bn/calculator    Bangla calculator
//   /notice      English NBR notice help   /bn/notice        Bangla NBR notice help
//   /corporate-tax, /guides and their /bn/ twins
// The language is read from the URL, never guessed from the browser.
export const CALC_PATH = '/calculator';
export const NOTICE_PATH = '/notice';
export type Page = 'home' | 'calc' | 'notice' | 'corporate' | 'guides' | 'tdsvds' | 'guide';
// Every page and its English path. Bangla pages add the /bn prefix.
export const PAGE_PATHS: Record<Exclude<Page, 'home' | 'guide'>, string> = {
  calc: CALC_PATH,
  notice: NOTICE_PATH,
  corporate: '/corporate-tax',
  guides: '/guides',
  tdsvds: '/tds-vds-calculator',
};
export type PathLang = 'en' | 'bn';

const BN_PREFIX = '/bn';
const clean = (p: string) => p.replace(/\/+$/, '');

export const langFromPath = (path: string = window.location.pathname): PathLang => {
  const p = clean(path);
  return p === BN_PREFIX || p.startsWith(`${BN_PREFIX}/`) ? 'bn' : 'en';
};

/** "/bn/calculator" -> "/calculator", "/bn/" -> "/". */
export const stripLang = (path: string): string => {
  const p = clean(path);
  if (p === BN_PREFIX) return '/';
  return p.startsWith(`${BN_PREFIX}/`) ? p.slice(BN_PREFIX.length) : path || '/';
};

/** "/calculator" + "bn" -> "/bn/calculator". "/" + "bn" -> "/bn/". */
export const withLang = (path: string, lang: PathLang): string => {
  const base = stripLang(path);
  if (lang === 'en') return base;
  return base === '/' ? `${BN_PREFIX}/` : `${BN_PREFIX}${base}`;
};

/** "/guides/tax-slabs" -> "tax-slabs". Empty when not on a single guide. */
export const currentGuideId = (): string => {
  const m = clean(stripLang(window.location.pathname)).match(/^\/guides\/([^/]+)$/);
  return m && guideIds().includes(m[1]) ? m[1] : '';
};

export const currentPage = (): Page => {
  const p = clean(stripLang(window.location.pathname));
  if (currentGuideId()) return 'guide';
  const hit = (Object.entries(PAGE_PATHS) as [Exclude<Page, 'home' | 'guide'>, string][]).find(([, path]) => path === p);
  return hit ? hit[0] : 'home';
};

export const isCalcPath = () => stripLang(window.location.pathname) === CALC_PATH;

/** Go to a path, optionally with a #section, without reloading. Keeps the current language. */
export const navigate = (to: string) => {
  const url = new URL(to, window.location.origin);
  const path = withLang(url.pathname, langFromPath());
  window.history.pushState({}, '', path + url.hash);
  window.dispatchEvent(new Event('intaxbd:nav'));
};

/** Switch language on the same page: "/calculator" <-> "/bn/calculator". */
export const switchLanguage = (lang: PathLang) => {
  const path = withLang(window.location.pathname, lang);
  window.history.pushState({}, '', path + window.location.hash);
  window.dispatchEvent(new Event('intaxbd:nav'));
};

/** Click handler for <a href="/calculator">: let new-tab clicks through, otherwise navigate in place. */
export const linkClick = (to: string) => (e: React.MouseEvent) => {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  navigate(to);
};
