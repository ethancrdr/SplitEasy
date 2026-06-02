'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowsLeftRight, Sparkle, Receipt, ArrowsLeftRight as Swap } from '@phosphor-icons/react/dist/ssr';
import { useT } from '@/lib/i18n/I18nProvider';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { LanguageSwitcher } from '@/components/ui/language-switcher';

export function AuthShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grain-overlay min-h-[100dvh] bg-[var(--bg)] flex flex-col lg:flex-row">
      <div className="flex-1 flex flex-col px-5 md:px-12 lg:px-16 py-8 md:py-12 max-md:px-4">
        <div className="flex items-center justify-between self-stretch">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-full bg-[var(--foreground)] flex items-center justify-center transition-transform duration-700 group-hover:rotate-180" style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}>
              <ArrowsLeftRight size={14} weight="bold" className="text-[var(--bg)]" />
            </div>
            <span className="font-display text-[15px] font-semibold tracking-[-0.02em] text-[var(--foreground)]">
              SplitEasy
            </span>
          </Link>
          <div className="flex items-center gap-1.5">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center py-10">
          <div className="w-full max-w-[420px]">
            {children}
          </div>
        </div>

        <p className="text-[12px] text-[var(--muted-soft)] text-center lg:text-left">
          © 2026 SplitEasy · Costa Rica
        </p>
      </div>

      <div className="hidden lg:flex flex-1 relative overflow-hidden p-12">
        <AuthEditorialPanel />
      </div>
    </div>
  );
}

function AuthEditorialPanel() {
  const t = useT();
  return (
    <div className="relative w-full h-full rounded-[44px] bg-[var(--foreground)] text-[var(--bg)] p-12 flex flex-col justify-between overflow-hidden">
      <div className="absolute -top-32 -right-32 w-[480px] h-[480px] rounded-full bg-[var(--primary)]/20 blur-3xl" />
      <div className="absolute -bottom-40 -left-40 w-[400px] h-[400px] rounded-full bg-[#9B8CFF]/15 blur-3xl" />

      <div className="relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--bg)]/10 border border-[var(--bg)]/10 text-[11px] font-semibold tracking-[0.18em] uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] pulse-soft" />
          SplitEasy
        </div>
        <h2 className="mt-8 font-display text-[40px] xl:text-[48px] leading-[1.05] tracking-[-0.035em] font-semibold text-balance">
          {t('landing.cta.title')}
          <br />
          <span className="font-editorial text-[var(--primary)]">
            {t('landing.cta.titleItalic')}
          </span>
        </h2>
        <p className="mt-5 text-[16px] leading-[1.55] opacity-70 max-w-[420px] text-pretty">
          {t('landing.cta.body')}
        </p>
      </div>

      <div className="relative z-10">
        <AuthPreviewCard />
      </div>
    </div>
  );
}

export function AuthPreviewCard() {
  const t = useT();
  return (
    <div className="rounded-[24px] bg-[var(--bg)]/5 border border-[var(--bg)]/10 p-5 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4">
        <span className="text-[11px] font-semibold tracking-[0.18em] uppercase opacity-60">{t('common.appName')}</span>
        <Sparkle size={14} weight="fill" className="text-[var(--primary)]" />
      </div>
      <div className="space-y-2">
        {[
          { who: 'You', what: t('trip.expense.categories.lodging'), amount: '—' },
          { who: 'Friend 2', what: t('trip.expense.categories.food'), amount: '—' },
          { who: 'Friend 3', what: t('trip.expense.categories.transport'), amount: '—' },
        ].map((e, i) => (
          <div key={i} className="flex items-center gap-3 px-3.5 py-2.5 rounded-[14px] bg-[var(--bg)]/[0.04] border border-[var(--bg)]/[0.06]">
            <div className="w-7 h-7 rounded-full bg-[var(--bg)]/10 flex items-center justify-center text-[11px] font-semibold">
              {e.who[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12.5px] font-semibold truncate">{e.what}</p>
              <p className="text-[10.5px] opacity-50 mt-0.5">{e.who}</p>
            </div>
            <span className="font-numeric text-[13px] font-semibold">{e.amount}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 pt-4 border-t border-[var(--bg)]/10 flex items-center justify-between">
        <span className="text-[11.5px] opacity-60">{t('trip.balances.title')}</span>
        <span className="font-display text-[18px] font-semibold text-[var(--primary)]">{t('trip.balances.settledUp')}</span>
      </div>
    </div>
  );
}
