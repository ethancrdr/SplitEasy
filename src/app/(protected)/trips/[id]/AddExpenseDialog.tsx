'use client';

import * as React from 'react';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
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
import { Avatar } from '@/components/ui/wireframe';
import { getCategoryInfo } from '@/components/ui/wireframe';
import type { Trip, TripMember, Expense } from '@/types';
import { useT } from '@/lib/i18n/I18nProvider';

const currencySymbols: Record<string, string> = {
  USD: '$', EUR: '€', GBP: '£', CRC: '₡', MXN: '$', COP: '$'
};

interface AddExpenseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trip: Trip & { trip_members: TripMember[] };
  members: TripMember[];
  expense?: Expense | null;
  onSuccess: () => void;
}

export function AddExpenseDialog({
  open,
  onOpenChange,
  trip,
  members,
  expense,
  onSuccess,
}: AddExpenseDialogProps) {
  const t = useT();
  const isEdit = !!expense;

  const [amount, setAmount] = React.useState(expense?.amount.toString() || '');
  const [description, setDescription] = React.useState(expense?.name || '');
  const [category, setCategory] = React.useState<string>(expense?.category ?? 'food');
  const [payerId, setPayerId] = React.useState(expense?.paid_by || members[0]?.user_id || '');
  const [activeParticipants, setActiveParticipants] = React.useState<Set<string>>(new Set(members.map(m => m.user_id)));
  const [splitMode, setSplitMode] = React.useState<'equal' | 'percentage' | 'exact' | 'shares'>('equal');
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (expense) {
      setAmount(expense.amount.toString());
      setDescription(expense.name);
      setCategory(expense.category);
      setPayerId(expense.paid_by);
    } else {
      setAmount('');
      setDescription('');
      setCategory('food');
      setPayerId(members[0]?.user_id || '');
      setActiveParticipants(new Set(members.map(m => m.user_id)));
    }
  }, [expense, members]);

  const symbol = currencySymbols[trip.currency] || '$';
  const amountNum = parseFloat(amount) || 0;
  const participantCount = activeParticipants.size;
  const perPerson = participantCount > 0 ? amountNum / participantCount : 0;

  const toggleParticipant = (userId: string) => {
    const newSet = new Set(activeParticipants);
    if (newSet.has(userId)) {
      newSet.delete(userId);
    } else {
      newSet.add(userId);
    }
    setActiveParticipants(newSet);
  };

  const handleSubmit = async () => {
    if (!amountNum || !description.trim()) {
      toast.error('Completa todos los campos');
      return;
    }
    if (!payerId) {
      toast.error('Selecciona quién pagó');
      return;
    }
    if (activeParticipants.size === 0) {
      toast.error('Selecciona al menos un participante');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();

      if (isEdit && expense) {
        const { error: expenseError } = await supabase
          .from('expenses')
          .update({
            name: description,
            amount: amountNum,
            category,
            paid_by: payerId,
          })
          .eq('id', expense.id);

        if (expenseError) throw expenseError;

        await supabase.from('expense_splits').delete().eq('expense_id', expense.id);

        const splits = Array.from(activeParticipants).map(userId => ({
          expense_id: expense.id,
          user_id: userId,
          amount: perPerson,
          split_type: splitMode,
        }));

        await supabase.from('expense_splits').insert(splits);

        toast.success('Gasto actualizado');
      } else {
        const { data: newExpense, error: expenseError } = await supabase
          .from('expenses')
          .insert({
            trip_id: trip.id,
            paid_by: payerId,
            name: description,
            amount: amountNum,
            category,
            date: new Date().toISOString(),
          })
          .select()
          .single();

        if (expenseError) throw expenseError;

        const splits = Array.from(activeParticipants).map(userId => ({
          expense_id: newExpense.id,
          user_id: userId,
          amount: perPerson,
          split_type: splitMode,
        }));

        await supabase.from('expense_splits').insert(splits);

        toast.success('Gasto agregado');
      }

      onOpenChange(false);
      onSuccess();
    } catch (error) {
      toast.error('Error al guardar gasto');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg rounded-[26px] p-0 overflow-hidden max-h-[90vh] flex flex-col">
        <DialogHeader className="px-6 py-5 border-b border-[var(--border-soft)]">
          <DialogTitle className="font-display text-[20px] font-semibold text-[var(--foreground)]">
            {isEdit ? 'Editar gasto' : 'Nuevo gasto'}
          </DialogTitle>
          <DialogDescription className="text-[var(--muted)] text-sm">
            {isEdit ? 'Actualiza los detalles del gasto' : 'Agrega un gasto al viaje'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="text-center mb-5">
            <div className="inline-flex items-center gap-2 bg-[var(--bg)] px-3 py-2 rounded-[11px] mb-4 cursor-pointer">
              <span className="text-sm font-bold text-[var(--foreground)]">🇲🇽 {trip.currency}</span>
              <svg className="w-4 h-4 text-[var(--muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
            <div className="font-numeric text-[52px] font-semibold text-[var(--foreground)] tracking-[-1px]">
              <span className="text-[var(--muted)] font-medium">{symbol}</span>
              {amount || '0'}
            </div>
          </div>

          <div className="mb-5">
            <Label className="text-[13px] font-bold text-[var(--foreground-soft)] mb-2 block">Concepto</Label>
            <div className="flex items-center gap-3 bg-[var(--bg)] rounded-[15px] p-3">
              <div className="w-9 h-9 rounded-[12px] bg-[#FFE9E5] flex items-center justify-center flex-shrink-0">
                <div className="w-5 h-5 text-[var(--destructive)]">{getCategoryInfo(category).icon}</div>
              </div>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descripción del gasto"
                className="flex-1 bg-transparent border-none outline-none text-[16px] font-bold text-[var(--foreground)]"
              />
            </div>
          </div>

          <div className="mb-5">
            <Label className="text-[13px] font-bold text-[var(--foreground-soft)] mb-2 block">Categoría</Label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-12 rounded-[14px] border border-[var(--border-soft)] px-4 bg-[var(--bg)] text-[var(--foreground)] font-bold"
            >
              <option value="food">Comida</option>
              <option value="transport">Transporte</option>
              <option value="lodging">Alojamiento</option>
              <option value="activities">Actividades</option>
              <option value="shopping">Compras</option>
              <option value="other">Otro</option>
            </select>
          </div>

          <div className="mb-5">
            <Label className="text-[13px] font-bold text-[var(--foreground-soft)] mb-2 block">¿Quién pagó?</Label>
            <div className="flex gap-3 flex-wrap">
              {members.map((m) => {
                const isSelected = m.user_id === payerId;
                return (
                  <button
                    key={m.user_id}
                    onClick={() => setPayerId(m.user_id)}
                    className="flex flex-col items-center gap-1.5 p-1 rounded-full cursor-pointer"
                  >
                    <div className={`p-[3px] rounded-full ${isSelected ? 'bg-[var(--primary)]' : 'bg-transparent'}`}>
                      <div className="p-[2px] rounded-full bg-white">
                        <Avatar name={m.profile?.full_name || '?'} size={46} />
                      </div>
                    </div>
                    <span className={`text-[12px] font-semibold ${isSelected ? 'text-[var(--foreground)]' : 'text-[var(--muted)]'}`}>
                      {m.profile?.full_name?.split(' ')[0] || '?'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mb-5">
            <Label className="text-[13px] font-bold text-[var(--foreground-soft)] mb-2 block">¿Cómo se divide?</Label>
            <div className="inline-flex bg-[#EAEFED] rounded-[14px] p-[4px] gap-[4px]">
              {(['equal', 'percentage', 'exact', 'shares'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setSplitMode(mode)}
                  className={`px-4 py-2 rounded-[11px] text-sm font-bold transition-all ${
                    splitMode === mode
                      ? 'bg-white shadow-[0_2px_6px_rgba(30,43,40,0.10)] text-[var(--foreground)]'
                      : 'text-[var(--muted)]'
                  }`}
                >
                  {mode === 'equal' && 'Igual'}
                  {mode === 'percentage' && '%'}
                  {mode === 'exact' && 'Montos'}
                  {mode === 'shares' && 'Partes'}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[var(--bg)] rounded-[16px] p-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-soft)]">
              <span className="text-[13px] font-bold text-[var(--foreground-soft)]">Entre {participantCount} {participantCount === 1 ? 'persona' : 'personas'}</span>
              {splitMode === 'equal' && participantCount > 0 && (
                <span className="text-[13px] font-bold text-[var(--primary)]">{symbol}{perPerson.toFixed(0)} c/u</span>
              )}
            </div>
            {members.map((m) => {
              const isActive = activeParticipants.has(m.user_id);
              return (
                <div key={m.user_id} className="flex items-center gap-3 py-3 border-b border-[var(--border-soft)] last:border-b-0">
                  <button
                    onClick={() => toggleParticipant(m.user_id)}
                    className="w-6 h-6 rounded-[8px] flex items-center justify-center cursor-pointer"
                  >
                    <div className={`w-6 h-6 rounded-[8px] border-2 flex items-center justify-center ${
                      isActive ? 'bg-[var(--primary)] border-transparent' : 'border-[var(--border-soft)] bg-white'
                    }`}>
                      {isActive && (
                        <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 12.5l4.5 4.5L19 7" />
                        </svg>
                      )}
                    </div>
                  </button>
                  <Avatar name={m.profile?.full_name || '?'} size={34} />
                  <span className={`flex-1 text-[15px] font-bold ${isActive ? 'text-[var(--foreground)]' : 'text-[var(--muted)]'}`}>
                    {m.profile?.full_name || 'Unknown'}
                  </span>
                  <span className={`font-numeric text-[15px] font-semibold ${isActive ? 'text-[var(--foreground)]' : 'text-[var(--muted)]'}`}>
                    {isActive ? (splitMode === 'percentage' ? `${Math.round(100 / participantCount)}%` : splitMode === 'shares' ? '×1' : `${symbol}${perPerson.toFixed(0)}`) : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <DialogFooter className="px-6 py-4 border-t border-[var(--border-soft)] gap-3">
          <button
            onClick={() => onOpenChange(false)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[14px] bg-[var(--primary-soft)] text-[var(--primary)] font-extrabold text-[14.5px] hover:brightness-95 transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-[15px] bg-[var(--primary)] text-white font-bold text-[15px] shadow-[0_10px_24px_rgba(31,201,160,0.4)] hover:shadow-[0_14px_30px_rgba(31,201,160,0.48)] hover:-translate-y-0.5 transition-all duration-150 disabled:opacity-50"
          >
            {loading ? 'Guardando...' : isEdit ? 'Actualizar' : 'Guardar gasto'}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}