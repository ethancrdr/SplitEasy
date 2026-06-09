'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import {
  Card,
  Avatar,
  BalanceTag,
  MintButton,
  IconButton,
  EmptyState,
  getCategoryInfo,
  fmt,
  SegmentedControl,
} from '@/components/ui/wireframe';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { CATEGORIES, CATEGORY_LABELS, CURRENCIES } from '@/lib/constants';
import { AddExpenseDialog } from './AddExpenseDialog';
import { DeleteExpenseDialog } from './DeleteExpenseDialog';
import { Bezel, Reveal, Stagger, Eyebrow } from '@/components/ui/primitives';
import { MagneticButton } from '@/components/ui/magnetic-button';
import { BouncyNumber } from '@/components/ui/bouncy-number';
import { recordSettlement } from './settle/actions';
import {
  ArrowLeft,
  Plus,
  Receipt,
  ArrowsLeftRight,
  Sparkle,
  PencilSimple,
  Trash,
  Users,
  DotsThree,
  CaretRight,
} from '@phosphor-icons/react/dist/ssr';
import type { Trip, TripMember, Expense } from '@/types';
import type { User } from '@supabase/supabase-js';
import { useT } from '@/lib/i18n/I18nProvider';

const currencySymbols: Record<string, string> = {
  USD: '$', EUR: '€', GBP: '£', CRC: '₡', MXN: '$', COP: '$'
};

interface TripDetailClientProps {
  trip: Trip & { trip_members: TripMember[] };
  expenses: (Expense & { payer?: { full_name?: string }; splits?: { user_id: string; amount: number }[] })[];
  members: TripMember[];
  balances: { user_id: string; balance: number }[];
  totalSpent: number;
  balanceAmount: number;
  balanceKind: 'owed' | 'owe' | 'settled';
  currentUserId: string;
}

export function TripDetailClient({
  trip,
  expenses,
  members,
  balances,
  totalSpent,
  balanceAmount,
  balanceKind,
  currentUserId,
}: TripDetailClientProps) {
  const t = useT();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = React.useState<'exp' | 'bal'>('exp');
  const [addExpenseOpen, setAddExpenseOpen] = React.useState(searchParams.get('add-expense') === 'true');
  const [editingExpense, setEditingExpense] = React.useState<typeof expenses[0] | null>(null);
  const [deletingExpense, setDeletingExpense] = React.useState<typeof expenses[0] | null>(null);
  const [settleOpen, setSettleOpen] = React.useState(false);
  const [settleData, setSettleData] = React.useState<{ from: string; to: string; amount: number; fromName: string; toName: string } | null>(null);

  const symbol = currencySymbols[trip.currency] || '$';
  const isSolo = members.length < 2;

  const simplifiedSettlements = React.useMemo(() => {
    return simplifyDebts(balances, members);
  }, [balances, members]);

  const handleSettle = (from: string, to: string, amount: number, fromName: string, toName: string) => {
    setSettleData({ from, to, amount, fromName, toName });
    setSettleOpen(true);
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--bg)]">
      <div className="max-w-[1320px] mx-auto px-6 md:px-10 py-8 md:py-12 pb-24 max-md:px-4">
        {/* Header */}
        <Reveal>
          <div className="flex items-center gap-3 md:gap-5 flex-wrap mb-10 md:mb-14">
            <Link
              href="/dashboard"
              className="w-11 h-11 rounded-full bg-white border border-[var(--border)]/60 flex items-center justify-center hover:bg-[var(--bg-elevated)] transition-colors duration-300 max-md:hidden"
              aria-label={t('common.back')}
            >
              <ArrowLeft size={16} weight="regular" className="text-[var(--foreground)]" />
            </Link>
            <div
              className="w-14 h-14 md:w-16 md:h-16 rounded-[24px] bg-[var(--primary)]/[0.08] border border-[#1FC9A0]/15 flex items-center justify-center text-[28px] md:text-[32px] flex-shrink-0"
            >
              {trip.name[0]?.toUpperCase() || '?'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[var(--muted)]">
                {trip.currency} · {members.length} {members.length === 1 ? t('trip.members.person') : t('trip.members.people')}
              </p>
              <h1 className="mt-1.5 font-display text-[32px] md:text-[44px] leading-[1.05] tracking-[-0.035em] font-semibold text-[var(--foreground)] text-balance">
                {trip.name}
              </h1>
            </div>
            <div className="flex gap-2.5">
              <Link
                href={`/trips/${trip.id}/settings`}
                className="w-11 h-11 md:w-12 md:h-12 rounded-full bg-white border border-[var(--border)]/60 flex items-center justify-center hover:bg-[var(--bg-elevated)] transition-colors duration-300"
                aria-label={t('nav.settings')}
              >
                <DotsThree size={18} weight="bold" className="text-[var(--foreground)]" />
              </Link>
              <MagneticButton
                onClick={() => setAddExpenseOpen(true)}
                variant="primary"
                size="md"
                icon="arrow-up-right"
              >
                {t('trip.expense.add')}
              </MagneticButton>
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 md:gap-6">
          <div className="xl:col-span-8 min-w-0">
            {/* Tab pills — floating dark/light */}
            <Reveal delay={80}>
              <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-[var(--border)]/60 shadow-float mb-6">
                {[
                  { id: 'exp', label: t('trip.tabs.expenses'), icon: Receipt },
                  { id: 'bal', label: t('trip.tabs.balances'), icon: ArrowsLeftRight },
                ].map((tab) => {
                  const isActive = activeTab === tab.id;
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as 'exp' | 'bal')}
                      className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-semibold transition-all duration-500 ${
                        isActive ? 'text-white' : 'text-[var(--muted)] hover:text-[var(--foreground)]'
                      }`}
                      style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}
                    >
                      {isActive && (
                        <span
                          className="absolute inset-0 rounded-full bg-[var(--foreground)] shadow-[0_2px_6px_rgba(10,10,10,0.20)]"
                          style={{
                            transition: 'all 500ms cubic-bezier(0.32,0.72,0,1)',
                            zIndex: 0,
                          }}
                        />
                      )}
                      <Icon size={14} weight={isActive ? 'fill' : 'regular'} className="relative z-10" />
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </Reveal>

            <div className="mt-2">
              {activeTab === 'exp' && (
                <>
                  {isSolo && expenses.length > 0 && (
                    <div className="flex items-center justify-between px-4 py-2.5 rounded-[14px] mb-4 bg-[var(--primary)]/10 text-[var(--primary-dk)]">
                      <span className="text-[13px] font-semibold">
                        {t('trip.solo.spentBanner', { amount: `${symbol}${totalSpent.toLocaleString()}` })}
                      </span>
                      <Link
                        href={`/trips/${trip.id}/settings`}
                        className="text-[12px] font-bold hover:underline underline-offset-2"
                      >
                        {t('trip.solo.inviteLinkLabel')}
                      </Link>
                    </div>
                  )}
                  {!isSolo && balanceKind !== 'settled' && expenses.length > 0 && (
                    <div className={`flex items-center justify-between px-4 py-2.5 rounded-[14px] mb-4 ${
                      balanceKind === 'owe'
                        ? 'bg-[var(--destructive)]/10 text-[var(--destructive)]'
                        : 'bg-[var(--primary)]/10 text-[var(--primary-dk)]'
                    }`}>
                      <span className="text-[13px] font-semibold">
                        {t(
                          balanceKind === 'owe' ? 'trip.balances.youOweAmount' : 'trip.balances.youAreOwedAmount',
                          { amount: `${symbol}${Math.abs(balanceAmount).toLocaleString()}` }
                        )}
                      </span>
                      <Link
                        href={`/trips/${trip.id}/settle`}
                        className="text-[12px] font-bold hover:underline underline-offset-2"
                      >
                        {t('trip.balances.settleUp')} →
                      </Link>
                    </div>
                  )}
                  {expenses.length > 0 ? (
                    <Bezel radius="lg" shellPadding={1.5} innerClassName="p-2 md:p-3 overflow-hidden">
                      {expenses.map((expense, i) => (
                        <div key={expense.id} className={i < expenses.length - 1 ? 'border-b border-[var(--border)]/60' : ''}>
                          <ExpenseRow expense={expense} symbol={symbol} members={members} currentUserId={currentUserId} onEdit={setEditingExpense} onDelete={setDeletingExpense} />
                        </div>
                      ))}
                    </Bezel>
                  ) : (
                    <EmptyTrip onAddExpense={() => setAddExpenseOpen(true)} tripId={trip.id} />
                  )}
                </>
              )}

              {activeTab === 'bal' && (
                isSolo ? (
                  <Bezel radius="lg" shellPadding={1.5} innerClassName="p-14 text-center">
                    <div className="mx-auto w-20 h-20 rounded-[28px] bg-[var(--primary)] flex items-center justify-center text-[40px] shadow-[0_8px_24px_rgba(31,201,160,0.4)] mb-6">
                      <Users size={36} weight="fill" className="text-white" />
                    </div>
                    <h3 className="font-display text-[24px] font-semibold tracking-[-0.025em] text-[var(--foreground)]">{t('trip.solo.title')}</h3>
                    <p className="text-[14.5px] text-[var(--muted)] mt-2 max-w-[320px] mx-auto leading-relaxed font-medium">
                      {t('trip.solo.body', { amount: `${symbol}${totalSpent.toLocaleString()}`, name: trip.name })}
                    </p>
                    <Link
                      href={`/trips/${trip.id}/settings`}
                      className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[var(--primary)] text-white text-[13.5px] font-semibold shadow-[0_6px_16px_rgba(31,201,160,0.35)] hover:-translate-y-0.5 transition-all duration-300"
                    >
                      <Users size={14} weight="bold" />
                      {t('trip.solo.inviteCta')}
                    </Link>
                  </Bezel>
                ) : balanceKind === 'settled' ? (
                  <Bezel radius="lg" shellPadding={1.5} innerClassName="p-14 text-center">
                    <div className="mx-auto w-20 h-20 rounded-[28px] bg-[var(--primary)] flex items-center justify-center text-[40px] shadow-[0_8px_24px_rgba(31,201,160,0.4)] mb-6">
                      <Sparkle size={36} weight="fill" className="text-white" />
                    </div>
                    <h3 className="font-display text-[24px] font-semibold tracking-[-0.025em] text-[var(--foreground)]">{t('trip.balances.settledUp')}</h3>
                    <p className="text-[14.5px] text-[var(--muted)] mt-2 max-w-[320px] mx-auto leading-relaxed font-medium">
                      {t('trip.balances.settledBody', { name: trip.name })}
                    </p>
                  </Bezel>
                ) : (
                  <div>
                    <div className="flex items-center gap-2 mb-3 px-1">
                      <span className="text-[12px] font-semibold tracking-[0.16em] uppercase text-[var(--muted)]">{t('trip.balances.youAreOwed')}</span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--primary)]/10 text-[var(--primary-dk)] text-[12.5px] font-semibold">
                        <Sparkle size={10} weight="fill" />
                        {simplifiedSettlements.length} {simplifiedSettlements.length === 1 ? t('trip.balances.payment') : t('trip.balances.payments')}
                      </span>
                    </div>
                    <Bezel radius="lg" shellPadding={1.5} innerClassName="p-2 md:p-3 overflow-hidden">
                      {simplifiedSettlements.map((s) => (
                        <div key={`${s.from}-${s.to}`} className="flex items-center gap-3.5 p-3.5 border-b border-[var(--border)]/60 last:border-b-0">
                          <SettleAvatar name={s.fromName} size={40} />
                          <CaretRight size={14} weight="bold" className="text-[var(--muted-soft)]" />
                          <SettleAvatar name={s.toName} size={40} />
                          <div className="flex-1 min-w-0">
                            <p className="text-[14.5px] font-semibold text-[var(--foreground)]">
                              {t('trip.balances.pays', { from: s.fromName, to: s.toName })}
                            </p>
                            <p className="font-numeric text-[13px] font-semibold text-[var(--muted)] mt-0.5">
                              {fmt(s.amount, symbol)}
                            </p>
                          </div>
                          <button
                            onClick={() => handleSettle(s.from, s.to, s.amount, s.fromName, s.toName)}
                            className={`px-4 py-2 rounded-full font-semibold text-[12.5px] transition-all duration-300 ${
                              s.to === currentUserId
                                ? 'bg-[var(--primary)] text-white shadow-[0_4px_12px_rgba(31,201,160,0.35)] hover:shadow-[0_6px_16px_rgba(31,201,160,0.45)]'
                                : 'bg-[var(--bg)] text-[var(--foreground)] hover:bg-[#EAEAE3]'
                            }`}
                            style={{ transitionTimingFunction: 'cubic-bezier(0.32,0.72,0,1)' }}
                          >
                            {s.to === currentUserId ? t('trip.balances.collect') : t('trip.balances.settleUp')}
                          </button>
                        </div>
                      ))}
                    </Bezel>
                  </div>
                )
              )}
            </div>
          </div>

          <div className="xl:col-span-4 flex flex-col gap-5 md:gap-6">
            <Reveal delay={120}>
              <Bezel
                radius="lg"
                shellPadding={1.5}
                tone={balanceKind === 'owe' ? 'coral' : 'mint'}
                innerClassName="p-0 overflow-hidden"
              >
                <div
                  className={`p-7 relative overflow-hidden ${
                    balanceKind === 'owe'
                      ? 'bg-[var(--destructive)] text-white'
                      : balanceKind === 'settled'
                      ? 'bg-[var(--foreground)] text-[var(--bg)]'
                      : 'bg-[var(--primary)] text-white'
                  }`}
                >
                  <div className="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-white/15 blur-2xl" />
                  <p className="text-[11px] font-semibold tracking-[0.18em] uppercase opacity-80">
                    {t('trip.balances.netPosition')}
                  </p>
                  <p className="font-display text-[44px] md:text-[56px] leading-[0.95] tracking-[-0.04em] font-semibold mt-3">
                    {balanceKind === 'settled' ? '$0' : `${balanceAmount > 0 ? '+' : '−'}${symbol}${Math.abs(balanceAmount).toLocaleString()}`}
                  </p>
                  <p className="text-[12.5px] font-semibold opacity-80 mt-1.5">
                    {balanceKind === 'owe' ? t('trip.balances.youOwe') : balanceKind === 'settled' ? t('trip.balances.allSettled') : t('trip.balances.youAreOwed')}
                  </p>
                </div>
                <div className="p-6 md:p-7">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--muted)]">
                      {t('trip.balances.totalSpent')}
                    </span>
                    <Receipt size={12} weight="regular" className="text-[var(--muted-soft)]" />
                  </div>
                  <p className="font-display text-[32px] font-semibold tracking-[-0.025em] text-[var(--foreground)]">
                    {symbol}{totalSpent.toLocaleString()}
                  </p>
                  <div className="h-px bg-[#E8E8E3]/60 my-5" />
                  <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--muted)] mb-3">
                    {t('trip.members.title')}
                  </p>
                  <div className="flex flex-col gap-2.5">
                    {members.map((member) => (
                      <div key={member.id} className="flex items-center gap-3">
                        <Avatar name={member.profile?.full_name || '?'} size={32} />
                        <span className="flex-1 text-[14px] font-semibold text-[var(--foreground)] truncate">
                          {member.profile?.full_name || 'Unknown'}
                        </span>
                        {member.user_id === currentUserId && (
                          <span className="text-[10.5px] font-semibold tracking-wide uppercase text-[var(--primary-dk)] bg-[var(--primary)]/10 px-2 py-1 rounded-full">
                            {t('trip.members.you')}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                  <Link
                    href={`/trips/${trip.id}/settings`}
                    className="mt-5 inline-flex items-center justify-center gap-2 w-full px-4 py-3 rounded-full bg-[var(--bg)] text-[var(--foreground)] text-[13.5px] font-semibold hover:bg-[#EAEAE3] transition-colors duration-300"
                  >
                    <Users size={14} weight="regular" />
                    {t('trip.members.add')}
                  </Link>
                </div>
              </Bezel>
            </Reveal>
          </div>
        </div>
      </div>

      <AddExpenseDialog
        open={addExpenseOpen}
        onOpenChange={setAddExpenseOpen}
        trip={trip}
        members={members}
        onSuccess={() => {
          setAddExpenseOpen(false);
          router.refresh();
        }}
      />

      <AddExpenseDialog
        open={!!editingExpense}
        onOpenChange={(open) => !open && setEditingExpense(null)}
        trip={trip}
        members={members}
        expense={editingExpense}
        onSuccess={() => {
          setEditingExpense(null);
          router.refresh();
        }}
      />

      <DeleteExpenseDialog
        open={!!deletingExpense}
        onOpenChange={(open) => !open && setDeletingExpense(null)}
        expense={deletingExpense}
        tripId={trip.id}
      />

      {settleData && (
        <SettleDialog
          open={settleOpen}
          onOpenChange={setSettleOpen}
          tripId={trip.id}
          settleData={settleData}
          symbol={symbol}
          onSuccess={() => {
            setSettleOpen(false);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

function MemberAvatars({ members, size }: { members: TripMember[]; size: number }) {
  const visible = members.slice(0, size);
  return (
    <div className="flex items-center">
      {visible.map((member, i) => (
        <div
          key={member.id}
          className="w-6 h-6 rounded-full bg-[#EAEFED] border-2 border-white flex items-center justify-center text-[10px] font-semibold text-[#4B5B57]"
          style={{ marginLeft: i === 0 ? 0 : -8 }}
        >
          {member.profile?.full_name?.[0]?.toUpperCase() || '?'}
        </div>
      ))}
      {members.length > size && (
        <div
          className="w-6 h-6 rounded-full bg-[#EAEFED] border-2 border-white flex items-center justify-center text-[10px] font-semibold text-[#4B5B57]"
          style={{ marginLeft: -8 }}
        >
          +{members.length - size}
        </div>
      )}
    </div>
  );
}

type ExpenseRowProps = {
  expense: Expense & { payer?: { full_name?: string }; splits?: { user_id: string; amount: number }[]; paid_by?: string };
  symbol: string;
  members: TripMember[];
  currentUserId: string;
  onEdit: (expense: Expense & { payer?: { full_name?: string }; splits?: { user_id: string; amount: number }[]; paid_by?: string }) => void;
  onDelete: (expense: Expense & { payer?: { full_name?: string }; splits?: { user_id: string; amount: number }[]; paid_by?: string }) => void;
};

function ExpenseRow({
  expense,
  symbol,
  members,
  currentUserId,
  onEdit,
  onDelete,
}: ExpenseRowProps) {
  const t = useT();
  const c = getCategoryInfo(expense.category);
  // The current user's share of this expense, taken from the persisted splits
  // (falling back to an equal division only for legacy expenses without splits).
  const userShare =
    expense.splits?.find((s) => s.user_id === currentUserId)?.amount ??
    (expense.splits && expense.splits.length > 0
      ? 0
      : expense.amount / (members.length || 1));
  const yourAmount = (expense.paid_by === currentUserId ? expense.amount : 0) - userShare;

  return (
    <div className="group flex items-center gap-3.5 w-full px-4 py-3.5 rounded-[18px] hover:bg-[var(--bg-elevated)] transition-all duration-500">
      <div
        className="w-11 h-11 rounded-[14px] flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: c.tint }}
      >
        <div style={{ width: 20, height: 20, color: c.color }}>{c.icon}</div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[15px] font-semibold text-[var(--foreground)] truncate">{expense.name}</p>
        <p className="text-[12.5px] text-[var(--muted)] font-medium mt-0.5">
          {t('trip.expenseRow.paidByName', { name: expense.payer?.full_name || '?' })}
        </p>
      </div>
      <div className="text-right">
        <p className="font-numeric text-[16px] font-semibold text-[var(--foreground)]">
          {symbol}{expense.amount.toFixed(2)}
        </p>
        <p className={`text-[11.5px] font-semibold mt-0.5 ${yourAmount >= 0 ? 'text-[var(--primary-dk)]' : 'text-[var(--destructive)]'}`}>
          {yourAmount >= 0 ? t('trip.expenseRow.youGet') : t('trip.balances.youOwe')} {symbol}{Math.abs(yourAmount).toFixed(0)}
        </p>
      </div>
      {expense.receipt_url && (
        <a
          href={expense.receipt_url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          aria-label={t('trip.expenseRow.viewReceipt', { name: expense.name })}
          className="p-2 rounded-full text-[var(--muted)] hover:bg-[var(--bg)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
        >
          <Receipt size={15} weight="regular" aria-hidden="true" />
        </a>
      )}
      <div className="flex gap-1 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={() => onEdit(expense)}
          aria-label={`${t('common.edit')} ${expense.name}`}
          className="p-2 rounded-full hover:bg-[var(--bg)] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:opacity-100"
        >
          <PencilSimple size={14} weight="regular" className="text-[var(--muted)]" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(expense)}
          aria-label={`${t('common.delete')} ${expense.name}`}
          className="p-2 rounded-full hover:bg-[var(--bg)] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:opacity-100"
        >
          <Trash size={14} weight="regular" className="text-[var(--muted)]" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function EmptyTrip({ onAddExpense, tripId }: { onAddExpense: () => void; tripId: string }) {
  const t = useT();
  return (
    <Bezel radius="lg" shellPadding={1.5} innerClassName="p-14 text-center">
      <div className="mx-auto w-20 h-20 rounded-[28px] bg-[var(--primary)]/[0.08] border border-[#1FC9A0]/15 flex items-center justify-center relative">
        <Receipt size={32} weight="light" className="text-[var(--primary)]" />
        <div className="absolute right-[-6px] bottom-[-6px] w-9 h-9 rounded-full bg-[var(--primary)] flex items-center justify-center shadow-[0_4px_12px_rgba(31,201,160,0.4)]">
          <Plus size={14} weight="bold" className="text-white" />
        </div>
      </div>
      <h3 className="font-display text-[24px] font-semibold tracking-[-0.025em] text-[var(--foreground)] mt-5">{t('trip.empty.title')}</h3>
      <p className="text-[14.5px] text-[var(--muted)] font-medium mt-2 max-w-[320px] mx-auto leading-relaxed">
        {t('trip.empty.body')}
      </p>
      <div className="mt-6 inline-flex">
        <MagneticButton
          onClick={onAddExpense}
          variant="primary"
          size="md"
          icon="arrow-up-right"
        >
          {t('trip.empty.cta')}
        </MagneticButton>
      </div>
    </Bezel>
  );
}

function SettleAvatar({ name, size }: { name: string; size: number }) {
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const colors = ['#1FC9A0', '#FF8C7A', '#F5B73C', '#9B8CFF', '#56B6E6', '#F47FB0'];
  const colorIndex = name.charCodeAt(0) % colors.length;
  return (
    <div
      className="font-display flex items-center justify-center rounded-full flex-shrink-0"
      style={{
        width: size,
        height: size,
        background: colors[colorIndex],
        color: '#fff',
        fontWeight: 600,
        fontSize: size * 0.36,
      }}
    >
      {initials}
    </div>
  );
}

function simplifyDebts(
  balances: { user_id: string; balance: number }[],
  members: TripMember[]
): { from: string; to: string; amount: number; fromName: string; toName: string }[] {
  const settlements: { from: string; to: string; amount: number; fromName: string; toName: string }[] = [];
  const getName = (userId: string) => members.find(m => m.user_id === userId)?.profile?.full_name || 'Unknown';

  const debtors = balances.filter(b => b.balance < 0).map(b => ({ ...b, name: getName(b.user_id) }));
  const creditors = balances.filter(b => b.balance > 0).map(b => ({ ...b, name: getName(b.user_id) }));

  for (const debtor of debtors) {
    let remaining = Math.abs(debtor.balance);
    for (const creditor of creditors) {
      if (remaining <= 0) break;
      if (creditor.balance <= 0) continue;

      const amount = Math.min(remaining, creditor.balance);
      if (amount > 0) {
        settlements.push({
          from: debtor.user_id,
          to: creditor.user_id,
          amount,
          fromName: debtor.name,
          toName: creditor.name,
        });
        creditor.balance -= amount;
        remaining -= amount;
      }
    }
  }

  return settlements;
}

function SettleDialog({
  open,
  onOpenChange,
  tripId,
  settleData,
  symbol,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tripId: string;
  settleData: { from: string; to: string; amount: number; fromName: string; toName: string };
  symbol: string;
  onSuccess: () => void;
}) {
  const t = useT();
  const [method, setMethod] = React.useState<'cash' | 'transfer' | 'other'>('transfer');
  const [saving, setSaving] = React.useState(false);

  const handleSettle = async () => {
    setSaving(true);
    try {
      const result = await recordSettlement(
        tripId,
        settleData.from,
        settleData.to,
        settleData.amount
      );

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success(t('trip.settle.success'));
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      toast.error(t('trip.settle.error'));
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-[26px] p-0 overflow-hidden">
        <DialogHeader className="px-6 py-5 border-b border-[var(--border-soft)]">
          <DialogTitle className="font-display text-[20px] font-semibold text-[var(--foreground)]">{t('trip.settle.title')}</DialogTitle>
        </DialogHeader>

        <div className="px-6 py-5">
          <div className="flex items-center justify-center gap-4 mb-5">
            <div className="text-center">
              <SettleAvatar name={settleData.fromName} size={56} />
              <div className="text-[13px] font-bold text-[var(--foreground)] mt-2">{settleData.fromName}</div>
            </div>
            <div className="w-11 h-11 rounded-[44px] bg-[var(--primary)] flex items-center justify-center mb-6 shadow-[0_8px_18px_rgba(31,201,160,0.4)]">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </div>
            <div className="text-center">
              <SettleAvatar name={settleData.toName} size={56} />
              <div className="text-[13px] font-bold text-[var(--foreground)] mt-2">{settleData.toName}</div>
            </div>
          </div>

          <div className="text-center mb-5">
            <p className="text-[13px] font-bold text-[var(--muted)]">{t('trip.settle.amountLabel')}</p>
            <p className="font-numeric text-[46px] font-semibold text-[var(--foreground)] mt-1">
              <span className="text-[var(--muted)] font-medium">{symbol}</span>
              {settleData.amount.toLocaleString()}
            </p>
            <p className="text-[12.5px] font-bold text-[var(--primary-dk)]">{t('trip.settle.clearsDebt', { name: settleData.toName })}</p>
          </div>

          <div className="mb-4">
            <span className="text-[13px] font-bold text-[var(--foreground-soft)] mb-2 block" id="settle-method-label">{t('trip.settle.method')}</span>
            <div className="flex gap-2" role="group" aria-labelledby="settle-method-label">
              {([
                { id: 'cash', label: t('trip.settle.cash'), icon: '💵' },
                { id: 'transfer', label: t('trip.settle.transfer'), icon: '🏦' },
                { id: 'other', label: t('trip.settle.other'), icon: '📱' },
              ] as const).map((o) => {
                const isSelected = o.id === method;
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setMethod(o.id)}
                    aria-pressed={isSelected}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-[13px] font-bold text-[13.5px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
                      isSelected
                        ? 'bg-[var(--primary)] text-white border-2 border-[var(--primary)]'
                        : 'bg-[var(--bg)] text-[var(--foreground-soft)] border-2 border-transparent'
                    }`}
                  >
                    <span aria-hidden="true">{o.icon}</span>
                    {o.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <DialogFooter className="px-6 py-4 border-t border-[var(--border-soft)]">
          <button
            type="button"
            onClick={handleSettle}
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-[15px] bg-[var(--primary)] text-white font-bold text-[15px] shadow-[0_10px_24px_rgba(31,201,160,0.4)] hover:shadow-[0_14px_30px_rgba(31,201,160,0.48)] hover:-translate-y-0.5 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12.5l4.5 4.5L19 7" />
            </svg>
            {saving ? t('common.saving') : t('trip.settle.markPaid')}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}