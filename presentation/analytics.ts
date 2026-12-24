// Privacy-friendly, opt-in analytics. Nothing loads unless one of these is set when building:
//   VITE_PLAUSIBLE_DOMAIN=intaxbd.com     (Plausible)
//   VITE_GA_ID=G-XXXXXXXXXX                  (Google Analytics 4)
// Tracked: WhatsApp clicks, phone clicks, Facebook clicks, chat opens, video plays, calculator use, language and theme switches.
type Gtag = (...a: unknown[]) => void;
declare global {
  interface Window { plausible?: (name: string, o?: { props?: Record<string, string> }) => void; gtag?: Gtag; dataLayer?: unknown[] }
}

export const track = (name: string, props?: Record<string, string>) => {
  try {
    window.plausible?.(name, props ? { props } : undefined);
    window.gtag?.('event', name, props);
  } catch { /* analytics must never break the page */ }
};

const addScript = (src: string, attrs: Record<string, string> = {}) => {
  const s = document.createElement('script');
  s.src = src;
  s.async = true;
  Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v));
  document.head.appendChild(s);
};

export const initAnalytics = () => {
  const plausible = import.meta.env.VITE_PLAUSIBLE_DOMAIN as string | undefined;
  const ga = import.meta.env.VITE_GA_ID as string | undefined;
  if (plausible) {
    window.plausible = window.plausible || ((n, o) => { ((window.plausible as unknown as { q?: unknown[] }).q ||= []).push([n, o]); });
    addScript('https://plausible.io/js/script.js', { 'data-domain': plausible, defer: '' });
  }
  if (ga) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer!.push(arguments); } as Gtag;
    window.gtag('js', new Date());
    window.gtag('config', ga, { anonymize_ip: true });
    addScript(`https://www.googletagmanager.com/gtag/js?id=${ga}`);
  }
  if (!plausible && !ga) return;

  // One delegated listener catches every WhatsApp, phone and Facebook link, wherever it is.
  document.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest?.('a[href]');
    const href = a?.getAttribute('href') ?? '';
    const page = window.location.pathname;
    if (href.startsWith('https://wa.me')) track('whatsapp_click', { page });
    else if (href.startsWith('tel:')) track('phone_click', { page });
    else if (href.startsWith('https://www.facebook.com/intaxbd')) track('facebook_click', { page });
  }, { capture: true });
  window.addEventListener('intaxbd:chat', () => track('chat_open', { page: window.location.pathname }));
};
