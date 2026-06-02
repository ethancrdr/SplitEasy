'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Expense, CreateExpenseInput } from '@/types';
import type { Category } from '@/lib/constants';
import { toast } from 'sonner';

export function useExpenses(tripId: string) {
  const supabase = createClient();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchExpenses = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('expenses')
        .select(`
          *,
          payer:profiles!paid_by(*),
          splits:expense_splits(*)
        `)
        .eq('trip_id', tripId)
        .order('date', { ascending: false });

      if (error) throw error;
      setExpenses(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch expenses');
    } finally {
      setLoading(false);
    }
  }, [supabase, tripId]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const addExpense = async (expense: CreateExpenseInput) => {
    try {
      const { data: expenseData, error: expenseError } = await supabase
        .from('expenses')
        .insert({
          trip_id: expense.trip_id,
          paid_by: expense.paid_by,
          name: expense.name,
          amount: expense.amount,
          category: expense.category,
          date: expense.date,
          receipt_url: expense.receipt_url,
          notes: expense.notes,
          last_edited_by: expense.paid_by,
        })
        .select()
        .single();

      if (expenseError) throw expenseError;

      if (expense.splits && expense.splits.length > 0) {
        const splitsToInsert = expense.splits.map(s => ({
          expense_id: expenseData.id,
          user_id: s.user_id,
          amount: s.amount,
          split_type: s.split_type,
        }));

        const { error: splitsError } = await supabase
          .from('expense_splits')
          .insert(splitsToInsert);

        if (splitsError) throw splitsError;
      }

      toast.success('Expense added');
      await fetchExpenses();
      return expenseData;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to add expense');
      throw err;
    }
  };

  const updateExpense = async (
    expenseId: string,
    updates: Partial<Expense>,
    userId: string
  ) => {
    try {
      const { error } = await supabase
        .from('expenses')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
          last_edited_by: userId,
        })
        .eq('id', expenseId);

      if (error) throw error;
      toast.success('Expense updated');
      await fetchExpenses();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update expense');
      throw err;
    }
  };

  const deleteExpense = async (expenseId: string) => {
    try {
      const { error } = await supabase
        .from('expenses')
        .delete()
        .eq('id', expenseId);

      if (error) throw error;
      toast.success('Expense deleted');
      await fetchExpenses();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete expense');
      throw err;
    }
  };

  return {
    expenses,
    loading,
    error,
    addExpense,
    updateExpense,
    deleteExpense,
    refetch: fetchExpenses,
  };
}

export function useFilteredExpenses(
  tripId: string,
  filters: {
    category?: Category;
    startDate?: string;
    endDate?: string;
    search?: string;
    memberId?: string;
  }
) {
  const { expenses, loading, error, refetch } = useExpenses(tripId);

  const filteredExpenses = expenses.filter(expense => {
    if (filters.category && expense.category !== filters.category) return false;
    if (filters.startDate && expense.date < filters.startDate) return false;
    if (filters.endDate && expense.date > filters.endDate) return false;
    if (filters.memberId && expense.paid_by !== filters.memberId) return false;
    if (filters.search) {
      const search = filters.search.toLowerCase();
      if (
        !expense.name.toLowerCase().includes(search) &&
        !expense.notes?.toLowerCase().includes(search)
      ) {
        return false;
      }
    }
    return true;
  });

  return { expenses: filteredExpenses, loading, error, refetch };
}
