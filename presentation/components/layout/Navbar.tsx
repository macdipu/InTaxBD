import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { Phone, MessageCircle, Facebook, ChevronDown } from 'lucide-react';
import { Button } from '../ui/Primitives';
import { ContentRepository } from '../../../data/repositories/contentRepository';
import AnimatedLogo from '../ui/AnimatedLogo';
import ThemeToggle from '../ui/ThemeToggle';
import { navigate, withLang } from '../../router';
import { LangToggle, useLang } from '../../i18n/lang';

// Order follows the visitor's journey: what we do, how it works, what it costs, try the calculator.
const navLinks = [
  { name: 'Services', href: '#services' },
  { name: 'How it works', href: '#how-it-works' },
  { name: 'Pricing', href: '#pricing' },
  { name: 'Tax calculator', href: '/calculator' },
  { name: 'TDS & VDS calculator', href: '/tds-vds-calculator' },
  { name: 'Documents', href: '#documents' },
  { name: 'NBR news', href: '#nbr-news-section' },
  { name: 'Notice help', href: '/notice' },
  { name: 'Business tax', href: '/corporate-tax' },
  { name: 'Guides', href: '/guides' },
  { name: 'FAQ', href: '#faq' },
  { name: 'About', href: '#about' },
];
// Desktop shows three links plus one "Calculator" menu (the two calculators appear on hover) and tucks
// the rest under "More" to keep the bar calm. The mobile sheet lists every link.
const PRIMARY_COUNT = 3;
const CALC_COUNT = 2;
const primaryLinks = navLinks.slice(0, PRIMARY_COUNT);
const calcLinks = navLinks.slice(PRIMARY_COUNT, PRIMARY_COUNT + CALC_COUNT);
const afterCalcLinks = navLinks.slice(PRIMARY_COUNT + CALC_COUNT, PRIMARY_COUNT + CALC_COUNT + 1); // Documents
const moreLinks = navLinks.slice(PRIMARY_COUNT + CALC_COUNT + afterCalcLinks.length);
const moreIds = moreLinks.map((l) => l.href.substring(1));

export const scrollToId = (id: string) => {
  const target = document.getElementById(id);
  if (!target) return;
  const header = document.querySelector('header')?.getBoundingClientRect().height ?? 72;
  const top = target.getBoundingClientRect().top + window.scrollY - header - 8;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
};

const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const contact = ContentRepository.getContact();
  const year = ContentRepository.getTaxYear();
  const { t, lang } = useLang();
  // Real-path links follow the page language so crawlers stay inside one language.
  const hrefFor = (h: string) => (h.startsWith('/') ? withLang(h, lang) : h);

  const progressRef = useRef<HTMLSpanElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const [underline, setUnderline] = useState({ x: 0, w: 0, show: false });

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setIsScrolled(y > 12);

      // Filing progress: how far down the page the visitor is.
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

      // Scroll spy
      const trigger = y + window.innerHeight * 0.35;
      let current = '';
      for (const link of navLinks) {
        const section = document.getElementById(link.href.substring(1));
        if (!section) continue;
        const top = section.getBoundingClientRect().top + y;
        if (trigger >= top && trigger < top + section.offsetHeight) current = link.href.substring(1);
      }
      setActiveSection(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // One underline that slides to the active link.
  useLayoutEffect(() => {
    const measure = () => {
      const key = moreIds.includes(activeSection) ? 'more' : activeSection;
      const el = linksRef.current?.querySelector<HTMLElement>(`[data-id="${key}"]`);
      if (!el) return setUnderline((u) => ({ ...u, show: false }));
      setUnderline({ x: el.offsetLeft, w: el.offsetWidth, show: true });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [activeSection]);

  // "More" menu: closes on outside click or Escape.
  useEffect(() => {
    if (!moreOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setMoreOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMoreOpen(false);
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [moreOpen]);

  useEffect(() => {
    if (!isMobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsMobileOpen(false);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [isMobileOpen]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setIsMobileOpen(false);
    setMoreOpen(false);
    // Off the landing page (e.g. on the calculator) the section does not exist: go to it via the hash.
    if (href.startsWith('/')) {
      navigate(href);
      return;
    }
    // Off the landing page the section does not exist: go to the landing page section.
    if (!document.getElementById(href.substring(1))) {
      navigate(`/${href}`);
      return;
    }
    setActiveSection(href.substring(1));
    // Let the body unlock before scrolling when the mobile sheet was open.
    requestAnimationFrame(() => scrollToId(href.substring(1)));
  };

  const renderPrimary = (link: { name: string; href: string }) => {
    const id = link.href.substring(1);
    const isActive = activeSection === id;
    return (
      <a
        key={link.name}
        data-id={id}
        href={hrefFor(link.href)}
        onClick={(e) => handleNavClick(e, link.href)}
        aria-current={isActive ? 'true' : undefined}
        className={`whitespace-nowrap py-1.5 text-[15px] font-medium transition-colors ${
          isActive ? 'text-ink' : 'text-muted hover:text-ink'
        }`}
      >
        {t('nav.' + link.name, link.name)}
      </a>
    );
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300 ${
          isScrolled || isMobileOpen
            ? 'border-b border-rule bg-paper/90 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <nav
          aria-label="Main"
          className={`mx-auto flex max-w-7xl items-center justify-between gap-8 2xl:max-w-[1480px] px-5 transition-[padding] duration-300 sm:px-8 md:px-10 ${
            isScrolled ? 'py-2.5 md:py-3' : 'py-3.5 md:py-5'
          }`}
        >
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, '#home')}
            aria-label="InTaxBD home"
            className="ilogo-link -m-1 shrink-0 rounded p-1"
          >
            <AnimatedLogo
              className={`transition-[height] duration-300 ${isScrolled ? 'h-9 md:h-11' : 'h-10 md:h-14'}`}
            />
          </a>

          <div ref={linksRef} className="relative hidden flex-1 items-center justify-center gap-7 xl:flex 2xl:gap-9">
            {primaryLinks.map(renderPrimary)}

            <div className="group relative">
              <a
                href={hrefFor(calcLinks[0].href)}
                onClick={(e) => handleNavClick(e, calcLinks[0].href)}
                aria-haspopup="true"
                className="inline-flex items-center gap-1 whitespace-nowrap py-1.5 text-[15px] font-medium text-muted transition-colors hover:text-ink group-focus-within:text-ink"
              >
                {t('nav.Calculator', 'Calculator')}
                <ChevronDown className="h-4 w-4 transition-transform duration-200 group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden="true" />
              </a>
              <ul className="invisible absolute left-1/2 top-full z-10 w-56 -translate-x-1/2 rounded-xl border border-rule bg-surface p-1.5 opacity-0 shadow-[0_12px_30px_-10px_rgba(8,18,40,.35)] transition-opacity duration-150 before:absolute before:inset-x-0 before:-top-3 before:h-3 before:content-[''] group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                {calcLinks.map((link) => (
                  <li key={link.name}>
                    <a
                      href={hrefFor(link.href)}
                      onClick={(e) => handleNavClick(e, link.href)}
                      className="flex min-h-[40px] items-center rounded-lg px-3 text-[15px] font-medium text-muted transition-colors hover:bg-ink/[.05] hover:text-ink"
                    >
                      {t('nav.' + link.name, link.name)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {afterCalcLinks.map(renderPrimary)}

            <div
              ref={moreRef}
              data-id="more"
              className="relative"
              onPointerEnter={(e) => e.pointerType === 'mouse' && setMoreOpen(true)}
              onPointerLeave={(e) => e.pointerType === 'mouse' && setMoreOpen(false)}
            >
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
                aria-haspopup="true"
                aria-controls="more-menu"
                className={`inline-flex items-center gap-1 whitespace-nowrap py-1.5 text-[15px] font-medium transition-colors ${
                  moreIds.includes(activeSection) || moreOpen ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {t('nav.More', 'More')}
                <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${moreOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              {moreOpen && (
                <ul
                  id="more-menu"
                  className="absolute left-1/2 top-full z-10 mt-3 w-48 -translate-x-1/2 rounded-xl before:absolute before:inset-x-0 before:-top-3 before:h-3 before:content-[''] border border-rule bg-surface p-1.5 shadow-[0_12px_30px_-10px_rgba(8,18,40,.35)]"
                >
                  {moreLinks.map((link) => (
                    <li key={link.name}>
                      <a
                        href={hrefFor(link.href)}
                        onClick={(e) => handleNavClick(e, link.href)}
                        aria-current={activeSection === link.href.substring(1) ? 'true' : undefined}
                        className={`flex min-h-[40px] items-center rounded-lg px-3 text-[15px] font-medium transition-colors hover:bg-ink/[.05] ${
                          activeSection === link.href.substring(1) ? 'text-ink' : 'text-muted hover:text-ink'
                        }`}
                      >
                        {t('nav.' + link.name, link.name)}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <span
              aria-hidden="true"
              className="absolute -bottom-0.5 left-0 h-[3px] rounded-full bg-leaf transition-[transform,width,opacity] duration-[400ms] ease-[cubic-bezier(.65,0,.35,1)] motion-reduce:transition-none"
              style={{
                width: underline.w,
                transform: `translateX(${underline.x}px)`,
                opacity: underline.show ? 1 : 0,
              }}
            />
          </div>

          <div className="hidden shrink-0 items-center gap-2 xl:flex">
            <a href={contact.facebookHref} target="_blank" rel="noopener" aria-label="InTaxBD on Facebook" className="group grid h-11 w-11 shrink-0 place-items-center">
              <span className="fb-badge fb-badge--quiet grid h-9 w-9 place-items-center rounded-full bg-[#1877F2] text-white" aria-hidden="true">
                <Facebook className="h-[19px] w-[19px] transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110 motion-reduce:transition-none" />
              </span>
            </a>
            <LangToggle />
            <ThemeToggle />
            <span className="mx-1 h-6 w-px bg-rule" aria-hidden="true" />
            <Button variant="outline" href={contact.phoneHref} className="!min-h-0 !px-3 !py-2.5 2xl:!px-4">
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only 2xl:not-sr-only">Call {contact.phoneDisplay}</span>
            </Button>
            <Button
              variant="accent"
              href={`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent('Hello InTaxBD, I would like a quote to file my income tax return.')}`}
              className="!min-h-0 !px-4 !py-2.5"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {t('bar.confirm')}
            </Button>
          </div>

          {/* Burger morphs into a close mark */}
          <div className="-mr-2 flex items-center gap-1 xl:hidden">
            <a href={contact.facebookHref} target="_blank" rel="noopener" aria-label="InTaxBD on Facebook" className="group hidden h-11 w-11 shrink-0 place-items-center min-[350px]:grid">
              <span className="fb-badge fb-badge--quiet grid h-9 w-9 place-items-center rounded-full bg-[#1877F2] text-white" aria-hidden="true">
                <Facebook className="h-[19px] w-[19px] transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110 motion-reduce:transition-none" />
              </span>
            </a>
            <LangToggle className="!h-10" />
            <ThemeToggle className="!h-10 !w-10" />
          <button
            className="grid h-11 w-11 place-items-center"
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            aria-expanded={isMobileOpen}
            aria-controls="mobile-menu"
            aria-label={isMobileOpen ? 'Close menu' : 'Open menu'}
          >
            <span className="relative block h-4 w-6" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="absolute left-0 h-[2px] w-full rounded bg-ink transition-[transform,opacity] duration-300 ease-[cubic-bezier(.65,0,.35,1)] motion-reduce:transition-none"
                  style={{
                    top: `${i * 7}px`,
                    transform: isMobileOpen
                      ? i === 0
                        ? 'translateY(7px) rotate(45deg)'
                        : i === 2
                          ? 'translateY(-7px) rotate(-45deg)'
                          : 'scaleX(0)'
                      : 'none',
                    opacity: isMobileOpen && i === 1 ? 0 : 1,
                  }}
                />
              ))}
            </span>
          </button>
          </div>
        </nav>

        {/* Filing progress: page scroll position */}
        <span
          ref={progressRef}
          aria-hidden="true"
          className="absolute inset-x-0 -bottom-px h-[2px] origin-left bg-leaf"
          style={{ transform: 'scaleX(0)' }}
        />
      </header>

      {/* Mobile menu: a sheet that unrolls from the top */}
      <div
        id="mobile-menu"
        className={`fixed inset-0 z-40 flex flex-col overflow-y-auto overscroll-contain bg-paper px-5 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-24 transition-[clip-path] duration-500 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none sm:px-8 xl:hidden ${
          isMobileOpen ? '[clip-path:inset(0_0_0_0)]' : 'pointer-events-none [clip-path:inset(0_0_100%_0)]'
        }`}
        aria-hidden={!isMobileOpen}
        {...(!isMobileOpen ? { inert: true } : {})}
      >
        <p className="text-sm font-medium text-muted">{`Filing for Assessment Year ${year.assessmentYear}`}</p>
        <nav aria-label="Mobile" className="mt-3 flex flex-col">
          {navLinks.map((link, i) => {
            const active = activeSection === link.href.substring(1);
            return (
              <a
                key={link.name}
                href={hrefFor(link.href)}
                onClick={(e) => handleNavClick(e, link.href)}
                className={`flex items-center justify-between border-b border-rule py-3.5 font-display text-[28px] font-semibold tracking-tight transition-[opacity,transform] duration-500 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${
                  active ? 'text-brand' : 'text-ink'
                } ${isMobileOpen ? 'translate-y-0 opacity-100' : '-translate-y-3 opacity-0'}`}
                style={{ transitionDelay: isMobileOpen ? `${120 + i * 45}ms` : '0ms' }}
              >
                {t('nav.' + link.name, link.name)}
                {active && <span className="h-2.5 w-2.5 rounded-full bg-leaf" aria-hidden="true" />}
              </a>
            );
          })}
        </nav>
        <div
          className={`mt-auto grid grid-cols-2 gap-3 pt-6 transition-opacity delay-300 duration-500 ${
            isMobileOpen ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <Button variant="outline" fullWidth href={contact.phoneHref}>
            <Phone className="h-5 w-5" aria-hidden="true" />
            Call
          </Button>
          <Button variant="accent" fullWidth href={`https://wa.me/${contact.whatsappNumber}`}>
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            WhatsApp
          </Button>
          <a href={contact.facebookHref} target="_blank" rel="noopener" className="col-span-2 flex min-h-[44px] items-center justify-center gap-2 text-[15px] font-semibold text-muted transition-colors hover:text-ink">
            <Facebook className="h-5 w-5" aria-hidden="true" />
            Follow us on Facebook
          </a>
        </div>
      </div>
    </>
  );
};

export default Navbar;
