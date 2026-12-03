# InTaxBD: rules for future development

## SEO rules (follow on every change that adds or edits a page)

The site is a static React app on GitHub Pages at `https://intaxbd.com`, in English and Bangla. Google must be able to read every page without running JavaScript.

### URLs
- Every public URL ends with a trailing slash (`/notice/`, `/bn/guides/tax-slabs/`). GitHub Pages 301-redirects the no-slash form, so canonicals, hreflang tags, structured data and the sitemap must all use the slash form. Build them with `absUrl()` from `presentation/seoMeta.ts`. Never hand-write `SEO_ORIGIN + path`.
- Every page exists in both languages: `/x/` and `/bn/x/`. Each pair links to each other with hreflang `en`, `bn` and `x-default` (English).
- The canonical domain is `intaxbd.com`. `intaxbd.online` is retired and 301-redirects to it in Cloudflare. Never link to it.

### Adding a page
1. Add the title and description in both languages. Static pages go in `SEO_META` and `SEO_FALLBACK` (`presentation/seoMeta.ts`). Guides need nothing extra: `presentation/guideSeo.ts` builds them from the guide itself.
2. Add the route in `presentation/router.ts` and `app/App.tsx`.
3. Make sure `vite.config.ts` writes a static HTML file for it (title, description, canonical, hreflang, and the real page text in the body so crawlers can read it).
4. Add both language URLs to `public/sitemap.xml` with `hreflang` links, a `lastmod` date and a priority. The sitemap is a static file and is not generated, so it is easy to forget.
5. Add Bangla text for every new string in `presentation/i18n/bn.ts`. The key is the exact English text. Untranslated text silently falls back to English, so check it.
6. Run `npm run build` and open `dist/<path>/index.html` to confirm the title and canonical are right.

### Page content
- One `<h1>` per page. It should contain the main search phrase in plain words, such as "income tax return", "TIN", "tax slabs 2026-27" or "NBR notice". Use `<h2>` for sections.
- Titles are under about 60 characters and end with `| InTaxBD`. Descriptions are 120 to 160 characters, written for a person, and say what the page gives them.
- Each page targets one search topic. Prefer a new specific page over stuffing more keywords into an existing one. Specific local searches (for example "tax return filing Dhaka") are winnable. Broad ones ("income tax") are not.
- Tax figures come from `TAX_RULES` (`domain/tax/bangladeshTax.ts`) or the deadline in `data/content/guides.ts`. Never hard-code a rate, limit or date in page text. State facts only from the NBR or the Income Tax Act, and keep the "we confirm your exact case" note.
- Add structured data that matches the page: Article for guides, FAQPage for FAQs, Service for service pages, BreadcrumbList for inner pages. Only mark up content that is visible on the page.
- Every image has useful `alt` text. Social share tags (`og:*`, `twitter:*`) stay in step with the title and description.

### Do not
- Do not set `noindex`, block paths in `robots.txt`, or change `<html lang>` handling without a reason.
- Do not make content that only appears after a click, a login or a script run. Crawlers will miss it.
- Do not change a live URL without adding a 301 redirect from the old one.
- Do not leave a page out of the sitemap, or list a URL in the sitemap that returns anything other than 200.

### After deploying
- Check the live URL returns 200, with the right canonical (`curl -s https://intaxbd.com/<path>/ | grep canonical`).
- In Search Console (domain property `intaxbd.com`), resubmit `https://intaxbd.com/sitemap.xml` and use URL inspection, then Request indexing, for new pages. The quota is small, so prioritise key pages.
- Review the Performance report about every month. The real searches people use should decide which pages to write next.
