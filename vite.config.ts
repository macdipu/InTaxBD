import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import { logoSvg } from './presentation/logo/logoSvg';
import { cursorCss } from './presentation/logo/cursor';

// GitHub Pages serves static files only, so give /calculator its own index.html (with its own
// title and tags for crawlers and link previews) and use the home page as the 404 fallback.
// Put the SVG logo straight into index.html so the boot loader can show it before any JavaScript runs.
const inlineLogo = () => ({
  name: 'inline-logo',
  transformIndexHtml: (html: string) =>
    html.replace('<!--LOGO_SVG-->', logoSvg('boot')).replace('/*CURSOR_CSS*/', cursorCss()),
});

const staticRoutes = () => ({
  name: 'static-routes',
  apply: 'build' as const,
  closeBundle() {
    const dist = path.resolve(__dirname, 'dist');
    const home = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
    const calcTitle = 'Income Tax Calculator Bangladesh 2026-27 (Free) | InTaxBD';
    const calcDesc = 'Free income tax calculator for Bangladesh, assessment year 2026-27. For salary, business, freelance, rent and more. See slabs, rebate, minimum tax and what you still owe.';
    const calc = home
      .replace(/<title>[^<]*<\/title>/, `<title>${calcTitle}</title>`)
      .replace(/(<meta name="description" content=")[^"]*/, `$1${calcDesc}`)
      .replace(/(<link rel="canonical" href=")[^"]*/, '$1https://intaxbd.online/calculator')
      .replace(/(<meta property="og:url" content=")[^"]*/, '$1https://intaxbd.online/calculator')
      .replace(/(<meta property="og:title" content=")[^"]*/, `$1${calcTitle}`)
      .replace(/(<meta property="og:description" content=")[^"]*/, `$1${calcDesc}`)
      .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${calcTitle}`)
      .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${calcDesc}`);
    fs.mkdirSync(path.join(dist, 'calculator'), { recursive: true });
    fs.writeFileSync(path.join(dist, 'calculator', 'index.html'), calc);
    fs.writeFileSync(path.join(dist, '404.html'), home);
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
