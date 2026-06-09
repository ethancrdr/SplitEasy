import { describe, it, expect } from 'vitest';
import {
  calculateSplits,
  calculateNetBalances,
  calculateMinTransactions,
  validateSplits,
  type Settlement,
} from './balance';
import type { Expense, ExpenseSplit, Profile } from '@/types';

// --- helpers -------------------------------------------------------------

function makeExpense(partial: Partial<Expense> & { amount: number; paid_by: string }): Expense {
  return {
    id: 'e1',
    trip_id: 't1',
    name: 'Test',
    category: 'food',
    date: '2026-01-01',
    receipt_url: null,
    notes: null,
    created_at: '2026-01-01',
    updated_at: '2026-01-01',
    last_edited_by: null,
    ...partial,
  } as Expense;
}

function splitsFor(amounts: Record<string, number>): ExpenseSplit[] {
  return Object.entries(amounts).map(([user_id, amount], i) => ({
    id: `s${i}`,
    expense_id: 'e1',
    user_id,
    amount,
    split_type: 'equal' as const,
  }));
}

const profiles = new Map<string, Profile>();

const sum = (m: Map<string, number>) => Array.from(m.values()).reduce((a, b) => a + b, 0);

// --- calculateSplits -----------------------------------------------------

describe('calculateSplits', () => {
  it('equal split divides evenly and sums to total', () => {
    const s = calculateSplits(10, ['a', 'b', 'c', 'd'], 'equal');
    expect(s.get('a')).toBe(2.5);
    expect(sum(s)).toBe(10);
  });

  it('equal split allocates the leftover cent (penny problem)', () => {
    const s = calculateSplits(100, ['a', 'b', 'c'], 'equal');
    // 100 / 3 = 33.333... -> one person absorbs the extra cent
    expect(sum(s)).toBeCloseTo(100, 10);
    const vals = Array.from(s.values()).sort();
    expect(vals).toEqual([33.33, 33.33, 33.34]);
  });

  it('percentage split respects weights and sums to total', () => {
    const s = calculateSplits(200, ['a', 'b', 'c'], 'percentage', {
      percentages: { a: 50, b: 30, c: 20 },
    });
    expect(s.get('a')).toBe(100);
    expect(s.get('b')).toBe(60);
    expect(s.get('c')).toBe(40);
    expect(sum(s)).toBe(200);
  });

  it('percentage split with awkward thirds still sums to total', () => {
    const s = calculateSplits(100, ['a', 'b', 'c'], 'percentage', {
      percentages: { a: 33.34, b: 33.33, c: 33.33 },
    });
    expect(sum(s)).toBeCloseTo(100, 10);
  });

  it('exact split returns the provided amounts verbatim', () => {
    const s = calculateSplits(100, ['a', 'b'], 'exact', {
      exactAmounts: { a: 70, b: 30 },
    });
    expect(s.get('a')).toBe(70);
    expect(s.get('b')).toBe(30);
  });

  it('shares split allocates proportionally and sums to total', () => {
    const s = calculateSplits(100, ['a', 'b', 'c'], 'shares', {
      shares: { a: 2, b: 1, c: 1 },
    });
    expect(s.get('a')).toBe(50);
    expect(s.get('b')).toBe(25);
    expect(s.get('c')).toBe(25);
    expect(sum(s)).toBe(100);
  });

  it('shares split with remainder still sums to total', () => {
    const s = calculateSplits(100, ['a', 'b', 'c'], 'shares', {
      shares: { a: 1, b: 1, c: 1 },
    });
    expect(sum(s)).toBeCloseTo(100, 10);
  });

  // --- edge cases (no NaN / Infinity) ---

  it('equal split with no members returns empty map (no division by zero)', () => {
    const s = calculateSplits(100, [], 'equal');
    expect(s.size).toBe(0);
  });

  it('shares split with all-zero shares returns zeros (no division by zero)', () => {
    const s = calculateSplits(100, ['a', 'b'], 'shares', { shares: { a: 0, b: 0 } });
    expect(s.get('a')).toBe(0);
    expect(s.get('b')).toBe(0);
    Array.from(s.values()).forEach((v) => expect(Number.isFinite(v)).toBe(true));
  });
});

// --- validateSplits ------------------------------------------------------

describe('validateSplits', () => {
  it('accepts splits that sum to total', () => {
    const s = calculateSplits(100, ['a', 'b', 'c'], 'equal');
    expect(validateSplits(s, 100)).toBe(true);
  });

  it('rejects splits that do not sum to total', () => {
    const s = new Map([
      ['a', 10],
      ['b', 10],
    ]);
    expect(validateSplits(s, 100)).toBe(false);
  });
});

// --- calculateNetBalances ------------------------------------------------

describe('calculateNetBalances', () => {
  it('uses persisted splits, not a forced equal division', () => {
    // A paid 100, but B owes 80 and A owes 20 (e.g. 80/20 split)
    const expenses = [
      makeExpense({ amount: 100, paid_by: 'a', splits: splitsFor({ a: 20, b: 80 }) }),
    ];
    const balances = calculateNetBalances(expenses, ['a', 'b'], profiles);
    const a = balances.find((b) => b.user_id === 'a')!;
    const b = balances.find((x) => x.user_id === 'b')!;
    expect(a.net).toBe(80); // paid 100, owes 20
    expect(b.net).toBe(-80); // owes 80
  });

  it('ignores members who are not participants in an expense', () => {
    // A paid 60 split equally between A and B only; C is in the trip but not this expense
    const expenses = [
      makeExpense({ amount: 60, paid_by: 'a', splits: splitsFor({ a: 30, b: 30 }) }),
    ];
    const balances = calculateNetBalances(expenses, ['a', 'b', 'c'], profiles);
    expect(balances.find((x) => x.user_id === 'a')!.net).toBe(30);
    expect(balances.find((x) => x.user_id === 'b')!.net).toBe(-30);
    expect(balances.find((x) => x.user_id === 'c')!.net).toBe(0);
  });

  it('falls back to equal division when an expense has no splits rows', () => {
    const expenses = [makeExpense({ amount: 100, paid_by: 'a', splits: [] })];
    const balances = calculateNetBalances(expenses, ['a', 'b'], profiles);
    expect(balances.find((x) => x.user_id === 'a')!.net).toBe(50);
    expect(balances.find((x) => x.user_id === 'b')!.net).toBe(-50);
  });

  it('returns zeros for empty inputs without crashing', () => {
    expect(calculateNetBalances([], [], profiles)).toEqual([]);
  });
});

// --- calculateMinTransactions --------------------------------------------

describe('calculateMinTransactions', () => {
  it('produces the minimal settlement between one debtor and one creditor', () => {
    const expenses = [
      makeExpense({ amount: 100, paid_by: 'a', splits: splitsFor({ a: 50, b: 50 }) }),
    ];
    const balances = calculateNetBalances(expenses, ['a', 'b'], profiles);
    const txns = calculateMinTransactions(balances);
    expect(txns).toHaveLength(1);
    expect(txns[0]).toMatchObject({ from_user_id: 'b', to_user_id: 'a', amount: 50 });
  });

  it('returns no transactions when everyone is settled', () => {
    const balances = calculateNetBalances([], ['a', 'b'], profiles);
    expect(calculateMinTransactions(balances)).toHaveLength(0);
  });
});

describe('calculateNetBalances with settlements', () => {
  const profiles = new Map<string, Profile>();

  it('adjusts payer net up and receiver net down', () => {
    const expenses: Expense[] = [
      makeExpense({ amount: 100, paid_by: 'a', splits: splitsFor({ a: 50, b: 50 }) }),
    ];
    const settlements: Settlement[] = [
      { from_user_id: 'b', to_user_id: 'a', amount: 50 },
    ];

    const before = calculateNetBalances(expenses, ['a', 'b'], profiles);
    expect(before.find(b => b.user_id === 'b')!.net).toBe(-50);
    expect(before.find(b => b.user_id === 'a')!.net).toBe(50);

    const after = calculateNetBalances(expenses, ['a', 'b'], profiles, settlements);
    expect(after.find(b => b.user_id === 'b')!.net).toBe(0);
    expect(after.find(b => b.user_id === 'a')!.net).toBe(0);
  });

  it('partial settlement reduces but does not zero out balances', () => {
    const expenses: Expense[] = [
      makeExpense({ amount: 100, paid_by: 'a', splits: splitsFor({ a: 50, b: 50 }) }),
    ];
    const settlements: Settlement[] = [
      { from_user_id: 'b', to_user_id: 'a', amount: 20 },
    ];

    const result = calculateNetBalances(expenses, ['a', 'b'], profiles, settlements);
    expect(result.find(b => b.user_id === 'b')!.net).toBe(-30);
    expect(result.find(b => b.user_id === 'a')!.net).toBe(30);
  });

  it('multiple settlements accumulate correctly', () => {
    const expenses: Expense[] = [
      makeExpense({ amount: 100, paid_by: 'a', splits: splitsFor({ b: 100 }) }),
    ];
    const settlements: Settlement[] = [
      { from_user_id: 'b', to_user_id: 'a', amount: 40 },
    ];

    const afterFirst = calculateNetBalances(expenses, ['a', 'b'], profiles, settlements);
    expect(afterFirst.find(b => b.user_id === 'b')!.net).toBe(-60);

    const afterTwo: Settlement[] = [
      { from_user_id: 'b', to_user_id: 'a', amount: 40 },
      { from_user_id: 'b', to_user_id: 'a', amount: 60 },
    ];
    const final = calculateNetBalances(expenses, ['a', 'b'], profiles, afterTwo);
    expect(final.find(b => b.user_id === 'b')!.net).toBe(0);
    expect(final.find(b => b.user_id === 'a')!.net).toBe(0);
  });

  it('settlements for non-members do not affect balances', () => {
    const expenses: Expense[] = [
      makeExpense({ amount: 100, paid_by: 'a', splits: splitsFor({ a: 50, b: 50 }) }),
    ];
    const settlements: Settlement[] = [
      { from_user_id: 'x', to_user_id: 'a', amount: 99 },
    ];

    const result = calculateNetBalances(expenses, ['a', 'b'], profiles, settlements);
    expect(result.find(b => b.user_id === 'b')!.net).toBe(-50);
  });
});
