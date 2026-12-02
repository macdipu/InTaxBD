import React from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { Section, Button } from '../ui/Primitives';
import { ContentRepository } from '../../../data/repositories/contentRepository';
import { useLang } from '../../i18n/lang';

// A short, repeatable call to action: one message on WhatsApp gets the client a fixed fee.
const QuoteStrip: React.FC<{ waText: string }> = ({ waText }) => {
  const contact = ContentRepository.getContact();
  const { t } = useLang();

  return (
    <Section className="border-t border-rule !py-10 md:!py-14">
      <div
        data-reveal
        className="flex flex-col gap-5 rounded-2xl border border-ink bg-leaf/15 p-6 shadow-[5px_5px_0_0_#0E1B33] md:flex-row md:items-center md:justify-between md:p-8"
      >
        <div className="max-w-xl">
          <h2 className="font-display text-2xl font-semibold leading-tight tracking-tight md:text-3xl">
            Not sure where you fit? Tell us in one message.
          </h2>
          <p className="mt-2 text-[16px] leading-relaxed text-muted">
            Send your income range and what you do. A real person replies with your fee. No payment, nothing filed until you approve.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row md:shrink-0">
          <Button variant="accent" href={`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(waText)}`}>
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            {t('fee.cta')}
          </Button>
          <Button variant="outline" href={contact.phoneHref}>
            <Phone className="h-4 w-4" aria-hidden="true" /> Call
          </Button>
        </div>
      </div>
    </Section>
  );
};

export default QuoteStrip;
