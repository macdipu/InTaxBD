import React from 'react';
import { FileWarning, ArrowRight } from 'lucide-react';
import { Section } from '../ui/Primitives';
import { linkClick, withLang } from '../../router';
import { useLang } from '../../i18n/lang';

// Points worried visitors who already hold an NBR notice to the dedicated page.
const NoticeTeaser: React.FC = () => {
  const { lang } = useLang();
  const href = withLang('/notice', lang);
  return (
    <Section className="border-t border-rule !py-10 md:!py-14">
      <a
        href={href}
        onClick={linkClick('/notice')}
        data-reveal
        className="group flex flex-col gap-4 rounded-2xl border border-rule bg-surface p-6 transition-colors hover:border-ink md:flex-row md:items-center md:justify-between md:p-8"
      >
        <span className="flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-leaf text-ink">
            <FileWarning className="h-6 w-6" aria-hidden="true" />
          </span>
          <span>
            <span className="block font-display text-2xl font-semibold leading-tight tracking-tight">Got a notice from the NBR?</span>
            <span className="mt-1 block max-w-xl text-[16px] leading-relaxed text-muted">
              Send us a photo. The first review is free. We explain it in plain words and tell you the fee before any work starts.
            </span>
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-2 font-semibold text-brand">
          See how we help <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </span>
      </a>
    </Section>
  );
};

export default NoticeTeaser;
