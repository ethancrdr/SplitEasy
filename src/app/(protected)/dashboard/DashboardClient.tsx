'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  MagnifyingGlass,
  X,
  ArrowsLeftRight,
  CaretRight,
  Receipt,
  Users,
  Sparkle,
  ArrowUpRight,
  DotsThree,
} from '@phosphor-icons/react/dist/ssr';
import { BouncyNumber } from '@/components/ui/bouncy-number';
import { MagneticButton } from '@/components/ui/magnetic-button';
import { Bezel, Reveal, Stagger, Eyebrow } from '@/components/ui/primitives';
import { useT } from '@/lib/i18n/I18nProvider';
import { useTripBalances } from '@/lib/hooks/use-trip-balances';
import { formatMoney, getCurrencySymbol, sumConverted } from '@/lib/currency';
import type { CurrencyCode } from '@/lib/constants';
import type { User } from '@supabase/supabase-js';
import type { TripWithBalances } from '@/types';

const AVATAR_PALETTE = ['#1FC9A0', '#FF7A6B', '#9B8CFF', '#F5B73C', '#56B6E6', '#F47FB0'];

interface DashboardClientProps {
  user: User;
  defaultCurrency: CurrencyCode;
  rates: Record<CurrencyCode, number>;
}

type StatusFilter = 'active' | 'archived';

export function DashboardClient({ user, defaultCurrency, rates }: DashboardClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useT();
  const { data: trips, isLoading, error } = useTripBalances(user.id);
  const userName = user.user_metadata?.full_name?.split(' ')[0];
  const [query, setQuery] = React.useState(searchParams.get('q') ?? '');
  const [status, setStatus] = React.useState<StatusFilter>(
    (searchParams.get('status') as StatusFilter) ?? 'active'
  );
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (status !== 'active') params.set('status', status);
    const next = params.toString();
    router.replace(next ? `?${next}` : '?', { scroll: false });
  }, [query, status, router]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const tripsSafe = React.useMemo(() => trips ?? [], [trips]);

  const visibleTrips = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return tripsSafe.filter((trip) => {
      if (status === 'active' && trip.is_archived) return false;
      if (status === 'archived' && !trip.is_archived) return false;
      if (!q) return true;
      return (
        trip.name.toLowerCase().includes(q) ||
        (trip.description || '').toLowerCase().includes(q)
      );
    });
  }, [tripsSafe, query, status]);

  const totals = React.useMemo(() => {
    const active = tripsSafe.filter((trip) => !trip.is_archived);
    const spent = sumConverted(
      active.map((trip) => ({ amount: trip.userSpent, currency: trip.currency })),
      defaultCurrency,
      rates
    );
    const owes = sumConverted(
      active
        .filter((trip) => trip.userBalance < 0)
        .map((trip) => ({ amount: -trip.userBalance, currency: trip.currency })),
      defaultCurrency,
      rates
    );
    const settledCount = active.filter((trip) => trip.kind === 'settled').length;
    return { spent, owes, settledCount, count: active.length };
  }, [tripsSafe, defaultCurrency, rates]);

  return (
    <div className="relative min-h-screen bg-[var(--bg)]">
      <div className="max-w-[1320px] mx-auto px-6 md:px-10 py-10 md:py-14 pb-24 max-md:px-4">
        {/* Header */}
        <Reveal>
          <div className="flex items-end justify-between gap-4 flex-wrap mb-10 md:mb-14">
            <div>
              <Eyebrow className="mb-4">{t('dashboard.eyebrow')}</Eyebrow>
              <h1 className="font-display text-[40px] sm:text-[52px] md:text-[64px] leading-[1.0] tracking-[-0.035em] font-semibold text-[var(--foreground)] text-balance">
                {userName ? (
                  <>{t('dashboard.greeting')}, <span className="font-editorial text-[var(--primary)]">{userName}.</span></>
                ) : (
                  <>{t('dashboard.greeting')}.</>
                )}
              </h1>
            </div>
            <MagneticButton
              onClick={() => router.push('/trips/new')}
              variant="primary"
              size="lg"
              icon="arrow-up-right"
            >
              {t('nav.newTrip')}
            </MagneticButton>
          </div>
        </Reveal>

        {/* Bento stats */}
        <Stagger className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6 mb-10 md:mb-14" step={100}>
          {/* Hero stat */}
          <Bezel
            className="md:col-span-7"
            radius="lg"
            shellPadding={1.5}
            tone="mint"
            innerClassName="p-7 md:p-10"
          >
            <div className="flex items-start justify-between mb-8">
              <Eyebrow dot>{t('dashboard.stats.eyebrow')}</Eyebrow>
              <div className="w-10 h-10 rounded-full bg-[#1FC9A0] flex items-center justify-center shadow-[0_4px_12px_rgba(31,201,160,0.4)]">
                <Sparkle size={16} weight="fill" className="text-white" />
              </div>
            </div>
            <div>
              <p className="text-[12px] font-semibold tracking-[0.18em] uppercase text-[var(--muted)]">
                {t('dashboard.stats.totalSpent')}
              </p>
              <p className="mt-3 font-display text-[64px] sm:text-[80px] md:text-[96px] leading-[0.95] tracking-[-0.04em] font-semibold text-[var(--foreground)]">
                <BouncyNumber value={Math.round(totals.spent * 100)} format={(n) => Math.round(n / 100).toLocaleString()} className="text-[var(--foreground)]" />
                <span className="text-[28px] sm:text-[32px] md:text-[40px] text-[var(--muted)] ml-2 font-medium">{defaultCurrency}</span>
              </p>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[var(--border)]/60 text-[12.5px] font-semibold text-[var(--foreground)]">
                <Receipt size={12} weight="bold" className="text-[var(--primary)]" />
                {totals.count} {t('dashboard.stats.activeTrips')}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[var(--border)]/60 text-[12.5px] font-semibold text-[var(--foreground)]">
                <Users size={12} weight="bold" className="text-[var(--primary)]" />
                {totals.settledCount} {t('dashboard.stats.settled')}
              </span>
            </div>
          </Bezel>

          <Bezel
            className="md:col-span-5"
            radius="lg"
            shellPadding={1.5}
            innerClassName="p-7 md:p-9 flex flex-col gap-6"
          >
            <Eyebrow dot={false}>{t('trip.balances.youOwe')}</Eyebrow>
            <p className="font-display text-[44px] md:text-[56px] leading-[0.95] tracking-[-0.035em] font-semibold text-[var(--foreground)]">
              {getCurrencySymbol(defaultCurrency)}<BouncyNumber value={Math.round(totals.owes * 100)} format={(n) => Math.round(n / 100).toLocaleString()} />
            </p>
            <p className="text-[13.5px] text-[var(--muted)] leading-relaxed -mt-3">
              {t('dashboard.acrossGroups')}
            </p>
            <div className="mt-auto pt-4 flex items-center justify-between border-t border-[var(--border)]/60">
              <span className="text-[12.5px] font-semibold text-[var(--muted)]">{t('trip.balances.settleUp')}</span>
              <Link
                href="/balances"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--primary)] text-white text-[12px] font-semibold shadow-[0_4px_10px_rgba(31,201,160,0.3)] hover:shadow-[0_6px_14px_rgba(31,201,160,0.4)] hover:-translate-y-0.5 transition-all duration-300"
                style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}
              >
                {t('trip.balances.settleUp')} →
              </Link>
            </div>
          </Bezel>
        </Stagger>

        {/* Section title + search */}
        <Reveal className="mb-5">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <h2 className="font-display text-[28px] md:text-[36px] font-semibold tracking-[-0.03em] text-[var(--foreground)]">
              {status === 'archived' ? t('dashboard.filterArchived') : t('dashboard.stats.activeTrips')}
            </h2>
            <span className="text-[12.5px] font-semibold text-[var(--muted)]">
              {visibleTrips.length} {t('dashboard.groups')}
            </span>
          </div>
        </Reveal>

        {isLoading ? (
          <Reveal>
            <Bezel radius="xl" shellPadding={1.5} innerClassName="p-14 text-center">
              <div className="mx-auto w-16 h-16 rounded-full shimmer mb-5" />
              <div className="h-7 w-48 shimmer rounded-md mx-auto" />
              <div className="mt-2 h-4 w-64 shimmer rounded-md mx-auto" />
            </Bezel>
          </Reveal>
        ) : error ? (
          <Reveal>
            <Bezel radius="xl" shellPadding={1.5} innerClassName="p-14 text-center">
              <p className="text-[15px] font-semibold text-[var(--destructive)]">
                {t('common.error') || 'Error loading groups'}
              </p>
              <button
                onClick={() => window.location.reload()}
                className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--bg)] hover:bg-[var(--bg-elevated)] text-[var(--foreground)] text-[13px] font-semibold transition-colors duration-300"
              >
                {t('common.retry') || 'Retry'}
              </button>
            </Bezel>
          </Reveal>
        ) : tripsSafe.length === 0 ? (
          <Reveal>
            <Bezel radius="xl" shellPadding={1.5} innerClassName="p-14 text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-[#1FC9A0]/10 flex items-center justify-center mb-5">
                <ArrowsLeftRight size={28} weight="light" className="text-[var(--primary)]" />
              </div>
              <h3 className="font-display text-[24px] font-semibold tracking-[-0.025em] text-[var(--foreground)]">
                {t('dashboard.noTrips')}
              </h3>
              <p className="mt-2 text-[14.5px] text-[var(--muted)] max-w-[360px] mx-auto leading-relaxed">
                {t('dashboard.noTripsBody')}
              </p>
              <div className="mt-6 inline-flex">
                <MagneticButton
                  onClick={() => router.push('/trips/new')}
                  variant="primary"
                  size="md"
                  icon="arrow-up-right"
                >
                  {t('dashboard.createTrip')}
                </MagneticButton>
              </div>
            </Bezel>
          </Reveal>
        ) : (
          <>
            {/* Search bar */}
            <Reveal delay={100} className="mb-6">
              <div className="flex items-center gap-3 max-w-[480px]">
                <Bezel
                  radius="pill"
                  shellPadding={0.5}
                  innerClassName="flex items-center pl-4 pr-1.5 py-1.5"
                  className="flex-1"
                >
                  <MagnifyingGlass size={16} weight="regular" className="text-[var(--muted)] flex-shrink-0" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t('dashboard.searchPlaceholder')}
                    className="flex-1 bg-transparent border-0 outline-none px-3 text-[14px] font-medium text-[var(--foreground)] placeholder:text-[var(--muted-soft)]"
                    aria-label={t('dashboard.searchPlaceholder')}
                  />
                  {query ? (
                    <button
                      onClick={() => setQuery('')}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--muted)] hover:bg-[var(--bg)] transition-colors duration-300"
                      aria-label={t('common.close')}
                    >
                      <X size={12} weight="bold" />
                    </button>
                  ) : (
                    <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 h-6 rounded-md bg-[var(--bg)] text-[10.5px] font-bold text-[var(--muted)]">
                      ⌘K
                    </kbd>
                  )}
                </Bezel>
              </div>
            </Reveal>

            {visibleTrips.length === 0 ? (
              <Bezel radius="lg" shellPadding={1.5} innerClassName="p-10 text-center">
                <p className="text-[15px] font-semibold text-[var(--foreground)]">
                  {t('dashboard.noResultsFor')} <span className="font-editorial">&ldquo;{query}&rdquo;</span>
                </p>
                <p className="mt-1.5 text-[13px] text-[var(--muted)]">
                  {t('dashboard.noResultsHint')}
                </p>
                <button
                  onClick={() => {
                    setQuery('');
                    searchInputRef.current?.focus();
                  }}
                  className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--bg)] hover:bg-[var(--bg-elevated)] text-[var(--foreground)] text-[13px] font-semibold transition-colors duration-300"
                >
                  <X size={12} weight="bold" />
                  {t('dashboard.clearSearch')}
                </button>
              </Bezel>
            ) : (
              <Stagger
                className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6"
                step={80}
              >
                {visibleTrips.map((trip, i) => (
                  <TripCard key={trip.id} trip={trip} index={i} />
                ))}
              </Stagger>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function TripCard({ trip, index }: { trip: TripWithBalances; index: number }) {
  const t = useT();
  const isWide = index === 0;
  return (
    <Link
      href={`/trips/${trip.id}`}
      className={isWide ? 'md:col-span-7' : 'md:col-span-5'}
    >
      <Bezel
        radius="lg"
        shellPadding={1.5}
        innerClassName="p-7 md:p-9 h-full flex flex-col"
        className="h-full transition-transform duration-700 hover:-translate-y-1.5"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[var(--muted)]">
              {trip.currency} · {trip.member_count || 0} {t('trip.card.members')}
            </p>
            <h3 className="mt-2 font-display text-[26px] md:text-[30px] leading-[1.1] tracking-[-0.025em] font-semibold text-[var(--foreground)] text-balance">
              {trip.name}
            </h3>
            <p className="mt-1.5 text-[13.5px] text-[var(--muted)] truncate">
              {trip.description || t('common.appName')}
            </p>
          </div>
          <button
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--muted)] hover:bg-[var(--bg)] transition-colors duration-300"
            aria-label={t('nav.settings')}
          >
            <DotsThree size={20} weight="bold" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <div className="flex -space-x-2">
            {Array.from({ length: Math.min(4, trip.member_count || 1) }).map((_, i) => (
              <div
                key={i}
                className="w-9 h-9 rounded-full ring-[3px] ring-white flex items-center justify-center text-white text-[12px] font-semibold"
                style={{ background: AVATAR_PALETTE[i % AVATAR_PALETTE.length] }}
              >
                {String.fromCharCode(65 + i)}
              </div>
            ))}
            {(trip.member_count || 0) > 4 && (
              <div className="w-9 h-9 rounded-full ring-[3px] ring-white bg-[var(--bg)] flex items-center justify-center text-[11px] font-semibold text-[var(--muted)]">
                +{trip.member_count - 4}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-[var(--muted)]">
            <span className="text-[12px] font-semibold">{t('trip.card.open')}</span>
            <ArrowUpRight size={14} weight="bold" />
          </div>
        </div>

        <div className="mt-auto pt-6 flex items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--muted)]">
              {t('trip.card.spentSoFar')}
            </p>
            <p className="mt-1 font-display text-[28px] font-semibold tracking-[-0.025em] text-[var(--foreground)]">
              {formatMoney(trip.totalSpent, trip.currency)}
            </p>
          </div>
          <div className="h-1.5 w-24 rounded-full bg-[var(--bg)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#1FC9A0]"
              style={{ width: `${trip.totalSpent > 0 ? Math.min(100, (trip.userSpent / trip.totalSpent) * 100) : 0}%` }}
            />
          </div>
        </div>
      </Bezel>
    </Link>
  );
}
