// Title and description for each single guide page (/guides/<id> and /bn/guides/<id>), built from the
// guide itself so the page, the build step and the sitemap always agree. Safe to import from vite.config.ts.
import { getGuides, DEADLINE } from '../data/content/guides';
import { translateBn } from './i18n/bn';

export const GUIDE_BASE = '/guides';

export const guideMeta = (id: string, lang: 'en' | 'bn') => {
  const g = getGuides(DEADLINE.label).find((x) => x.id === id);
  if (!g) return null;
  const tr = (s: string) => (lang === 'bn' ? translateBn(s) : s);
  const tail =
    lang === 'bn'
      ? ' InTaxBD-র CA ও আয়কর প্র্যাকটিশনারদের সহজ ভাষার গাইড।'
      : ' A plain-language guide from InTaxBD, by CA professionals and Income Tax Practitioners.';
  return { guide: g, title: `${tr(g.title)} | InTaxBD`, desc: `${tr(g.summary)}${tail}` };
};

export const guideIds = () => getGuides(DEADLINE.label).map((g) => g.id);
