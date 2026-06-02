'use client';

import { useMemo } from 'react';
import type { Expense, TripMember, Profile, Transaction } from '@/types';
import { calculateNetBalances, calculateMinTransactions, type MemberBalance } from '@/lib/balance';

export function useBalance(
  expenses: Expense[],
  members: TripMember[],
  currentUserId: string
) {
  const memberBalances = useMemo(() => {
    if (!expenses.length || !members.length) return [];

    const memberIds = members.map(m => m.user_id);
    const profiles = new Map<string, Profile>();
    
    members.forEach(m => {
      if (m.profile) {
        profiles.set(m.user_id, m.profile);
      }
    });

    return calculateNetBalances(expenses, memberIds, profiles);
  }, [expenses, members]);

  const transactions = useMemo(() => {
    return calculateMinTransactions(memberBalances);
  }, [memberBalances]);

  const currentUserBalance = useMemo(() => {
    return memberBalances.find(b => b.user_id === currentUserId);
  }, [memberBalances, currentUserId]);

  const totalOwedToUser = useMemo(() => {
    return transactions
      .filter(t => t.to_user_id === currentUserId)
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions, currentUserId]);

  const totalUserOwes = useMemo(() => {
    return transactions
      .filter(t => t.from_user_id === currentUserId)
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions, currentUserId]);

  return {
    memberBalances,
    transactions,
    currentUserBalance,
    totalOwedToUser,
    totalUserOwes,
  };
}
