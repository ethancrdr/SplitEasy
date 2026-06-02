'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowsLeftRight } from '@phosphor-icons/react/dist/ssr';
import { useT } from '@/lib/i18n/I18nProvider';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { LanguageSwitcher } from '@/components/ui/language-switcher';

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = useT();
  return (
    <div className="grain-overlay min-h-[100dvh] bg-[var(--bg)] flex flex-col">
      <header className="px-5 md:px-12 py-6 md:py-8 max-md:px-4">
        <div className="max-w-[860px] mx-auto flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-full bg-[var(--foreground)] flex items-center justify-center transition-transform duration-700 group-hover:rotate-180" style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}>
              <ArrowsLeftRight size={14} weight="bold" className="text-[var(--bg)]" />
            </div>
            <span className="font-display text-[15px] font-semibold tracking-[-0.02em] text-[var(--foreground)]">
              {t('common.appName')}
            </span>
          </Link>
          <nav className="flex items-center gap-2">
            <Link
              href="/terms"
              className="px-4 py-2 rounded-full text-[13px] font-semibold text-[var(--foreground)] bg-[var(--bg)] hover:bg-[var(--bg-elevated)] transition-colors duration-300"
            >
              {t('landing.footer.terms')}
            </Link>
            <Link
              href="/privacy"
              className="px-4 py-2 rounded-full text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--foreground)] transition-colors duration-300"
            >
              {t('landing.footer.privacy')}
            </Link>
            <LanguageSwitcher />
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="flex-1 px-5 md:px-12 py-10 md:py-16 max-md:px-4">
        <div className="max-w-[760px] mx-auto">
          {children}
        </div>
      </main>

      <footer className="px-5 md:px-12 py-8 border-t border-[var(--border)]/60 max-md:px-4">
        <div className="max-w-[860px] mx-auto flex items-center justify-between flex-wrap gap-3">
          <p className="text-[12px] text-[var(--muted)]">© 2026 {t('common.appName')}</p>
          <p className="font-editorial text-[13px] text-[var(--muted)]">Costa Rica</p>
        </div>
      </footer>
    </div>
  );
}
