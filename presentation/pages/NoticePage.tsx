import React from 'react';
import { MessageCircle, Phone, Camera, FileSearch, BadgeCheck, Plus, Check, ShieldCheck } from 'lucide-react';
import { Button, Section } from '../components/ui/Primitives';
import Navbar from '../components/layout/Navbar';
import TabBar from '../components/layout/TabBar';
import ChatBubble from '../components/widgets/ChatBubble';
import NbrNews from '../components/widgets/NbrNews';
import { ContentRepository } from '../../data/repositories/contentRepository';
import { useRevealObserver } from '../motion/hooks';

const NOTICE_TYPES = [
  'Audit selection notice',
  'Notice asking for documents or an explanation',
  'Revised return after a mistake',
  'Late filing penalty or interest',
  'Advice on disputes and appeals by income tax lawyers',
];

const STEPS = [
  { icon: Camera, title: 'Send a photo of the notice', body: 'On WhatsApp is fine. Send all pages if there is more than one.' },
  { icon: FileSearch, title: 'We read it and explain it', body: 'In plain Bangla or English: what the NBR wants, what it means for you and your options. We tell you first whether this review is free.' },
  { icon: BadgeCheck, title: 'You get a fixed fee first', body: 'We quote before any work starts. Nothing happens until you agree.' },
];

const TO_SEND = ['The notice itself', 'Your TIN', 'Your last return, if you have it', 'Any papers the notice mentions'];

// A page for people who already have a notice in hand. They are worried, so it is short and calm,
// and every path leads to one message on WhatsApp.
const NoticePage: React.FC = () => {
  const contact = ContentRepository.getContact();
  const faq = ContentRepository.getNoticeFaq();
  useRevealObserver();

  const message = 'Hello InTaxBD, I received a notice from the NBR. I am sending a photo of it. Please read it and tell me the fee to handle it.';
  const wa = `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`;

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main>
        {/* Hero */}
        <section className="px-5 pb-12 pt-28 sm:px-8 md:px-10 md:pb-20 md:pt-40">
          <div className="mx-auto max-w-4xl">
            <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-leaf-deep">
              NBR notice help
              <span className="rounded-full bg-leaf px-2.5 py-0.5 text-xs font-bold text-ink">Free first review, if we can help</span>
            </p>
            <h1 className="mt-3 font-display text-[36px] font-semibold leading-[1.04] tracking-tight sm:text-5xl md:text-6xl">
              Got a notice from the NBR? We read it, explain it and handle it.
            </h1>
            <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-muted md:text-lg">
              Send a photo on WhatsApp. A CA, Income Tax Practitioner or income tax lawyer reads it and explains it in plain words. After we read your notice, we tell you whether the first review is free. If you want us to handle it, you get a fixed fee before any work starts.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button variant="accent" href={wa}>
                <MessageCircle className="h-5 w-5" aria-hidden="true" /> Send my notice on WhatsApp
              </Button>
              <Button variant="outline" href={contact.phoneHref}>
                <Phone className="h-4 w-4" aria-hidden="true" /> Call
              </Button>
            </div>
            <p className="mt-4 flex items-start gap-2 text-[14px] text-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-leaf-deep" aria-hidden="true" />
              Your documents are kept confidential and shared only with the NBR.
            </p>
          </div>
        </section>

        {/* What it covers */}
        <Section className="border-t border-rule bg-surface">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <h2 data-reveal className="font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl">Notices we help with</h2>
              <p data-reveal className="mt-3 text-[16px] leading-relaxed text-muted">Not sure which one you have? Send it anyway. We will tell you what it is.</p>
            </div>
            <ul data-reveal className="lg:col-span-7">
              {NOTICE_TYPES.map((item) => (
                <li key={item} className="flex items-start gap-3 border-b border-rule py-4 text-[17px] first:border-t">
                  <Check className="mt-1 h-5 w-5 shrink-0 text-leaf-deep" aria-hidden="true" strokeWidth={3} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Section>

        {/* How it works */}
        <Section className="border-t border-rule">
          <h2 data-reveal className="font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl">How it works</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, body }, i) => (
              <li key={title} data-reveal className="rounded-xl border border-rule bg-surface p-5">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-leaf text-ink">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-4 text-sm font-semibold text-muted">{`Step ${i + 1}`}</p>
                <h3 className="mt-1 font-display text-xl font-semibold tracking-tight">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{body}</p>
              </li>
            ))}
          </ol>

          <div data-reveal className="mt-8 rounded-xl bg-leaf/10 p-5">
            <p className="font-display text-lg font-semibold tracking-tight">What to send</p>
            <ul className="mt-2 grid gap-1 text-[15px] sm:grid-cols-2">
              {TO_SEND.map((x) => <li key={x}>• {x}</li>)}
            </ul>
            <p className="mt-3 text-[14px] text-muted">Missing something? Send what you have and we will tell you what else is needed.</p>
          </div>
        </Section>

        {/* Questions */}
        <Section className="border-t border-rule bg-surface">
          <h2 data-reveal className="font-display text-3xl font-semibold leading-tight tracking-tight md:text-4xl">Questions people ask</h2>
          <div data-reveal className="mt-6 divide-y divide-rule rounded-xl border border-rule bg-paper">
            {faq.map((f) => (
              <details key={f.id} className="group px-4">
                <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 text-[17px] font-semibold">
                  {f.question}
                  <Plus className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" aria-hidden="true" />
                </summary>
                <p className="pb-4 text-[16px] leading-relaxed text-muted">{f.answer}</p>
              </details>
            ))}
          </div>
          <p className="mt-5 text-[13px] leading-relaxed text-muted">
            InTaxBD is a private firm of tax professionals. We are not the NBR. We cannot promise a result, but we make sure you understand your notice and reply on time.
          </p>
        </Section>

        {/* Closing call to action */}
        <Section className="border-t border-rule !py-12 md:!py-16">
          <div data-reveal className="on-dark rounded-2xl bg-night p-6 text-white md:flex md:items-center md:justify-between md:gap-8 md:p-10">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-semibold leading-tight tracking-tight md:text-3xl">Do not wait for the deadline.</h2>
              <p className="mt-2 text-[16px] leading-relaxed text-white/70">Send the notice today. After we read it, we tell you whether the first review is free, and we quote any fee before work starts.</p>
            </div>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row md:mt-0 md:shrink-0">
              <Button variant="accent" href={wa}>
                <MessageCircle className="h-5 w-5" aria-hidden="true" /> Send my notice on WhatsApp
              </Button>
              <Button variant="light" href={contact.phoneHref}>
                <Phone className="h-4 w-4" aria-hidden="true" /> Call
              </Button>
            </div>
          </div>
        </Section>

        <Section className="!pt-0">
          <NbrNews className="border-t border-rule pt-10" />
        </Section>
      </main>

      <div className="h-24 lg:hidden" aria-hidden="true" />
      <TabBar active="" waText={message} />
      <ChatBubble hide={false} title="Got a notice?" body="Send us a photo. A real person replies." waText={message} />
    </div>
  );
};

export default NoticePage;
