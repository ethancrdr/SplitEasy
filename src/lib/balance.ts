import type { Expense, ExpenseSplit, Transaction, Profile, Balance } from '@/types';

export interface MemberBalance {
  user_id: string;
  profile?: Profile;
  net: number;
  owed: number;
  owes: number;
}

/**
 * Calculate net balance for each member in a trip
 * Positive = owed money (creditor), Negative = owes money (debtor)
 */
export function calculateNetBalances(
  expenses: Expense[],
  memberIds: string[],
  profiles: Map<string, Profile>
): MemberBalance[] {
  const balances: Record<string, number> = {};
  
  // Initialize all members with 0 balance
  memberIds.forEach(id => {
    balances[id] = 0;
  });

  // Process each expense
  expenses.forEach(expense => {
    // Add full amount to payer's balance (they are owed this much)
    if (balances[expense.paid_by] !== undefined) {
      balances[expense.paid_by] += expense.amount;
    }

    // Distribute cost equally among all members
    // In a real implementation, you'd use the actual expense_splits table
    const splitAmount = expense.amount / memberIds.length;
    memberIds.forEach(memberId => {
      if (balances[memberId] !== undefined) {
        balances[memberId] -= splitAmount;
      }
    });
  });

  // Convert to MemberBalance array
  return memberIds.map(userId => {
    const net = Math.round(balances[userId] * 100) / 100;
    return {
      user_id: userId,
      profile: profiles.get(userId),
      net,
      owed: Math.max(0, net),
      owes: Math.max(0, -net),
    };
  });
}

/**
 * Calculate minimum transactions needed to settle all debts
 * Uses a greedy algorithm to match largest creditor with largest debtor
 */
export function calculateMinTransactions(
  balances: MemberBalance[]
): Transaction[] {
  // Separate creditors (positive balance) and debtors (negative balance)
  const creditors: { user_id: string; amount: number; profile?: Profile }[] = [];
  const debtors: { user_id: string; amount: number; profile?: Profile }[] = [];

  balances.forEach(b => {
    if (b.net > 0.01) {
      creditors.push({ user_id: b.user_id, amount: b.net, profile: b.profile });
    } else if (b.net < -0.01) {
      debtors.push({ user_id: b.user_id, amount: -b.net, profile: b.profile });
    }
  });

  // Sort by amount descending (largest first)
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const transactions: Transaction[] = [];

  // Greedy matching
  while (creditors.length > 0 && debtors.length > 0) {
    const creditor = creditors[0];
    const debtor = debtors[0];

    // Amount to transfer is the smaller of the two
    const amount = Math.min(creditor.amount, debtor.amount);

    if (amount > 0.01) {
      transactions.push({
        from_user_id: debtor.user_id,
        to_user_id: creditor.user_id,
        amount: Math.round(amount * 100) / 100,
        from_profile: debtor.profile,
        to_profile: creditor.profile,
      });
    }

    // Update remaining amounts
    creditor.amount -= amount;
    debtor.amount -= amount;

    // Remove fully settled parties
    if (creditor.amount < 0.01) creditors.shift();
    if (debtor.amount < 0.01) debtors.shift();
  }

  return transactions;
}

/**
 * Calculate expense splits based on split mode
 */
export function calculateSplits(
  totalAmount: number,
  memberIds: string[],
  splitMode: 'equal' | 'percentage' | 'exact' | 'shares',
  customValues?: {
    percentages?: Record<string, number>;
    exactAmounts?: Record<string, number>;
    shares?: Record<string, number>;
  }
): Map<string, number> {
  const splits = new Map<string, number>();

  switch (splitMode) {
    case 'equal': {
      const perPerson = totalAmount / memberIds.length;
      memberIds.forEach(id => {
        splits.set(id, Math.round(perPerson * 100) / 100);
      });
      break;
    }

    case 'percentage': {
      if (!customValues?.percentages) {
        throw new Error('Percentages required for percentage split mode');
      }
      memberIds.forEach(id => {
        const pct = customValues.percentages?.[id] || 0;
        splits.set(id, Math.round((totalAmount * pct / 100) * 100) / 100);
      });
      break;
    }

    case 'exact': {
      if (!customValues?.exactAmounts) {
        throw new Error('Exact amounts required for exact split mode');
      }
      memberIds.forEach(id => {
        splits.set(id, customValues.exactAmounts?.[id] || 0);
      });
      break;
    }

    case 'shares': {
      if (!customValues?.shares) {
        throw new Error('Shares required for shares split mode');
      }
      const totalShares = memberIds.reduce(
        (sum, id) => sum + (customValues.shares?.[id] || 0),
        0
      );
      memberIds.forEach(id => {
        const share = customValues.shares?.[id] || 0;
        splits.set(id, Math.round((totalAmount * share / totalShares) * 100) / 100);
      });
      break;
    }
  }

  return splits;
}

/**
 * Validate that splits sum to total amount (within tolerance)
 */
export function validateSplits(
  splits: Map<string, number>,
  totalAmount: number,
  tolerance: number = 0.01
): boolean {
  const sum = Array.from(splits.values()).reduce((a, b) => a + b, 0);
  return Math.abs(sum - totalAmount) <= tolerance;
}
