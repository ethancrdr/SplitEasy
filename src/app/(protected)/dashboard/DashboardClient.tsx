'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import {
  Plus,
  MagnifyingGlass,
  X,
  ArrowsLeftRight,
  CaretRight,
  Receipt,
  Users,
  Wallet,
  Sparkle,
  ArrowUpRight,
  DotsThree,
} from '@phosphor-icons/react/dist/ssr';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CURRENCIES } from '@/lib/constants';
import { BouncyNumber } from '@/components/ui/bouncy-number';
import { MagneticButton } from '@/components/ui/magnetic-button';
import { Bezel, Reveal, Stagger, Eyebrow } from '@/components/ui/primitives';
import { useT } from '@/lib/i18n/I18nProvider';
import type { User } from '@supabase/supabase-js';
import type { TripWithMembers } from '@/types';

const EMOJIS = ['🏝️', '🗼', '⛰️', '🏖️', '🎿', '🚐', '🎪', '🏕️', '🌴', '✈️', '🎭', '🏔️'];

const AVATAR_PALETTE = ['#1FC9A0', '#FF7A6B', '#9B8CFF', '#F5B73C', '#56B6E6', '#F47FB0'];

interface DashboardClientProps {
  user: User;
  initialTrips: TripWithMembers[];
}

type StatusFilter = 'active' | 'archived';

export function DashboardClient({ user, initialTrips }: DashboardClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useT();
  const [trips] = React.useState(initialTrips);
  const userName = user.user_metadata?.full_name?.split(' ')[0] || 'there';
  const [createOpen, setCreateOpen] = React.useState(false);
  const [creating, setCreating] = React.useState(false);
  const [newTrip, setNewTrip] = React.useState({ name: '', emoji: '🏝️', currency: 'MXN' });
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

  const visibleTrips = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return trips.filter((t) => {
      if (status === 'active' && t.is_archived) return false;
      if (status === 'archived' && !t.is_archived) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q)
      );
    });
  }, [trips, query, status]);

  const totals = React.useMemo(() => {
    const active = trips.filter((t) => !t.is_archived);
    const owed = active.length * 1.7; // placeholder aggregate
    const owes = active.length * 0.6;
    return { owed, owes, count: active.length };
  }, [trips]);

  const handleCreateTrip = async () => {
    if (!newTrip.name.trim()) {
      toast.error(t('dashboard.noTrips'));
      return;
    }
    setCreating(true);
    try {
      const response = await fetch('/api/trips/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newTrip.name.trim(),
          currency: newTrip.currency,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.error || t('toast.error'));
        return;
      }

      toast.success(t('toast.tripCreated'));
      setCreateOpen(false);
      router.push(`/trips/${result.trip.id}`);
      router.refresh();
    } catch (err) {
      console.error('Create trip error:', err);
      toast.error(t('toast.error'));
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[var(--bg)]">
      <div className="max-w-[1320px] mx-auto px-6 md:px-10 py-10 md:py-14 pb-24 max-md:px-4">
        {/* Header */}
        <Reveal>
          <div className="flex items-end justify-between gap-4 flex-wrap mb-10 md:mb-14">
            <div>
              <Eyebrow className="mb-4">{t('dashboard.eyebrow')}</Eyebrow>
              <h1 className="font-display text-[40px] sm:text-[52px] md:text-[64px] leading-[1.0] tracking-[-0.035em] font-semibold text-[var(--foreground)] text-balance">
                {t('dashboard.greeting')}, <span className="font-editorial text-[var(--primary)]">{userName}.</span>
              </h1>
            </div>
            <MagneticButton
              onClick={() => setCreateOpen(true)}
              variant="primary"
              size="lg"
              icon="arrow-up-right"
            >
              New trip
            </MagneticButton>
          </div>
        </Reveal>

        {/* Bento stats */}
        <Stagger className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6 mb-10 md:mb-14" step={100}>
          {/* Hero stat — owed */}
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
                t('dashboard.stats.totalSpent')
              </p>
              <p className="mt-3 font-display text-[64px] sm:text-[80px] md:text-[96px] leading-[0.95] tracking-[-0.04em] font-semibold text-[var(--foreground)]">
                +<BouncyNumber value={Math.round(totals.owed * 100)} format={(n) => Math.round(n / 100).toLocaleString()} className="text-[var(--foreground)]" />
                <span className="text-[28px] sm:text-[32px] md:text-[40px] text-[var(--muted)] ml-2 font-medium">MXN</span>
              </p>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[var(--border)]/60 text-[12.5px] font-semibold text-[var(--foreground)]">
                <Receipt size={12} weight="bold" className="text-[var(--primary)]" />
                {totals.count} active trips
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[var(--border)]/60 text-[12.5px] font-semibold text-[var(--foreground)]">
                <Users size={12} weight="bold" className="text-[var(--primary)]" />
                {Math.round(totals.owed * 1.4)} t('dashboard.stats.settled')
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
              $<BouncyNumber value={Math.round(totals.owes * 100)} format={(n) => Math.round(n / 100).toLocaleString()} />
            </p>
            <p className="text-[13.5px] text-[var(--muted)] leading-relaxed -mt-3">
              Across all active trips
            </p>
            <div className="mt-auto pt-4 flex items-center justify-between border-t border-[var(--border)]/60">
              <span className="text-[12.5px] font-semibold text-[var(--muted)]">{t('trip.balances.settleUp')}</span>
              <Link
                href="/balances"
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--foreground)] hover:text-[var(--primary)] transition-colors duration-300"
              >
                View all
                <CaretRight size={12} weight="bold" />
              </Link>
            </div>
          </Bezel>
        </Stagger>

        {/* Section title + search */}
        <Reveal className="mb-5">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <h2 className="font-display text-[28px] md:text-[36px] font-semibold tracking-[-0.03em] text-[var(--foreground)]">
              {status === 'archived' ? t('dashboard.filterArchived') : 'Active trips'}
            </h2>
            <span className="text-[12.5px] font-semibold text-[var(--muted)]">
              {visibleTrips.length} {visibleTrips.length === 1 ? 'trip' : 'trips'}
            </span>
          </div>
        </Reveal>

        {trips.length === 0 ? (
          <Reveal>
            <Bezel radius="xl" shellPadding={1.5} innerClassName="p-14 text-center">
              <div className="mx-auto w-16 h-16 rounded-full bg-[#1FC9A0]/10 flex items-center justify-center mb-5">
                <ArrowsLeftRight size={28} weight="light" className="text-[var(--primary)]" />
              </div>
              <h3 className="font-display text-[24px] font-semibold tracking-[-0.025em] text-[var(--foreground)]">
                No trips yet
              </h3>
              <p className="mt-2 text-[14.5px] text-[var(--muted)] max-w-[360px] mx-auto leading-relaxed">
                Create your first trip and start splitting expenses with your group.
              </p>
              <div className="mt-6 inline-flex">
                <MagneticButton
                  onClick={() => setCreateOpen(true)}
                  variant="primary"
                  size="md"
                  icon="arrow-up-right"
                >
                  Create first trip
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
                    aria-label="Search trips"
                  />
                  {query ? (
                    <button
                      onClick={() => setQuery('')}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--muted)] hover:bg-[var(--bg)] transition-colors duration-300"
                      aria-label="Clear"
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
                  No results for <span className="font-editorial">&ldquo;{query}&rdquo;</span>
                </p>
                <p className="mt-1.5 text-[13px] text-[var(--muted)]">
                  Try a different name or clear the search.
                </p>
                <button
                  onClick={() => {
                    setQuery('');
                    searchInputRef.current?.focus();
                  }}
                  className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--bg)] hover:bg-[var(--bg-elevated)] text-[var(--foreground)] text-[13px] font-semibold transition-colors duration-300"
                >
                  <X size={12} weight="bold" />
                  Clear search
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

      <CreateTripDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        newTrip={newTrip}
        setNewTrip={setNewTrip}
        onCreate={handleCreateTrip}
        creating={creating}
      />
    </div>
  );
}

function TripCard({ trip, index }: { trip: TripWithMembers; index: number }) {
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
              {trip.currency} · {trip.member_count || 0} members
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
            aria-label="More"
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
            <span className="text-[12px] font-semibold">Open</span>
            <ArrowUpRight size={14} weight="bold" />
          </div>
        </div>

        <div className="mt-auto pt-6 flex items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--muted)]">
              Spent so far
            </p>
            <p className="mt-1 font-display text-[28px] font-semibold tracking-[-0.025em] text-[var(--foreground)]">
              ${trip.expense_count ? trip.expense_count * 184 : 0}
            </p>
          </div>
          <div className="h-1.5 w-24 rounded-full bg-[var(--bg)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#1FC9A0]"
              style={{ width: `${Math.min(100, (trip.expense_count || 0) * 12)}%` }}
            />
          </div>
        </div>
      </Bezel>
    </Link>
  );
}

function CreateTripDialog({
  open,
  onOpenChange,
  newTrip,
  setNewTrip,
  onCreate,
  creating,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  newTrip: { name: string; emoji: string; currency: string };
  setNewTrip: (trip: { name: string; emoji: string; currency: string }) => void;
  onCreate: () => void;
  creating: boolean;
}) {
  const t = useT();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-[32px] p-0 overflow-hidden border-0 shadow-deep">
        <DialogHeader className="px-7 pt-7 pb-4">
          <DialogTitle className="font-display text-[24px] font-semibold tracking-[-0.025em] text-[var(--foreground)]">
            New trip
          </DialogTitle>
          <DialogDescription className="text-[13.5px] text-[var(--muted)]">
            Set it up in a few seconds.
          </DialogDescription>
        </DialogHeader>

        <div className="px-7 py-2">
          <div className="flex justify-center mb-5">
            <div
              className="w-[88px] h-[88px] rounded-[28px] bg-[#1FC9A0]/[0.08] border border-[#1FC9A0]/15 flex items-center justify-center text-[44px] drift"
            >
              {newTrip.emoji}
            </div>
          </div>

          <div className="flex gap-2 justify-center flex-wrap mb-6">
            {EMOJIS.map((e) => (
              <button
                key={e}
                onClick={() => setNewTrip({ ...newTrip, emoji: e })}
                className={`w-11 h-11 rounded-[14px] border transition-all duration-300 cursor-pointer text-[22px] flex items-center justify-center ${
                  e === newTrip.emoji
                    ? 'bg-[#1FC9A0] border-transparent text-white shadow-[0_4px_12px_rgba(31,201,160,0.35)]'
                    : 'bg-white border-[var(--border)] hover:border-[#D8D8D2]'
                }`}
                style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}
              >
                {e}
              </button>
            ))}
          </div>

          <div className="space-y-5">
            <div>
              <Label className="text-[11.5px] font-semibold tracking-[0.16em] uppercase text-[var(--muted)] mb-2 block">
                Trip name
              </Label>
              <Input
                value={newTrip.name}
                onChange={(e) => setNewTrip({ ...newTrip, name: e.target.value })}
                placeholder="Tulum Crew"
                className="bg-[var(--bg)] border-0 rounded-[14px] py-3.5 px-4 text-[15px] font-semibold text-[var(--foreground)] placeholder:text-[var(--muted-soft)] focus-visible:ring-2 focus-visible:ring-[#1FC9A0] focus-visible:ring-offset-0"
              />
            </div>

            <div>
              <Label className="text-[11.5px] font-semibold tracking-[0.16em] uppercase text-[var(--muted)] mb-2 block">
                Currency
              </Label>
              <div className="grid grid-cols-3 gap-2">
                {CURRENCIES.map((c) => (
                  <button
                    key={c.code}
                    onClick={() => setNewTrip({ ...newTrip, currency: c.code })}
                    className={`py-3 px-3 rounded-[14px] text-[13.5px] font-semibold transition-all duration-300 ${
                      c.code === newTrip.currency
                        ? 'bg-[var(--foreground)] text-white'
                        : 'bg-[var(--bg)] text-[var(--foreground-soft)] hover:bg-[#EAEAE3]'
                    }`}
                    style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}
                  >
                    {c.symbol} {c.code}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="px-7 py-5 mt-2 border-t border-[var(--border)]/60">
          <div className="w-full flex items-center justify-end gap-2">
            <button
              onClick={() => onOpenChange(false)}
              className="px-5 py-2.5 rounded-full text-[13.5px] font-semibold text-[var(--foreground-soft)] hover:bg-[var(--bg)] transition-colors duration-300"
            >
              Cancel
            </button>
            <MagneticButton
              onClick={onCreate}
              variant="primary"
              size="md"
              icon="arrow-up-right"
              disabled={creating}
            >
              {creating ? 'Creating…' : t('dashboard.createTrip')}
            </MagneticButton>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
