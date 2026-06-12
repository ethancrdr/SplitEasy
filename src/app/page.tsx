'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  CheckCircle,
  ShieldCheck,
  Sparkle,
  Receipt,
  Users,
  Wallet,
  ArrowsLeftRight,
  AirplaneTakeoff,
  ShoppingBag,
  ForkKnife,
  Mountains,
  Tent,
  Island,
  Compass,
  House,
} from '@phosphor-icons/react/dist/ssr';
import { MagneticButton } from '@/components/ui/magnetic-button';
import { Bezel, Reveal, Eyebrow } from '@/components/ui/primitives';
import {
  Parallax,
  ScaleFade,
  ScrubText,
  StackedCards,
} from '@/components/ui/scroll-motion';
import { useT } from '@/lib/i18n/I18nProvider';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { LanguageSwitcher } from '@/components/ui/language-switcher';

function Avatar({ name, color, size = 36, ringVar = 'var(--bg)' }: { name: string; color: string; size?: number; ringVar?: string }) {
  const initials = name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div
      className="rounded-full flex items-center justify-center text-white font-semibold ring-[3px]"
      style={{
        width: size,
        height: size,
        background: color,
        fontSize: size * 0.36,
        letterSpacing: '-0.02em',
        '--tw-ring-color': ringVar,
      } as React.CSSProperties}
    >
      {initials}
    </div>
  );
}

export default function HomePage() {
  const t = useT();

  return (
    <div className="grain-overlay relative min-h-[100dvh] overflow-x-hidden bg-[var(--bg)] text-[var(--foreground)]">
      <FloatingNav />

      {/* HERO */}
      <section className="relative pt-32 md:pt-40 pb-32 md:pb-48 px-5 md:px-10 max-md:px-4 max-md:pt-28 overflow-hidden">
        <Parallax strength={120}>
          <div
            aria-hidden
            className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full opacity-60 pointer-events-none"
            style={{ background: 'radial-gradient(closest-side, rgba(31,201,160,0.20), transparent 70%)' }}
          />
        </Parallax>
        <Parallax strength={-80}>
          <div
            aria-hidden
            className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full opacity-50 pointer-events-none"
            style={{ background: 'radial-gradient(closest-side, rgba(155,140,255,0.20), transparent 70%)' }}
          />
        </Parallax>

        <div className="max-w-[1320px] mx-auto relative">
          <Reveal className="flex justify-center mb-10 md:mb-14" delay={0}>
            <Eyebrow>{t('landing.eyebrow')}</Eyebrow>
          </Reveal>

          <Reveal delay={80}>
            <h1 className="font-display text-[clamp(2.75rem,6.5vw,5.25rem)] leading-[0.95] tracking-[-0.04em] font-semibold text-[var(--foreground)] text-center max-w-5xl mx-auto text-balance">
              {t('landing.headline')},
              <br />
              {t('landing.headlineItalic')}{' '}
              <span className="font-editorial text-[var(--primary)]">
                {t('landing.headlineEnd')}
              </span>
            </h1>
          </Reveal>

          <div className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 items-end">
            <div className="md:col-span-7 md:order-2">
              <ScaleFade from={0.9} dimOpacity={0.5}>
                <Bezel radius="xl" shellPadding={1.5} className="max-w-[1100px]">
                  <HeroPreview />
                </Bezel>
              </ScaleFade>
            </div>

            <div className="md:col-span-5 md:order-1 md:pr-6">
              <Reveal delay={200}>
                <div className="text-[15px] font-semibold tracking-[0.16em] uppercase text-[var(--muted)]">
                  {t('landing.howItWorks.eyebrow')}
                </div>
              </Reveal>
              <Reveal delay={260}>
                <h2 className="mt-3 font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.05] tracking-[-0.03em] font-semibold text-[var(--foreground)] text-balance">
                  {t('landing.howItWorks.steps.one.label')}
                  <br />
                  {t('landing.features.subtitle')}
                </h2>
              </Reveal>
              <Reveal delay={320}>
                <div className="mt-5 text-[15.5px] leading-[1.6] text-[var(--foreground-soft)] max-w-[460px]">
                  <ScrubText
                    text={t('landing.subhead')}
                    fromOpacity={0.25}
                    stagger={0.05}
                  />
                </div>
              </Reveal>

              <Reveal delay={420}>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <MagneticButton href="/signup" variant="primary" size="lg" icon="arrow-up-right">
                    {t('landing.ctaPrimary')}
                  </MagneticButton>
                  <Link
                    href="#how"
                    className="inline-flex items-center gap-1.5 px-5 py-3 text-[14px] font-semibold text-[var(--foreground-soft)] hover:text-[var(--foreground)] transition-colors duration-300"
                  >
                    {t('landing.ctaSecondary')}
                    <ArrowUpRight size={14} weight="bold" />
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <TrustedMarquee />

      {/* BENTO FEATURES */}
      <section id="features" className="relative py-24 md:py-48 px-5 md:px-10 max-md:px-4">
        <div className="max-w-[1320px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-16 items-start">
            <div className="md:col-span-5 md:sticky md:top-32 self-start">
              <Reveal>
                <Eyebrow className="mb-5">{t('landing.features.eyebrow')}</Eyebrow>
              </Reveal>
              <Reveal delay={100}>
                <h2 className="font-display text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.02] tracking-[-0.035em] font-semibold text-[var(--foreground)] text-balance">
                  {t('landing.features.title')}
                </h2>
              </Reveal>
              <Reveal delay={200}>
                <div className="mt-6 text-[15.5px] leading-[1.6] text-[var(--foreground-soft)] max-w-[420px]">
                  <ScrubText
                    text={t('landing.features.subtitle')}
                    fromOpacity={0.2}
                    stagger={0.045}
                  />
                </div>
              </Reveal>
            </div>

            <div className="md:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 [grid-auto-flow:dense]">
              <BentoFeature
                className="md:col-span-2"
                tone="mint"
                icon={<ArrowsLeftRight size={20} weight="light" />}
                tag={t('landing.features.settleUp.title')}
                title={t('landing.features.settleUp.title')}
                body={t('landing.features.settleUp.body')}
                visual={<SettleVisual />}
                large
              />
              <BentoFeature
                icon={<ShieldCheck size={18} weight="light" />}
                tag={t('landing.features.private.title')}
                title={t('landing.features.private.title')}
                body={t('landing.features.private.body')}
              />
              <BentoFeature
                icon={<Users size={18} weight="light" />}
                tag={t('landing.features.inviteOnly.title')}
                title={t('landing.features.inviteOnly.title')}
                body={t('landing.features.inviteOnly.body')}
                visual={<InviteVisual />}
              />
              <BentoFeature
                className="md:col-span-2"
                icon={<Wallet size={18} weight="light" />}
                tag={t('landing.features.multiCurrency.title')}
                title={t('landing.features.multiCurrency.title')}
                body={t('landing.features.multiCurrency.body')}
                visual={<CurrencyVisual />}
              />
            </div>
          </div>
        </div>
      </section>

      {/* STACKED CARDS — How it works */}
      <section id="how" className="relative py-24 md:py-48 px-5 md:px-10 max-md:px-4">
        <div className="max-w-[1320px] mx-auto">
          <div className="max-w-[680px] mb-12 md:mb-20">
            <Reveal>
              <Eyebrow className="mb-5">{t('landing.howItWorks.eyebrow')}</Eyebrow>
            </Reveal>
            <Reveal delay={100}>
              <h2 className="font-display text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.02] tracking[-0.035em] font-semibold text-[var(--foreground)] text-balance">
                {t('landing.howItWorks.title')}
                <br />
                <span className="font-editorial text-[var(--primary)]">
                  {t('landing.howItWorks.titleItalic')}
                </span>
              </h2>
            </Reveal>
          </div>

          <StackedCards
            cards={[
              {
                tag: '01 · ' + t('nav.newTrip'),
                title: t('landing.howItWorks.steps.one.label'),
                body: t('landing.howItWorks.steps.one.body'),
              },
              {
                tag: '02 · ' + t('trip.expense.add'),
                title: t('landing.howItWorks.steps.two.label'),
                body: t('landing.howItWorks.steps.two.body'),
              },
              {
                tag: '03 · ' + t('trip.balances.settleUp'),
                title: t('landing.howItWorks.steps.three.label'),
                body: t('landing.howItWorks.steps.three.body'),
              },
            ]}
          />
        </div>
      </section>

      {/* PRINCIPLES */}
      <section className="relative py-24 md:py-40 px-5 md:px-10 max-md:px-4 bg-[var(--foreground)] text-[var(--bg)] overflow-hidden">
        <Parallax strength={-60}>
          <div
            aria-hidden
            className="absolute -top-40 -right-20 w-[600px] h-[600px] rounded-full opacity-30 pointer-events-none"
            style={{ background: 'radial-gradient(closest-side, rgba(31,201,160,0.6), transparent 70%)' }}
          />
        </Parallax>
        <Parallax strength={80}>
          <div
            aria-hidden
            className="absolute -bottom-40 -left-20 w-[500px] h-[500px] rounded-full opacity-25 pointer-events-none"
            style={{ background: 'radial-gradient(closest-side, rgba(155,140,255,0.5), transparent 70%)' }}
          />
        </Parallax>
        <div className="max-w-[1320px] mx-auto relative">
          <Reveal>
            <Eyebrow className="mb-5" dot={true}>{t('landing.principles.eyebrow')}</Eyebrow>
          </Reveal>
          <Reveal delay={100}>
            <h2 className="font-display text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.02] tracking-[-0.035em] font-semibold text-balance max-w-4xl">
              {t('landing.principles.title')}
            </h2>
          </Reveal>
          <Reveal delay={200}>
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
              {[
                {
                  title: t('landing.principles.items.honest.title'),
                  body: t('landing.principles.items.honest.body'),
                },
                {
                  title: t('landing.principles.items.calm.title'),
                  body: t('landing.principles.items.calm.body'),
                },
                {
                  title: t('landing.principles.items.yours.title'),
                  body: t('landing.principles.items.yours.body'),
                },
              ].map((p) => (
                <div key={p.title}>
                  <h3 className="font-display text-[22px] md:text-[26px] leading-[1.15] tracking-[-0.025em] font-semibold text-[var(--bg)] text-balance">
                    {p.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-[1.55] opacity-65 max-w-[360px]">
                    {p.body}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="relative py-24 md:py-48 px-5 md:px-10 max-md:px-4">
        <div className="max-w-[1320px] mx-auto">
          <Reveal>
            <Bezel
              radius="xl"
              shellPadding={1.5}
              tone="mint"
              innerClassName="p-10 md:p-16 grid grid-cols-1 md:grid-cols-12 gap-10 items-center"
            >
              <div className="md:col-span-7">
                <Eyebrow className="mb-5">{t('landing.pricing.eyebrow')}</Eyebrow>
                <h2 className="font-display text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.0] tracking-[-0.035em] font-semibold text-[var(--foreground)] text-balance">
                  {t('landing.pricing.title')}
                  <br />
                  <span className="font-editorial text-[var(--primary)]">
                    {t('landing.pricing.titleItalic')}
                  </span>
                </h2>
                <div className="mt-5 text-[16px] leading-[1.6] text-[var(--foreground-soft)] max-w-[440px]">
                  <ScrubText
                    text={t('landing.pricing.free.body')}
                    fromOpacity={0.25}
                    stagger={0.04}
                  />
                </div>
                <div className="mt-8">
                  <MagneticButton href="/signup" variant="primary" size="lg" icon="arrow-up-right">
                    {t('landing.pricing.free.cta')}
                  </MagneticButton>
                </div>
                <p className="mt-4 text-[12.5px] font-medium text-[var(--muted)] tracking-wide">
                  {t('landing.pricing.free.includes')}
                </p>
              </div>

              <div className="md:col-span-5 flex flex-col gap-3">
                {[
                  { label: t('landing.pricing.free.includes') },
                ].map((row, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between px-4 py-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)]"
                  >
                    <span className="text-[14.5px] font-semibold text-[var(--foreground)]">{t('landing.pricing.free.name')}</span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--primary-soft)] text-[var(--primary-dk)] dark:text-[var(--primary)] text-[12px] font-semibold">
                      {t('landing.pricing.free.price')}
                      <span className="opacity-60">· {t('landing.pricing.free.period')}</span>
                    </span>
                  </div>
                ))}
              </div>
            </Bezel>
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 md:py-40 px-5 md:px-10 max-md:px-4">
        <div className="max-w-[920px] mx-auto text-center">
          <Reveal>
            <h2 className="font-display text-[clamp(2.5rem,6vw,5rem)] leading-[0.98] tracking-[-0.04em] font-semibold text-[var(--foreground)] text-balance">
              {t('landing.cta.title')}
              <br />
              <span className="font-editorial text-[var(--primary)]">
                {t('landing.cta.titleItalic')}
              </span>
            </h2>
          </Reveal>
          <Reveal delay={120}>
            <p className="mt-6 text-[16px] text-[var(--muted)] max-w-[520px] mx-auto leading-relaxed">
              {t('landing.cta.body')}
            </p>
          </Reveal>
          <Reveal delay={200}>
            <div className="mt-10">
              <MagneticButton href="/signup" variant="primary" size="lg" icon="arrow-up-right">
                {t('landing.cta.cta')}
              </MagneticButton>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function FloatingNav() {
  const t = useT();
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <nav
        className={`fixed top-5 left-1/2 -translate-x-1/2 z-40 transition-all duration-700 ${
          scrolled ? 'top-3' : 'top-5'
        }`}
        style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}
      >
        <div
          className={`flex items-center gap-2 pl-2 pr-2 py-2 rounded-full border transition-all duration-700 ${
            scrolled
              ? 'bg-[var(--surface)]/85 backdrop-blur-2xl border-[var(--border)] shadow-float'
              : 'bg-[var(--surface)]/40 backdrop-blur-xl border-[var(--border)] shadow-island'
          }`}
          style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}
        >
          <Link href="/" className="flex items-center gap-2.5 pl-2.5 pr-3.5 py-1.5 rounded-full">
            <div className="w-7 h-7 rounded-full bg-[var(--primary)] flex items-center justify-center shadow-[0_4px_10px_rgba(31,201,160,0.35)]">
              <ArrowsLeftRight size={14} weight="bold" className="text-[var(--primary-foreground)]" />
            </div>
            <span className="font-display text-[15px] font-semibold tracking-[-0.02em] text-[var(--foreground)]">
              {t('common.appName')}
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1 pl-3 ml-1 border-l border-[var(--border)]">
            <Link href="#features" className="px-3.5 py-2 text-[13.5px] font-medium text-[var(--foreground-soft)] hover:text-[var(--foreground)] transition-colors duration-300">
              {t('landing.features.eyebrow')}
            </Link>
            <Link href="#how" className="px-3.5 py-2 text-[13.5px] font-medium text-[var(--foreground-soft)] hover:text-[var(--foreground)] transition-colors duration-300">
              {t('landing.howItWorks.eyebrow')}
            </Link>
            <Link href="#pricing" className="px-3.5 py-2 text-[13.5px] font-medium text-[var(--foreground-soft)] hover:text-[var(--foreground)] transition-colors duration-300">
              {t('landing.pricing.eyebrow')}
            </Link>
          </div>

          <div className="flex items-center gap-1.5 ml-auto pl-2 border-l border-[var(--border)]">
            <div className="hidden md:block">
              <LanguageSwitcher />
            </div>
            <ThemeToggle />
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center px-4 py-2 text-[13.5px] font-medium text-[var(--foreground)] hover:bg-[var(--surface-2)] rounded-full transition-colors duration-300"
            >
              {t('common.signIn')}
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[13.5px] font-semibold bg-[var(--foreground)] text-[var(--bg)] rounded-full hover:opacity-90 transition-all duration-300"
            >
              {t('common.getStarted')}
              <ArrowUpRight size={14} weight="bold" />
            </Link>
            <button
              onClick={() => setOpen((v) => !v)}
              className="md:hidden w-9 h-9 inline-flex items-center justify-center rounded-full hover:bg-[var(--surface-2)] transition-colors duration-300"
              aria-label="Menu"
            >
              <div className="relative w-4 h-3.5">
                <span
                  className={`absolute left-0 w-full h-[1.5px] bg-[var(--foreground)] rounded-full transition-all duration-500 ${
                    open ? 'top-1/2 -translate-y-1/2 rotate-45' : 'top-0'
                  }`}
                  style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}
                />
                <span
                  className={`absolute bottom-0 left-0 w-full h-[1.5px] bg-[var(--foreground)] rounded-full transition-all duration-500 ${
                    open ? 'top-1/2 -translate-y-1/2 -rotate-45' : ''
                  }`}
                  style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}
                />
              </div>
            </button>
          </div>
        </div>
      </nav>

      <div
        className={`fixed inset-0 z-30 md:hidden transition-all duration-500 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}
      >
        <div className="absolute inset-0 bg-[var(--bg)]/90 backdrop-blur-3xl" />
        <div className="relative h-full flex flex-col items-center justify-center gap-6 p-8">
          {[
            { label: t('landing.features.eyebrow'), href: '#features' },
            { label: t('landing.howItWorks.eyebrow'), href: '#how' },
            { label: t('landing.pricing.eyebrow'), href: '#pricing' },
            { label: t('common.signIn'), href: '/login' },
          ].map((item, i) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setOpen(false)}
              className="font-display text-[32px] font-semibold tracking-[-0.02em] text-[var(--foreground)] transition-all duration-500"
              style={{
                transform: open ? 'translateY(0)' : 'translateY(40px)',
                opacity: open ? 1 : 0,
                transitionDelay: open ? `${100 + i * 60}ms` : '0ms',
                transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)',
              }}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

function HeroPreview() {
  const t = useT();
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
      <div className="md:col-span-7 rounded-[24px] bg-[var(--bg-elevated)] p-6 md:p-8 relative overflow-hidden">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[var(--muted)]">
              {t('common.appName')}
            </p>
            <h3 className="font-display text-[26px] md:text-[32px] font-semibold tracking-[-0.02em] text-[var(--foreground)] mt-1.5">
              {t('dashboard.noTrips')}
            </h3>
          </div>
          <div className="flex -space-x-2">
            <Avatar name="You" color="#1FC9A0" ringVar="var(--bg-elevated)" />
            <Avatar name="Friend 2" color="#FF7A6B" ringVar="var(--bg-elevated)" />
            <Avatar name="Friend 3" color="#9B8CFF" ringVar="var(--bg-elevated)" />
            <Avatar name="Friend 4" color="#F5B73C" ringVar="var(--bg-elevated)" />
          </div>
        </div>

        <div className="space-y-2">
          {[
            { what: t('trip.expense.categories.lodging'), payer: 'You', day: 'Day 1' },
            { what: t('trip.expense.categories.food'), payer: 'Friend 2', day: 'Day 2' },
            { what: t('trip.expense.categories.transport'), payer: 'Friend 3', day: 'Day 3' },
            { what: t('trip.expense.categories.activities'), payer: 'Friend 4', day: 'Day 4' },
          ].map((e, i) => (
            <div
              key={i}
              className="flex items-center gap-4 px-4 py-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--muted-soft)] hover:translate-x-0.5 transition-all duration-500 group/row"
              style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}
            >
              <div className="w-9 h-9 rounded-full bg-[var(--bg)] flex items-center justify-center text-[12px] font-semibold text-[var(--foreground-soft)]">
                {e.payer.split(' ').map((n) => n[0]).join('').slice(0, 2)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-semibold text-[var(--foreground)] truncate">{e.what}</p>
                <p className="text-[12px] text-[var(--muted)] mt-0.5">{e.payer} · {e.day}</p>
              </div>
              <span className="text-[12px] text-[var(--muted-soft)] font-medium">—</span>
            </div>
          ))}
        </div>
      </div>

      <div className="md:col-span-5 flex flex-col gap-4">
        <div className="rounded-[24px] bg-[var(--foreground)] p-6 md:p-7 text-[var(--bg)] relative overflow-hidden flex-1">
          <div className="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-[var(--primary)]/15 blur-2xl" />
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase opacity-60">
            {t('trip.balances.title')}
          </p>
          <p className="font-display text-[44px] md:text-[56px] font-semibold tracking-[-0.03em] mt-3 leading-[1.0]">
            {t('trip.balances.settledUp')}
          </p>
          <p className="text-[13px] opacity-60 mt-1.5 leading-relaxed">
            {t('landing.features.settleUp.body')}
          </p>
          <div className="mt-6 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[var(--bg)]/10 border border-[var(--bg)]/10 text-[12.5px] font-semibold">
            <Sparkle size={12} weight="fill" className="text-[var(--primary)]" />
            {t('landing.features.settleUp.title')}
          </div>
        </div>

        <div className="rounded-[24px] bg-[var(--primary-soft)] border border-[var(--primary-tint)] p-5 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-[var(--primary)] flex items-center justify-center shadow-[0_4px_12px_rgba(31,201,160,0.4)]">
            <CheckCircle size={20} weight="fill" className="text-[var(--primary-foreground)]" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13.5px] font-semibold text-[var(--foreground)]">{t('trip.balances.settled')}</p>
            <p className="text-[12px] text-[var(--muted)] mt-0.5">{t('landing.features.settleUp.body')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrustedMarquee() {
  const t = useT();
  return (
    <section className="relative py-16 md:py-24 border-y border-[var(--border)] bg-[var(--bg-elevated)]/50 overflow-hidden">
      <div className="max-w-[1320px] mx-auto px-5 md:px-10 mb-10">
        <p className="text-center text-[11px] font-semibold tracking-[0.18em] uppercase text-[var(--muted)]">
          {t('landing.trustline')}
        </p>
      </div>
      <div
        className="flex overflow-hidden"
        style={{ maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)' }}
      >
        <div className="flex gap-12 md:gap-20 animate-marquee whitespace-nowrap will-change-transform">
          {[...Array(2)].flatMap((_, i) =>
            [
              { label: 'Costa Rica', icon: Island },
              { label: 'Mexico', icon: Mountains },
              { label: 'Colombia', icon: Compass },
              { label: 'United States', icon: AirplaneTakeoff },
              { label: 'Spain', icon: ForkKnife },
              { label: 'United Kingdom', icon: House },
              { label: 'Argentina', icon: Tent },
              { label: 'Japan', icon: ShoppingBag },
            ].map(({ label, icon: Icon }, idx) => (
              <span
                key={`${i}-${idx}`}
                className="font-editorial text-[26px] md:text-[32px] text-[var(--foreground)]/45 select-none flex items-center gap-3"
              >
                <Icon size={26} weight="light" className="text-[var(--foreground)]/30" />
                {label}
              </span>
            ))
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 45s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-marquee { animation: none; }
        }
      `}</style>
    </section>
  );
}

function BentoFeature({
  className,
  icon,
  tag,
  title,
  body,
  visual,
  tone = 'default',
  large = false,
}: {
  className?: string;
  icon: React.ReactNode;
  tag: string;
  title: string;
  body: string;
  visual?: React.ReactNode;
  tone?: 'default' | 'mint';
  large?: boolean;
}) {
  return (
    <Bezel
      className={className}
      radius="lg"
      shellPadding={1.5}
      tone={tone}
      innerClassName={cn('p-7 md:p-9 flex flex-col gap-6 h-full min-h-[300px]')}
    >
      <div className="flex items-center gap-2.5">
        <span
          className={cn(
            'w-9 h-9 rounded-full flex items-center justify-center',
            tone === 'mint' ? 'bg-[var(--primary-soft)] text-[var(--primary)]' : 'bg-[var(--bg)] text-[var(--foreground)]'
          )}
        >
          {icon}
        </span>
        <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--muted)]">
          {tag}
        </span>
      </div>
      <h3
        className={cn(
          'font-display font-semibold tracking-[-0.025em] text-[var(--foreground)] text-balance',
          large ? 'text-[28px] md:text-[36px] leading-[1.05]' : 'text-[20px] md:text-[24px] leading-[1.15]'
        )}
      >
        {title}
      </h3>
      <div className="text-[14.5px] leading-[1.55] text-[var(--foreground-soft)] text-pretty">{body}</div>
      {visual && <div className="mt-auto">{visual}</div>}
    </Bezel>
  );
}

function SettleVisual() {
  return (
    <div className="rounded-[20px] bg-[var(--surface)] border border-[var(--border)] p-5 flex items-center gap-4">
      <div className="flex flex-col items-end gap-0.5">
        <span className="text-[10.5px] text-[var(--muted)] font-semibold uppercase tracking-wider">Before</span>
        <span className="font-display text-[22px] font-semibold text-[var(--foreground)] tabular-nums leading-none">6</span>
        <span className="text-[10px] text-[var(--muted-soft)] font-medium">debts</span>
      </div>
      <div className="flex-1 relative h-px bg-[var(--border)]">
        <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[var(--primary)] shadow-[0_0_0_4px_rgba(31,201,160,0.18)]" />
      </div>
      <div className="flex flex-col items-start gap-0.5">
        <span className="text-[10.5px] text-[var(--primary)] font-semibold uppercase tracking-wider">After</span>
        <span className="font-display text-[22px] font-semibold text-[var(--primary)] tabular-nums leading-none">1</span>
        <span className="text-[10px] text-[var(--primary)] font-medium opacity-70">transfer</span>
      </div>
    </div>
  );
}

function InviteVisual() {
  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-full bg-[var(--surface)] border border-[var(--border)] max-w-full">
      <span className="text-[12.5px] text-[var(--muted)] font-medium truncate flex-1">spliteasy.app/invite/8f3a…</span>
      <div className="flex -space-x-1.5 flex-shrink-0">
        {['A', 'J', 'M'].map((initial) => (
          <div
            key={initial}
            className="w-6 h-6 rounded-full bg-[var(--primary)] flex items-center justify-center text-[9px] font-bold text-white ring-2 ring-[var(--surface)]"
          >
            {initial}
          </div>
        ))}
      </div>
    </div>
  );
}

function CurrencyVisual() {
  return (
    <div className="flex flex-wrap gap-2.5">
      {[
        { code: 'MXN', sym: '$', rate: '1' },
        { code: 'USD', sym: '$', rate: '17.40' },
        { code: 'EUR', sym: '€', rate: '18.92' },
      ].map((c, i) => (
        <div
          key={c.code}
          className="flex-1 min-w-[80px] rounded-[16px] bg-[var(--surface)] border border-[var(--border)] px-4 py-3.5"
          style={{ animation: `orbit-soft 6s ease-in-out ${i * 0.4}s infinite` }}
        >
          <p className="text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[var(--muted)]">{c.code}</p>
          <p className="font-display text-[18px] font-semibold text-[var(--foreground)] mt-1">
            {c.sym}
            <span className="font-numeric text-[15px] font-semibold text-[var(--muted)]">/{c.rate}</span>
          </p>
        </div>
      ))}
    </div>
  );
}

function Footer() {
  const t = useT();
  return (
    <footer className="relative pt-16 md:pt-24 pb-10 px-5 md:px-10 max-md:px-4 border-t border-[var(--border)]">
      <div className="max-w-[1320px] mx-auto">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[var(--foreground)] flex items-center justify-center">
              <ArrowsLeftRight size={14} weight="bold" className="text-[var(--bg)]" />
            </div>
            <span className="font-display text-[15px] font-semibold tracking-[-0.02em] text-[var(--foreground)]">
              {t('common.appName')}
            </span>
          </div>
          <nav className="flex flex-wrap items-center gap-x-7 gap-y-3 text-[13px] font-medium text-[var(--foreground-soft)]">
            <Link href="/terms" className="hover:text-[var(--foreground)] transition-colors duration-300">{t('landing.footer.terms')}</Link>
            <Link href="/privacy" className="hover:text-[var(--foreground)] transition-colors duration-300">{t('landing.footer.privacy')}</Link>
            <Link href="mailto:hello@spliteasy.app" className="hover:text-[var(--foreground)] transition-colors duration-300">Contact</Link>
          </nav>
        </div>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pt-6 border-t border-[var(--border)]">
          <p className="text-[12.5px] text-[var(--muted)]">
            {t('landing.footer.copyright')}
          </p>
          <p className="font-editorial text-[14px] text-[var(--muted)]">
            Costa Rica · {t('common.tagline')}
          </p>
        </div>
      </div>
    </footer>
  );
}

function cn(...inputs: (string | undefined | false | null)[]) {
  return inputs.filter(Boolean).join(' ');
}
