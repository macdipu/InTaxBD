import { useLang } from '../../i18n/lang';
import React, { useRef, useState } from 'react';
import { Phone, Mail, Globe, Facebook, ArrowUpRight, MessageCircle, Loader2, BadgePercent, ChevronDown } from 'lucide-react';
import { Section, SectionHeading, Button } from '../ui/Primitives';
import { PenMark, Rule, Stamp } from '../ui/Motion';
import { ContentRepository } from '../../../data/repositories/contentRepository';
import { TeamMember } from '../../../domain/entities/models';

const fieldClass =
  'mt-2 block w-full rounded-md border border-white/25 bg-white/5 px-4 py-3 text-[16px] text-white placeholder:text-white/40 outline-none transition-colors focus:border-white/50 focus:bg-white/10';

type FormKey = 'name' | 'phone' | 'email' | 'reference' | 'message';
const REQUIRED: FormKey[] = ['name', 'phone', 'message'];
type Errors = Partial<Record<FormKey, string>>;

const validate = (f: Record<FormKey, string>): Errors => {
  const e: Errors = {};
  if (!f.name.trim()) e.name = 'Enter your name so we know who we are talking to.';
  if (f.phone.replace(/\D/g, '').length < 10) e.phone = 'Enter a phone number with at least 10 digits so we can reply.';
  if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'This email looks incomplete. Check it or leave it empty.';
  if (!f.message.trim()) e.message = 'Tell us briefly what you need to file.';
  return e;
};

const CallBack: React.FC = () => {
  const contact = ContentRepository.getContact();
  const [num, setNum] = useState('');
  const ok = num.replace(/\D/g, '').length >= 10;
  return (
    <form
      className="mt-8 rounded-xl border border-white/20 bg-white/5 p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!ok) return;
        window.open(`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(`Hello InTaxBD, please call me back on ${num.trim()}.`)}`, '_blank', 'noopener');
      }}
    >
      <label htmlFor="cb-phone" className="block font-display text-lg font-semibold tracking-tight">Prefer a call? We will call you back.</label>
      <div className="mt-3 flex gap-2">
        <input id="cb-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="Your phone number" value={num} onChange={(e) => setNum(e.target.value)}
          className="min-w-0 flex-1 rounded-md border border-white/25 bg-white/5 px-4 py-3 text-[16px] text-white placeholder:text-white/40 outline-none focus:border-white/50" />
        <Button type="submit" variant="accent" disabled={!ok} className="shrink-0 disabled:opacity-50">Call me</Button>
      </div>
    </form>
  );
};

const PersonCard: React.FC<{ m: TeamMember }> = ({ m }) => {
  const [open, setOpen] = useState(false);
  const bio = m.bio ?? [];
  return (
  <li className="rounded-xl border border-rule bg-surface p-5 sm:p-6">
    <div className="flex items-center gap-4">
      {m.photo && (
        <img
          srcSet={m.photoSrcSet}
          sizes="(min-width: 1024px) 176px, (min-width: 640px) 138px, 115px"
          src={m.photo}
          alt={`Portrait of ${m.name}`}
          width={176}
          height={220}
          loading="lazy"
          className="h-[144px] w-[115px] shrink-0 rounded-lg object-cover object-top sm:h-[172px] sm:w-[138px] lg:h-[220px] lg:w-[176px]"
        />
      )}
      <div className="min-w-0">
        <p className="font-display text-xl font-semibold leading-tight tracking-tight sm:text-2xl">{m.name}</p>
        <p className="mt-0.5 text-[15px] font-medium text-brand">{m.role}</p>
      </div>
    </div>
    <ul className="mt-4 space-y-1 text-[14px] leading-snug text-muted">
      {m.qualifications.map((q) => (
        <li key={q} className="flex gap-2">
          <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-leaf-deep" aria-hidden="true" />
          {q}
        </li>
      ))}
    </ul>
    {m.website && (
      <a
        href={m.website}
        target="_blank"
        rel="noopener"
        className="site-link rv-fade group relative mt-5 flex min-h-[60px] items-center gap-3.5 overflow-hidden rounded-lg border border-rule bg-paper px-3.5 py-2.5 hover:border-brand"
        style={{ '--d': '250ms' } as React.CSSProperties}
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-brand/10 text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-[rgb(var(--c-on-ink))]" aria-hidden="true">
          <Globe className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold leading-snug text-ink">View full profile</span>
          <span className="block truncate text-[13px] text-muted">{m.website.replace(/^https?:\/\/|\/$/g, '')}</span>
        </span>
        <ArrowUpRight className="h-5 w-5 shrink-0 text-brand transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
      </a>
    )}
    {bio.length > 0 && (
      <div className="mt-4 border-t border-rule pt-4 text-[15px] leading-relaxed text-ink/85">
        {open ? (
          <div className="space-y-3">{bio.map((p) => <p key={p}>{p}</p>)}</div>
        ) : (
          <p className="line-clamp-3">{bio[0]}</p>
        )}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-brand"
        >
          {open ? 'Show less' : 'Read more'}
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </div>
    )}
  </li>
  );
};

export const About: React.FC = () => {
  const { lang } = useLang();
  const leader = ContentRepository.getLeadership();
  const people = [leader, ...ContentRepository.getTeamMembers()];
  const team = [
    ['CA professionals', 'Chartered accountants for audit, accounts and financial statements'],
    ['Income Tax Practitioners (ITP)', 'Registered practitioners who prepare and file your return'],
    ['Income tax lawyers', 'Advice on notices, disputes and legal compliance'],
    ['Qualified accountants', 'Day-to-day calculation, VAT and bookkeeping support'],
  ];
  const expertise = ['Income tax', 'VAT', 'Regulatory compliance', 'Company affairs (RJSC)'];

  return (
    <>
      <Section id="about">
        <SectionHeading
          title="Simplifying tax for individuals, small businesses and companies"
          intro="Expert guidance for Tax, VAT, Regulatory Compliance and Company Affairs (RJSC), from one team of CA professionals, Income Tax Practitioners (ITP), income tax lawyers and qualified accountants."
        />

        <div data-reveal className="mt-10 md:mt-14">
          <h3 className="font-display text-2xl font-semibold tracking-tight">The people behind InTaxBD</h3>
          <ul className="mt-6 grid items-start gap-6 md:grid-cols-2">
            {people.map((m) => <PersonCard key={m.name} m={m} />)}
          </ul>
        </div>

        <ul data-reveal className="mt-12 grid gap-x-8 gap-y-1 sm:grid-cols-2 md:mt-16">
          {expertise.map((item, i) => (
            <li key={item}>
              <Rule className="text-ink" delay={i * 90} />
              <p
                className="rv-fade py-3 font-display text-xl font-semibold tracking-tight"
                style={{ '--d': `${150 + i * 90}ms` } as React.CSSProperties}
              >
                {item}
              </p>
            </li>
          ))}
        </ul>

        <div data-reveal className="mt-10 md:mt-12">
          <h3 className="font-display text-2xl font-semibold tracking-tight">The team behind your return</h3>
          <p className="mt-2 max-w-2xl text-[15px] text-muted">
            You do not deal with one person. You get a full team, so every part of your filing is checked by the right expert.
          </p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {team.map(([role, what]) => (
              <li key={role} className="relative rounded-lg border border-rule bg-surface p-4 pl-5">
                <span className="absolute inset-y-3 left-0 w-[3px] rounded bg-leaf" aria-hidden="true" />
                <p className="font-semibold text-ink">{role}</p>
                <p className="mt-0.5 text-[14px] leading-snug text-muted">{what}</p>
              </li>
            ))}
          </ul>
        </div>

        <div data-reveal className="mt-10 rounded-xl bg-surface p-5 md:mt-12 md:p-8">
          <h3 className="font-display text-2xl font-semibold tracking-tight">What we stand for</h3>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink/85">
            {lang === 'bn' ? (
              <>
                আমরা প্রতিটা রিটার্ন বানাই <PenMark delay={400}>সততার</PenMark> সাথে, আয়কর আইন ২০২৩ মেনে{' '}
                <PenMark delay={700}>নিয়মমাফিক</PenMark> জমা দিই, আর অঙ্কগুলো দেখি <PenMark delay={1000}>নিখুঁতভাবে</PenMark>।
                আপনার তথ্য শুধু NBR-কে দেওয়া হয়।
              </>
            ) : (
              <>
                We prepare every return with <PenMark delay={400}>integrity</PenMark>, file it in{' '}
                <PenMark delay={700}>compliance</PenMark> with the Income Tax Act 2023, and check the figures with{' '}
                <PenMark delay={1000}>precision</PenMark>. Your information is shared only with the NBR.
              </>
            )}
          </p>
          <div className="mt-6">
            <p className="font-display text-xl font-semibold tracking-tight text-brand">{leader.name}</p>
            <span className="mt-1.5 block w-48 border-t border-ink" aria-hidden="true" />
            <p className="mt-1 text-[13px] text-muted">{leader.role}</p>
          </div>
        </div>
      </Section>
    </>
  );
};

export const Contact: React.FC = () => {
  const contact = ContentRepository.getContact();
  const year = ContentRepository.getTaxYear();
  const [showRef, setShowRef] = useState(false);
  const [form, setForm] = useState<Record<FormKey, string>>({ name: '', phone: '', email: '', reference: '', message: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [shakeKey, setShakeKey] = useState<{ field: FormKey | null; n: number }>({ field: null, n: 0 });
  const [status, setStatus] = useState<'idle' | 'opening' | 'sent'>('idle');
  const formRef = useRef<HTMLFormElement>(null);

  const update = (key: FormKey) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [key]: e.target.value });
    if (errors[key]) setErrors({ ...errors, [key]: undefined });
    if (status === 'sent') setStatus('idle');
  };

  // The form hands the message to WhatsApp, where the team replies.
  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    const first = (['name', 'phone', 'email', 'message'] as FormKey[]).find((k) => found[k]);
    if (first) {
      setShakeKey((s) => ({ field: first, n: s.n + 1 }));
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const text = [
      `Hello InTaxBD, I'm ${form.name}.`,
      form.message,
      `Phone: ${form.phone}`,
      form.email && `Email: ${form.email}`,
      form.reference && `Reference: ${form.reference} (I'd like to ask about special pricing)`,
    ]
      .filter(Boolean)
      .join('\n');
    setStatus('opening');
    window.setTimeout(() => {
      window.open(`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      setStatus('sent');
    }, 600);
  };

  const field = (key: FormKey, label: string, input: React.ReactNode, extra = '') => (
    <div className={extra}>
      <label htmlFor={`f-${key}`} className="block text-sm font-medium text-white/80">
        {label}
        {REQUIRED.includes(key) && <span aria-hidden="true" className="ml-0.5 text-leaf">*</span>}
      </label>
      <div
        key={shakeKey.field === key ? shakeKey.n : 0}
        className={`field-wrap ${shakeKey.field === key && shakeKey.n ? 'shake' : ''}`}
      >
        {input}
      </div>
      {errors[key] && (
        <p id={`e-${key}`} className="mt-1.5 text-sm text-[#F4B4A6]">
          {errors[key]}
        </p>
      )}
    </div>
  );

  const aria = (key: FormKey) => ({
    id: `f-${key}`,
    name: key,
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `e-${key}` : undefined,
  });

  return (

      <div data-reveal className="rv-open bg-night">
        <Section id="contact" className="on-dark pb-10 text-white md:pb-12">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <SectionHeading
                onDark
                title="Tell us what you need to file"
                intro="Send a message and we reply on WhatsApp. Or call, if you would rather talk it through."
              />

              <ul className="mt-8 space-y-1 text-[17px] md:mt-10">
                <li>
                  <a href={contact.phoneHref} className="group flex min-h-[56px] items-center gap-4 hover:text-leaf">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-110">
                      <Phone className="h-5 w-5 text-leaf" aria-hidden="true" />
                    </span>
                    <span>
                      {contact.phoneDisplay}
                      <span className="block text-sm text-white/60">Phone and WhatsApp</span>
                    </span>
                  </a>
                </li>
                <li>
                  <a href={`mailto:${contact.email}`} className="group flex min-h-[56px] items-center gap-4 break-all hover:text-leaf">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-110">
                      <Mail className="h-5 w-5 text-leaf" aria-hidden="true" />
                    </span>
                    {contact.email}
                  </a>
                </li>
                <li>
                  <a href={contact.websiteHref} className="group flex min-h-[56px] items-center gap-4 hover:text-leaf">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-110">
                      <Globe className="h-5 w-5 text-leaf" aria-hidden="true" />
                    </span>
                    {contact.website}
                  </a>
                </li>
                <li>
                  <a href={contact.facebookHref} target="_blank" rel="noopener" className="group flex min-h-[56px] items-center gap-4 hover:text-leaf">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-110">
                      <Facebook className="h-5 w-5 text-leaf" aria-hidden="true" />
                    </span>
                    Follow us on Facebook
                  </a>
                </li>
              </ul>

              <CallBack />
            </div>

            <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-5 lg:col-span-7">
              <div className="grid gap-5 sm:grid-cols-2">
                {field('name', 'Name', <input type="text" autoComplete="name" value={form.name} onChange={update('name')} className={fieldClass} {...aria('name')} />)}
                {field('phone', 'Phone', <input type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={update('phone')} className={fieldClass} {...aria('phone')} />)}
              </div>
              {field('email', 'Email (optional)', <input type="email" inputMode="email" autoComplete="email" value={form.email} onChange={update('email')} className={fieldClass} {...aria('email')} />)}

              {/* Reference: a quiet, glowing invitation that opens into the field */}
              <div className="relative pl-4">
                <span className="absolute inset-y-0 left-0 w-[3px] rounded bg-leaf" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => setShowRef((v) => !v)}
                  aria-expanded={showRef}
                  aria-controls="ref-panel"
                  className="group flex min-h-[56px] w-full items-center gap-3.5 text-left"
                >
                  <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-leaf text-ink">
                    {!showRef && <span className="absolute inset-0 rounded-full bg-leaf/60 ping" aria-hidden="true" />}
                    <BadgePercent className="relative h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="flex-1">
                    <span className="block font-display text-lg font-semibold leading-snug tracking-tight text-white">
                      Referred by someone? <span className="text-leaf">Get special pricing.</span>
                    </span>
                    <span className="block text-sm text-white/60">First time with us counts too. Tap to add a name.</span>
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-leaf transition-transform duration-300 ${showRef ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                <div
                  id="ref-panel"
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                    showRef ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="pb-1 pt-1">
                      {field(
                        'reference',
                        'Referred by (optional)',
                        <input
                          type="text"
                          autoComplete="off"
                          tabIndex={showRef ? 0 : -1}
                          placeholder="Name and phone of the person who referred you"
                          value={form.reference}
                          onChange={update('reference')}
                          className={fieldClass}
                          {...aria('reference')}
                        />,
                      )}
                    </div>
                  </div>
                </div>
              </div>
              {field(
                'message',
                'How can we help?',
                <textarea
                  rows={4}
                  value={form.message}
                  onChange={update('message')}
                  placeholder={`For example: I'm a freelancer with foreign income and need to file for ${year.assessmentYear}.`}
                  className={`${fieldClass} resize-none`}
                  {...aria('message')}
                />,
              )}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <Button type="submit" variant="accent" disabled={status === 'opening'} className="w-full sm:w-auto">
                  {status === 'opening' ? (
                    <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  ) : (
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  )}
                  {status === 'opening' ? 'Opening WhatsApp…' : 'Send on WhatsApp'}
                </Button>
                <div className="h-9" aria-live="polite">
                  <Stamp show={status === 'sent'} className="!text-leaf">
                    Sent to WhatsApp
                  </Stamp>
                </div>
              </div>
              <p className="text-[13px] text-white/60"><span aria-hidden="true" className="text-leaf">*</span> Required. We reply on WhatsApp.</p>
            </form>
          </div>

          <div className="mt-16 flex flex-col gap-2 border-t border-white/15 pt-8 text-sm text-white/60 sm:flex-row sm:justify-between md:mt-20">
            <p>&copy; {new Date().getFullYear()} InTaxBD. All rights reserved.</p>
            <p>Certified tax professionals, Dhaka, Bangladesh</p>
          </div>
        </Section>
      </div>
  );
};

const AboutContact: React.FC = () => (
  <>
    <About />
    <Contact />
  </>
);

export default AboutContact;
