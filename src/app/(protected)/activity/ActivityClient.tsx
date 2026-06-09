'use client';

import * as React from 'react';
import Link from 'next/link';
import { CheckCircle } from '@phosphor-icons/react/dist/ssr';
import { Card, Avatar } from '@/components/ui/wireframe';
import { useActivity } from '@/lib/hooks/use-activity';
import { useT } from '@/lib/i18n/I18nProvider';
import type { User } from '@supabase/supabase-js';

interface ActivityClientProps {
  user: User;
}

const currencySymbols: Record<string, string> = {
  USD: '$', EUR: '€', GBP: '£', CRC: '₡', MXN: '$', COP: '$',
};

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Ahora';
  if (diffMins < 60) return `hace ${diffMins} min`;
  if (diffHours < 24) return `hace ${diffHours}h`;
  if (diffDays === 1) return 'Ayer';
  if (diffDays < 7) return `hace ${diffDays} días`;
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}

export function ActivityClient({ user }: ActivityClientProps) {
  const t = useT();
  const { data: activities, isLoading, error } = useActivity(user.id);
  const sym = (currency: string) => currencySymbols[currency] || '$';

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        <div className="max-w-[1120px] mx-auto px-10 py-9 pb-20">
          <div className="h-9 w-48 shimmer rounded-md mb-1" />
          <div className="h-4 w-64 shimmer rounded-md mb-8" />
          <div className="rounded-[20px] overflow-hidden">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3.5 px-5 py-4 border-b border-[var(--border-soft)] last:border-b-0">
                <div className="w-[42px] h-[42px] rounded-full shimmer flex-shrink-0" />
                <div className="flex-1">
                  <div className="h-4 w-48 shimmer rounded-md" />
                  <div className="h-3 w-32 shimmer rounded-md mt-1" />
                </div>
                <div className="h-4 w-16 shimmer rounded-md" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        <div className="max-w-[1120px] mx-auto px-10 py-9 pb-20">
          <p className="text-[var(--destructive)] font-semibold">{t('common.error') || 'Error loading activity'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <div className="max-w-[1120px] mx-auto px-10 py-9 pb-20">
        <div className="mb-7">
          <h1 className="font-display text-[32px] font-semibold tracking-[-0.4px] text-[var(--foreground)]">
            {t('activity.title')}
          </h1>
          <p className="text-sm font-semibold text-[var(--muted)] mt-1">
            {t('activity.subtitle')}
          </p>
        </div>

        {activities!.length === 0 ? (
          <Card className="rounded-[20px] p-14 text-center">
            <div className="mx-auto w-16 h-16 rounded-[20px] bg-[var(--primary-soft)] flex items-center justify-center">
              <svg className="w-7 h-7 text-[var(--primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 9a6 6 0 0112 0c0 5 2 6 2 6H4s2-1 2-6z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 20a2 2 0 004 0" />
              </svg>
            </div>
            <h3 className="font-display text-[20px] font-semibold text-[var(--foreground)] mt-5">
              {t('activity.empty.title')}
            </h3>
            <p className="text-[14.5px] text-[var(--muted)] font-semibold mt-2 max-w-[360px] mx-auto leading-relaxed">
              {t('activity.empty.body')}
            </p>
            <Link
              href="/dashboard"
              className="mt-5 inline-flex items-center gap-2 px-5 py-3 rounded-[14px] bg-[var(--primary)] text-white font-bold text-sm shadow-[0_8px_20px_rgba(31,201,160,0.38)] hover:-translate-y-0.5 transition-all duration-150"
            >
              {t('activity.empty.viewGroups')}
            </Link>
          </Card>
        ) : (
          <Card className="rounded-[20px] shadow-[0_2px_10px_rgba(30,43,40,0.05),0_1px_3px_rgba(30,43,40,0.04)] overflow-hidden">
            {activities!.map((activity, i) => (
              <Link
                key={activity.id}
                href={`/trips/${activity.tripId}`}
                className={`flex items-center gap-3.5 px-5 py-4 hover:bg-[var(--bg)] transition-all ${
                  i < activities!.length - 1 ? 'border-b border-[var(--border-soft)]' : ''
                }`}
              >
                {activity.type === 'expense_added' ? (
                  <>
                    <Avatar name={activity.payerName} size={42} />
                    <div className="flex-1 min-w-0">
                      <p className="text-[15px] font-semibold text-[var(--foreground)]">
                        <b className="font-bold">{activity.payerName}</b>{' '}
                        {t('activity.added')}{' '}
                        <b className="font-bold">{activity.expenseName}</b>
                      </p>
                      <p className="text-[12.5px] font-bold text-[var(--muted)] mt-0.5">
                        {activity.tripName} · {timeAgo(activity.createdAt)}
                      </p>
                    </div>
                    <span className="font-numeric text-[15px] font-semibold text-[var(--foreground)]">
                      {sym(activity.currency)}{activity.amount.toLocaleString()}
                    </span>
                  </>
                ) : (
                  <>
                    <div className="w-[42px] h-[42px] rounded-full bg-[var(--primary)]/15 flex items-center justify-center flex-shrink-0">
                      <CheckCircle size={20} weight="fill" className="text-[var(--primary)]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[15px] font-semibold text-[var(--foreground)]">
                        <b className="font-bold">{activity.fromName}</b>
                        <span className="text-[var(--muted)] font-normal"> le pagó </span>
                        <b className="font-bold">{sym(activity.currency)}{activity.amount.toLocaleString()}</b>
                        <span className="text-[var(--muted)] font-normal"> a </span>
                        <b className="font-bold">{activity.toName}</b>
                      </p>
                      <p className="text-[12.5px] font-bold text-[var(--muted)] mt-0.5">
                        {activity.tripName} · {timeAgo(activity.createdAt)}
                      </p>
                    </div>
                  </>
                )}
              </Link>
            ))}
          </Card>
        )}
      </div>
    </div>
  );
}
