import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import { logoSvg } from './presentation/logo/logoSvg';
import { cursorCss } from './presentation/logo/cursor';
import { SEO_META, SEO_FALLBACK, SEO_ORIGIN, absUrl } from './presentation/seoMeta';
import { getGuides, DEADLINE } from './data/content/guides';
import { guideMeta, guideIds } from './presentation/guideSeo';
import { translateBn } from './presentation/i18n/bn';
import { MANUAL_VIDEOS, orderVideos, videoTitle } from './data/content/videos';

// GitHub Pages serves static files only, so give /calculator its own index.html (with its own
// title and tags for crawlers and link previews) and use the home page as the 404 fallback.
// Put the SVG logo straight into index.html so the boot loader can show it before any JavaScript runs.
const inlineLogo = () => ({
  name: 'inline-logo',
  transformIndexHtml: (html: string) =>
    html.replace('<!--LOGO_SVG-->', logoSvg('boot')).replace('/*CURSOR_CSS*/', cursorCss()),
});

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// One static HTML file per URL and language: /, /calculator, /notice and their /bn/ twins.
// Each has its own title, description, canonical, hreflang pairs and a crawler-readable body,
// so Google and link previews see the right language without running JavaScript.
const staticRoutes = () => ({
  name: 'static-routes',
  apply: 'build' as const,
  closeBundle() {
    const dist = path.resolve(__dirname, 'dist');
    const home = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

    type Kind = keyof typeof SEO_META;
    const urlOf = (kind: Kind, lang: 'en' | 'bn') => {
      const base = SEO_META[kind].path;
      return absUrl(lang === 'en' ? base : base === '/' ? '/bn/' : `/bn${base}`);
    };

    const build = (kind: Kind, lang: 'en' | 'bn', gid = '') => {
      const gm = gid ? guideMeta(gid, lang) : null;
      const meta = gm ? { title: gm.title, desc: gm.desc } : SEO_META[kind][lang];
      const fb = SEO_FALLBACK[kind][lang];
      const gpath = (l: 'en' | 'bn') => absUrl(`${l === 'en' ? '' : '/bn'}/guides/${gid}`);
      const url = gid ? gpath(lang) : urlOf(kind, lang);
      const list = fb.items.length ? `<ul>${fb.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : '';
      const other = gid ? gpath(lang === 'en' ? 'bn' : 'en') : urlOf(kind, lang === 'en' ? 'bn' : 'en');
      const linkTo = kind === 'home' ? (lang === 'en' ? '/calculator' : '/bn/calculator') : lang === 'en' ? '/' : '/bn/';
      // The guides page ships its full text so crawlers index the real answers, not just the titles.
      const tr = (x: string) => (lang === 'bn' ? translateBn(x) : x);
      const articles =
        kind === 'guides'
          ? getGuides(DEADLINE.label)
              .filter((g) => !gid || g.id === gid)
              .map(
                (g) =>
                  `<article id="${g.id}"><h2>${esc(tr(g.title))}</h2><p>${esc(tr(g.summary))}</p>` +
                  g.blocks
                    .map((b) =>
                      'p' in b ? `<p>${esc(tr(b.p))}</p>` : 'ul' in b ? `<ul>${b.ul.map((i) => `<li>${esc(tr(i))}</li>`).join('')}</ul>` : `<p>${esc(tr(b.note))}</p>`,
                    )
                    .join('') +
                  `</article>`,
              )
              .join('')
          : '';
      // Home lists the gallery's videos as plain links, matching what the page shows.
      const fetched: { id?: string; url: string; title: string; titleBn?: string; date?: string | null }[] = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'public/fb-videos.json'), 'utf8')).items;
      const vids = kind === 'home' ? [...MANUAL_VIDEOS, ...orderVideos(fetched)].filter((v) => videoTitle(v, lang)) : [];
      const videos = vids.length
        ? `<h2>${esc(tr('Tax questions, answered on video'))}</h2><ul>${vids.map((v) => `<li><a href="${esc(v.url)}">${esc(videoTitle(v, lang))}</a></li>`).join('')}</ul>`
        : '';
      const body =
        `<main style="padding:24px;max-width:720px;margin:0 auto;font-family:sans-serif">` +
        (gm ? `<h1>${esc(gm.title.split(' | ')[0])}</h1>` : `<h1>${esc(fb.h1)}</h1><p>${esc(fb.p)}</p>`) + `${articles || list}${videos}` +
        `<p><a href="${linkTo}">${esc(fb.link)}</a> · ${esc(fb.contact)} · intaxbd.ca@gmail.com · <a href="https://www.facebook.com/intaxbd">Facebook</a> · <a href="${other.replace(SEO_ORIGIN, '')}" hreflang="${lang === 'en' ? 'bn' : 'en'}">${esc(fb.switch)}</a></p>` +
        `</main>`;
      const hreflang =
        `<link rel="alternate" hreflang="en" href="${gid ? gpath('en') : urlOf(kind, 'en')}" />` +
        `<link rel="alternate" hreflang="bn" href="${gid ? gpath('bn') : urlOf(kind, 'bn')}" />` +
        `<link rel="alternate" hreflang="x-default" href="${gid ? gpath('en') : urlOf(kind, 'en')}" />`;
      return home
        .replace(/<html lang="[^"]*"/, `<html lang="${lang}"`)
        .replace(/<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`)
        .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(meta.desc)}`)
        .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
        .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
        .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(meta.title)}`)
        .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(meta.desc)}`)
        .replace(/(<meta property="og:locale" content=")[^"]*/, `$1${lang === 'bn' ? 'bn_BD' : 'en_BD'}`)
        .replace(/(<meta property="og:locale:alternate" content=")[^"]*/, `$1${lang === 'bn' ? 'en_BD' : 'bn_BD'}`)
        .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${esc(meta.title)}`)
        .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${esc(meta.desc)}`)
        .replace(/<link rel="alternate" hreflang="[^"]*" href="[^"]*" \/>/g, '')
        .replace('</head>', `${hreflang}</head>`)
        .replace(/<main style=[\s\S]*?<\/main>/, body);
    };

    const write = (rel: string, html: string) => {
      const file = path.join(dist, rel);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, html);
    };
    (Object.keys(SEO_META) as Kind[]).forEach((kind) => {
      const base = SEO_META[kind].path;
      write(base === '/' ? 'index.html' : `${base.slice(1)}/index.html`, build(kind, 'en'));
      write(base === '/' ? 'bn/index.html' : `bn${base}/index.html`, build(kind, 'bn'));
    });
    // One page per guide, in both languages.
    guideIds().forEach((id) => {
      write(`guides/${id}/index.html`, build('guides', 'en', id));
      write(`bn/guides/${id}/index.html`, build('guides', 'bn', id));
    });
    // Unknown URLs get the English home page (the app then shows it).
    fs.writeFileSync(path.join(dist, '404.html'), build('home', 'en'));
  },
});

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
        // Allow Cloudflare quick-tunnel URLs (npm run share) so clients can watch live changes.
        allowedHosts: ['.trycloudflare.com'],
      },
      plugins: [react(), inlineLogo(), staticRoutes()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
