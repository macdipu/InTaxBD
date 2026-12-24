import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, TrendingDown, Calculator } from 'lucide-react';
import { Button } from '../ui/Primitives';
import { MaskWords, Odometer, Stamp, Rule, Tick, CountUp } from '../ui/Motion';
import { useInView, usePrefersReducedMotion } from '../../motion/hooks';
import { ContentRepository } from '../../../data/repositories/contentRepository';
import { scrollToId } from '../layout/Navbar';
import { useLang } from '../../i18n/lang';
import { linkClick, withLang } from '../../router';
import VideoStories from './VideoStories';
import DeadlineChip from '../widgets/DeadlineChip';

interface HeroProps {
  tierIndex: number;
  onTierChange: (index: number) => void;
}

const Hero: React.FC<HeroProps> = ({ tierIndex, onTierChange }) => {
  const stats = ContentRepository.getHeroStats();
  const tiers = ContentRepository.getPricing();
  const year = ContentRepository.getTaxYear();
  const contact = ContentRepository.getContact();
  const start = ContentRepository.getStartingPrice();
  const tier = tiers[tierIndex];
  const reduce = usePrefersReducedMotion();
  const { t, lang } = useLang();

  // Slip timeline: slide in → fee rolls up from zero → "Ready to file" stamp lands.
  const slipRef = useRef<HTMLDivElement>(null);
  const slipIn = useInView(slipRef, '0px');
  const [rolled, setRolled] = useState(false);
  const [stamped, setStamped] = useState(false);
  useEffect(() => {
    if (!slipIn) return;
    if (reduce) {
      setRolled(true);
      setStamped(true);
      return;
    }
    const a = window.setTimeout(() => setRolled(true), 650);
    const b = window.setTimeout(() => setStamped(true), 1400);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [slipIn, reduce]);

  const message = `Hello InTaxBD, my total income/assets is ${tier.label}. Please share your fee for my ${year.assessmentYear} return.`;

  return (
    <section id="home" className="overflow-x-clip px-5 pb-14 pt-24 sm:px-8 md:px-10 md:pb-24 md:pt-36">
      <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: the promise */}
        <div className="min-w-0 lg:col-span-7 lg:pt-4" data-reveal>
          <div className="rv-fade inline-flex flex-col gap-0.5 rounded-xl border border-rule bg-surface px-4 py-2.5 text-sm">
            <p className="flex items-center gap-2 font-semibold text-ink">
              <span className="relative h-2 w-2 rounded-full bg-leaf ping" aria-hidden="true" />
              Assessment Year {year.assessmentYear}
            </p>
            <p className="pl-4 text-[13px] text-muted">Income year {year.incomeYear}</p>
          </div>

          <h1 className="mt-6 font-display text-[40px] font-semibold leading-[1.02] tracking-tight min-[400px]:text-[46px] sm:text-6xl md:mt-7 lg:text-[76px]">
            <MaskWords key={t('hero.title')} text={t('hero.title')} delay={80} />
          </h1>

          <p
            className="rv-fade mt-5 max-w-lg text-[17px] leading-relaxed text-muted md:mt-7 md:text-lg"
            style={{ '--d': '420ms' } as React.CSSProperties}
          >
            {t('hero.sub')}
          </p>

          <div
            className="rv-fade mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap md:mt-9"
            style={{ '--d': '520ms' } as React.CSSProperties}
          >
            <Button variant="accent" href={`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`}>
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              {t('hero.fees')}
            </Button>
            <Button variant="primary" href={withLang('/calculator', lang)} onClick={linkClick('/calculator')} className="relative">
              <Calculator className="h-4 w-4" aria-hidden="true" /> {t('calc.nav')}
            </Button>
            <Button variant="outline" href="#how-it-works" onClick={(e) => { e.preventDefault(); scrollToId('how-it-works'); }} className="hidden sm:inline-flex">
              {t('hero.how')}
            </Button>
          </div>

          <VideoStories />

          <div className="rv-fade mt-7 md:mt-8"><DeadlineChip /></div>
        </div>

        {/* Right: the return slip (fee finder) */}
        <div className="min-w-0 lg:col-span-5">
          <div
            id="fee-card"
            ref={slipRef}
            data-reveal
            className={`slip relative rounded-xl border border-ink bg-surface p-5 shadow-[5px_5px_0_0_#0E1B33] sm:p-6 md:p-6 md:shadow-[6px_6px_0_0_#0E1B33] ${
              stamped ? 'thud' : ''
            }`}
          >
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-xl font-semibold tracking-tight">{t('fee.title')}</h2>
              <span className="text-sm font-medium text-muted">AY {year.assessmentYear}</span>
            </div>
            <Rule className="mt-3 text-ink" delay={500} />

            <label htmlFor="hero-range" className="mt-4 block text-sm text-muted">
              {t('fee.help')}
            </label>
            <select
              id="hero-range"
              value={tierIndex}
              onChange={(e) => onTierChange(Number(e.target.value))}
              className="mt-2 block min-h-[48px] w-full rounded-md border border-ink/30 bg-surface px-3 text-[17px] font-semibold text-ink outline-none focus:border-brand"
            >
              {tiers.map((t, i) => (
                <option key={t.id} value={i}>{t.label}</option>
              ))}
            </select>

            <Rule className="mt-3 text-rule" delay={650} />

            <div className="relative pt-3" aria-live="polite">
              {tier.startFrom ? (
                <>
                  <p className="text-sm text-muted">{t('fee.advisory')}</p>
                  <p className="mt-1 font-display text-[52px] font-semibold leading-none tracking-tight text-brand sm:text-6xl">
                    <Odometer key={tier.startFrom} value={tier.startFrom} active={rolled} />
                  </p>
                  <p className="mt-2 text-sm text-muted"><span>{`For ${start.audience}.`}</span> <span>{t('fee.vat')}</span></p>
                </>
              ) : (
                <>
                  <p className="mt-6 max-w-[62%] font-display text-[34px] font-semibold leading-tight tracking-tight text-brand sm:text-[40px]">
                    {t('fee.call')}
                  </p>
                  <p className="mt-2 text-sm text-muted">{t('fee.callsub')}</p>
                </>
              )}


              <Stamp
                show={stamped}
                className="absolute right-0 top-3 sm:right-1"
              >
                Ready to file
              </Stamp>
            </div>

            <Button
              variant="accent"
              fullWidth
              className="mt-4"
              href={`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`}
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              {t('fee.cta')}
            </Button>
            <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[12.5px] text-muted">
              {['fee.t1', 'fee.t2', 'fee.t3'].map((k) => (
                <li key={k} className="flex items-center gap-1.5">
                  <Tick className="h-3 w-3 text-leaf-deep" delay={0} strokeWidth={3} />
                  {t(k)}
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => scrollToId('contact')}
              className="group mt-4 block w-full rounded-lg border border-leaf/60 bg-leaf/10 p-3.5 text-left transition-colors hover:bg-leaf/20"
            >
              <span className="flex items-center gap-2 text-[15px] font-semibold text-ink">
                <TrendingDown className="h-5 w-5 shrink-0 text-leaf-deep transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden="true" />
                Know someone who uses InTaxBD? Pay less.
              </span>
              <span className="mt-2 block text-[13px] leading-snug text-muted">
                Tell us who referred you. We confirm your lower fee before we start. Tap to add.
              </span>
            </button>
          </div>

        </div>
      </div>

      {/* Proof strip */}
      <dl data-reveal className="mx-auto mt-14 max-w-6xl md:mt-24">
        <Rule className="text-rule" />
        <div className="grid grid-cols-2 gap-x-5 gap-y-7 pt-7 md:grid-cols-4 md:gap-x-8 md:pt-8">
          {stats.map((stat, i) => (
            <div key={stat.id} className="flex flex-col">
              <dt className="order-2 mt-1 text-sm leading-snug text-muted">
                <span className="flex items-start gap-1.5">
                  <Tick className="mt-[3px] h-3.5 w-3.5 shrink-0 text-leaf-deep" delay={300 + i * 90} />
                  {stat.description}
                </span>
              </dt>
              <dd className="order-1 font-display text-[34px] font-semibold leading-none tracking-tight md:text-4xl">
                <CountUp value={stat.value} />
              </dd>
            </div>
          ))}
        </div>
      </dl>
    </section>
  );
};

export default Hero;
