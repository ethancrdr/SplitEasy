'use client';

import * as React from 'react';
import Link from 'next/link';
import { Card, BalanceTag } from '@/components/ui/wireframe';
import { useTripBalances } from '@/lib/hooks/use-trip-balances';
import { getCurrencySymbol, sumConverted } from '@/lib/currency';
import { useT } from '@/lib/i18n/I18nProvider';
import type { CurrencyCode } from '@/lib/constants';
import type { User } from '@supabase/supabase-js';

interface BalancesClientProps {
  user: User;
  defaultCurrency: CurrencyCode;
  rates: Record<CurrencyCode, number>;
}

export function BalancesClient({ user, defaultCurrency, rates }: BalancesClientProps) {
  const t = useT();
  const { data, isLoading, error } = useTripBalances(user.id);
  const symbol = getCurrencySymbol(defaultCurrency);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        <div className="max-w-[1120px] mx-auto px-10 py-9 pb-20">
          <div className="h-9 w-48 shimmer rounded-md mb-1" />
          <div className="h-4 w-64 shimmer rounded-md mb-8" />
          <div className="flex gap-4 items-stretch mb-8">
            <div className="flex-1 h-24 shimmer rounded-[22px]" />
            <div className="flex-1 h-24 shimmer rounded-[22px]" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        <div className="max-w-[1120px] mx-auto px-10 py-9 pb-20">
          <p className="text-[var(--destructive)] font-semibold">{t('common.error') || 'Error loading balances'}</p>
        </div>
      </div>
    );
  }

  const trips = (data ?? []).filter((trip) => !trip.is_archived);
  const globalOwed = sumConverted(
    trips
      .filter((trip) => trip.userBalance > 0)
      .map((trip) => ({ amount: trip.userBalance, currency: trip.currency })),
    defaultCurrency,
    rates
  );
  const globalOwes = sumConverted(
    trips
      .filter((trip) => trip.userBalance < 0)
      .map((trip) => ({ amount: -trip.userBalance, currency: trip.currency })),
    defaultCurrency,
    rates
  );

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <div className="max-w-[1120px] mx-auto px-10 py-9 pb-20">
        <div className="mb-7">
          <h1 className="font-display text-[32px] font-semibold tracking-[-0.4px] text-[var(--foreground)]">
            {t('balances.title')}
          </h1>
          <p className="text-sm font-semibold text-[var(--muted)] mt-1">
            {t('balances.subtitle')}
          </p>
        </div>

        <div className="flex gap-4 items-stretch mb-8">
          <Card className="flex-1 p-[22px] bg-[var(--primary)] text-white rounded-[22px] shadow-[0_14px_30px_rgba(31,201,160,0.32)]">
            <p className="text-[13px] font-extrabold opacity-90 uppercase tracking-[0.3px]">{t('balances.totalOwed')}</p>
            <p className="font-numeric text-[38px] font-semibold mt-1">{symbol}{globalOwed.toLocaleString()}</p>
          </Card>
          <Card className="flex-1 p-[22px] rounded-[22px]">
            <p className="text-[13px] font-extrabold text-[var(--destructive)] uppercase tracking-[0.3px]">{t('balances.totalOwes')}</p>
            <p className="font-numeric text-[38px] font-semibold text-[var(--destructive)] mt-1">{symbol}{globalOwes.toLocaleString()}</p>
          </Card>
        </div>

        <div className="mt-8">
          <h2 className="font-display text-[20px] font-semibold text-[var(--foreground)] mb-4">{t('balances.byGroup')}</h2>

          {trips.length === 0 ? (
            <Card className="rounded-[20px] p-14 text-center">
              <div className="mx-auto w-16 h-16 rounded-[20px] bg-[var(--primary-soft)] flex items-center justify-center">
                <svg className="w-7 h-7 text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 8a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 12h4v-2h-4a1 1 0 000 2z" />
                </svg>
              </div>
              <h3 className="font-display text-[20px] font-semibold text-[var(--foreground)] mt-5">
                {t('balances.empty.title')}
              </h3>
              <p className="text-[14.5px] text-[var(--muted)] font-semibold mt-2 max-w-[360px] mx-auto leading-relaxed">
                {t('balances.empty.body')}
              </p>
              <Link
                href="/dashboard"
                className="mt-5 inline-flex items-center gap-2 px-5 py-3 rounded-[14px] bg-[var(--primary)] text-white font-bold text-sm shadow-[0_8px_20px_rgba(31,201,160,0.38)] hover:-translate-y-0.5 transition-all duration-150"
              >
                {t('balances.empty.viewGroups')}
              </Link>
            </Card>
          ) : (
            <Card className="rounded-[20px] shadow-[0_2px_10px_rgba(30,43,40,0.05),0_1px_3px_rgba(30,43,40,0.04)] overflow-hidden">
              {trips.map((trip, i) => (
                <div key={trip.id}>
                  <div
                    className={`flex items-center gap-3 px-5 py-4 ${
                      i < trips.length - 1 ? 'border-b border-[var(--border-soft)]' : ''
                    }`}
                  >
                    <Link href={`/trips/${trip.id}`} className="flex items-center gap-3 flex-1 min-w-0 hover:opacity-80 transition-opacity">
                      <div
                        className="w-11 h-11 rounded-[13px] bg-[var(--primary-soft)] flex items-center justify-center text-[22px] flex-shrink-0"
                      >
                        {trip.name[0]?.toUpperCase() || '?'}
                      </div>
                      <div className="flex-1 min-w-0 text-left">
                        <p className="text-[15.5px] font-bold text-[var(--foreground)]">{trip.name}</p>
                        <p className="text-[12.5px] font-bold text-[var(--muted)]">{trip.members.length} {t('balances.persons')}</p>
                      </div>
                    </Link>
                    <BalanceTag kind={trip.kind} amount={trip.userBalance} symbol={getCurrencySymbol(trip.currency)} />
                    {trip.kind !== 'settled' && (
                      <Link
                        href={`/trips/${trip.id}/settle`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--primary)] text-white text-[12px] font-semibold shadow-[0_4px_10px_rgba(31,201,160,0.3)] hover:shadow-[0_6px_14px_rgba(31,201,160,0.4)] hover:-translate-y-0.5 transition-all duration-300 whitespace-nowrap"
                        style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}
                      >
                        {t('trip.balances.settleUp')} →
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
