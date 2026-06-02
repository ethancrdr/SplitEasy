'use client';

import * as React from 'react';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { LOCALES, type Locale } from '@/lib/i18n/config';
import { CaretDown, Check, Globe } from '@phosphor-icons/react';

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale } = useI18n();
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const current = LOCALES.find((l) => l.value === locale) ?? LOCALES[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-[12.5px] font-semibold tracking-[0.02em] text-[var(--foreground-soft)] transition-all duration-300 hover:bg-[var(--surface-2)] hover:text-[var(--foreground)] active:scale-95"
        aria-label="Language"
      >
        {compact ? (
          <Globe weight="light" size={16} />
        ) : (
          <>
            <span className="font-numeric text-[11px] opacity-70">{current.flag}</span>
            <span>{current.native}</span>
            <CaretDown
              weight="bold"
              size={10}
              className={`opacity-60 transition-transform duration-300 ${
                open ? 'rotate-180' : 'rotate-0'
              }`}
            />
          </>
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 top-[calc(100%+8px)] z-50 min-w-[160px] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-deep"
          style={{ animation: 'reveal 240ms cubic-bezier(0.32, 0.72, 0, 1) both' }}
        >
          {LOCALES.map((l) => {
            const active = l.value === locale;
            return (
              <button
                key={l.value}
                type="button"
                onClick={() => {
                  setLocale(l.value as Locale);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition-colors duration-200 ${
                  active
                    ? 'bg-[var(--primary-soft)] text-[var(--foreground)]'
                    : 'text-[var(--foreground-soft)] hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="font-numeric text-[10.5px] font-semibold opacity-60">
                    {l.flag}
                  </span>
                  <span>{l.native}</span>
                </span>
                {active && <Check weight="bold" size={12} className="text-[var(--primary)]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
