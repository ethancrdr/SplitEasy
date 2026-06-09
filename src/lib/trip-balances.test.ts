import { describe, it, expect } from 'vitest';
import { computeTripFigures } from './trip-balances';
import type { Expense, ExpenseSplit, TripMember } from '@/types';

const member = (userId: string): TripMember =>
  ({ id: `m-${userId}`, trip_id: 't1', user_id: userId, role: 'member', joined_at: '' }) as TripMember;

const expense = (
  id: string,
  paidBy: string,
  amount: number,
  splits: { user_id: string; amount: number }[]
): Expense =>
  ({
    id,
    trip_id: 't1',
    paid_by: paidBy,
    name: id,
    amount,
    category: 'other',
    date: '',
    receipt_url: null,
    notes: null,
    created_at: '',
    updated_at: '',
    last_edited_by: null,
    splits: splits.map((s, i) => ({
      id: `s-${id}-${i}`,
      expense_id: id,
      user_id: s.user_id,
      amount: s.amount,
      split_type: 'equal',
    })) as ExpenseSplit[],
  }) as Expense;

describe('computeTripFigures', () => {
  const members = [member('a'), member('b')];

  it('computes totals, user share and balance from splits', () => {
    const expenses = [
      expense('e1', 'a', 100, [
        { user_id: 'a', amount: 50 },
        { user_id: 'b', amount: 50 },
      ]),
    ];

    const a = computeTripFigures(expenses, members, [], 'a');
    expect(a.totalSpent).toBe(100);
    expect(a.userSpent).toBe(50);
    expect(a.userBalance).toBe(50);
    expect(a.kind).toBe('owed');

    const b = computeTripFigures(expenses, members, [], 'b');
    expect(b.userSpent).toBe(50);
    expect(b.userBalance).toBe(-50);
    expect(b.kind).toBe('owe');
  });

  it('applies settlements toward zero', () => {
    const expenses = [
      expense('e1', 'a', 100, [
        { user_id: 'a', amount: 50 },
        { user_id: 'b', amount: 50 },
      ]),
    ];
    const settlements = [{ from_user_id: 'b', to_user_id: 'a', amount: 50 }];

    const a = computeTripFigures(expenses, members, settlements, 'a');
    expect(a.userBalance).toBe(0);
    expect(a.kind).toBe('settled');
  });

  it('reports settled with zero balance for a solo group', () => {
    const solo = [member('a')];
    const expenses = [expense('e1', 'a', 80, [{ user_id: 'a', amount: 80 }])];

    const figures = computeTripFigures(expenses, solo, [], 'a');
    expect(figures.totalSpent).toBe(80);
    expect(figures.userSpent).toBe(80);
    expect(figures.userBalance).toBe(0);
    expect(figures.kind).toBe('settled');
  });

  it('falls back to an equal split for legacy expenses without splits', () => {
    const expenses = [expense('e1', 'a', 90, [])];

    const b = computeTripFigures(expenses, members, [], 'b');
    expect(b.userSpent).toBe(45);
    expect(b.userBalance).toBe(-45);
  });

  it('handles empty expenses', () => {
    const figures = computeTripFigures([], members, [], 'a');
    expect(figures).toEqual({ totalSpent: 0, userSpent: 0, userBalance: 0, kind: 'settled' });
  });
});
