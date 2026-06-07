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
import { Label } from '@/components/ui/label';
import { Avatar } from '@/components/ui/wireframe';
import { getCategoryInfo } from '@/components/ui/wireframe';
import { calculateSplits } from '@/lib/balance';
import { formatMoney, getCurrencySymbol } from '@/lib/currency';
import {
  CATEGORIES,
  ALLOWED_FILE_TYPES,
  MAX_FILE_SIZE,
  type CurrencyCode,
  type Category,
  type SplitMode,
} from '@/lib/constants';
import type { Trip, TripMember, Expense } from '@/types';

interface AddExpenseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trip: Trip & { trip_members: TripMember[] };
  members: TripMember[];
  expense?: Expense | null;
  onSuccess: () => void;
}

const SPLIT_TABS: { mode: SplitMode; label: string }[] = [
  { mode: 'equal', label: 'Igual' },
  { mode: 'percentage', label: '%' },
  { mode: 'exact', label: 'Montos' },
  { mode: 'shares', label: 'Partes' },
];

export function AddExpenseDialog({
  open,
  onOpenChange,
  trip,
  members,
  expense,
  onSuccess,
}: AddExpenseDialogProps) {
  const isEdit = !!expense;
  const currency = trip.currency as CurrencyCode;
  const symbol = getCurrencySymbol(currency);

  const [amount, setAmount] = React.useState(expense?.amount.toString() || '');
  const [description, setDescription] = React.useState(expense?.name || '');
  const [category, setCategory] = React.useState<Category>((expense?.category as Category) ?? 'food');
  const [payerId, setPayerId] = React.useState(expense?.paid_by || members[0]?.user_id || '');
  const [activeParticipants, setActiveParticipants] = React.useState<Set<string>>(
    new Set(members.map((m) => m.user_id))
  );
  const [splitMode, setSplitMode] = React.useState<SplitMode>('equal');
  const [percentages, setPercentages] = React.useState<Record<string, number>>({});
  const [exactAmounts, setExactAmounts] = React.useState<Record<string, number>>({});
  const [shares, setShares] = React.useState<Record<string, number>>({});
  const [receiptFile, setReceiptFile] = React.useState<File | null>(null);
  const [receiptUrl, setReceiptUrl] = React.useState<string | null>(expense?.receipt_url ?? null);
  const [loading, setLoading] = React.useState(false);

  // Load values from the expense being edited (or reset for a new expense).
  React.useEffect(() => {
    if (expense) {
      setAmount(expense.amount.toString());
      setDescription(expense.name);
      setCategory((expense.category as Category) ?? 'food');
      setPayerId(expense.paid_by);
      setReceiptFile(null);
      setReceiptUrl(expense.receipt_url ?? null);

      const exSplits = expense.splits ?? [];
      if (exSplits.length > 0) {
        setActiveParticipants(new Set(exSplits.map((s) => s.user_id)));
        setSplitMode((exSplits[0].split_type as SplitMode) || 'equal');
        const total = expense.amount || 0;
        const pct: Record<string, number> = {};
        const exact: Record<string, number> = {};
        const shr: Record<string, number> = {};
        exSplits.forEach((s) => {
          exact[s.user_id] = s.amount;
          pct[s.user_id] = total > 0 ? Math.round((s.amount / total) * 10000) / 100 : 0;
          shr[s.user_id] = s.amount; // relative weights reproduce the stored amounts
        });
        setPercentages(pct);
        setExactAmounts(exact);
        setShares(shr);
      } else {
        setActiveParticipants(new Set(members.map((m) => m.user_id)));
        setSplitMode('equal');
      }
    } else {
      setAmount('');
      setDescription('');
      setCategory('food');
      setPayerId(members[0]?.user_id || '');
      setActiveParticipants(new Set(members.map((m) => m.user_id)));
      setSplitMode('equal');
      setPercentages({});
      setExactAmounts({});
      setShares({});
      setReceiptFile(null);
      setReceiptUrl(null);
    }
  }, [expense, members]);

  const onSelectReceipt = (file: File | null) => {
    if (!file) {
      setReceiptFile(null);
      return;
    }
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      toast.error('Formato no permitido (JPG, PNG o WebP)');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.error('La imagen supera el límite de 5MB');
      return;
    }
    setReceiptFile(file);
  };

  const amountNum = parseFloat(amount) || 0;
  const participantIds = React.useMemo(
    () => members.map((m) => m.user_id).filter((id) => activeParticipants.has(id)),
    [members, activeParticipants]
  );
  const participantKey = participantIds.join(',');

  // Seed sensible defaults when a custom split mode is selected.
  React.useEffect(() => {
    if (splitMode === 'percentage') {
      setPercentages((prev) => {
        const next = { ...prev };
        const eq = participantIds.length ? Math.round(10000 / participantIds.length) / 100 : 0;
        participantIds.forEach((id) => {
          if (next[id] === undefined) next[id] = eq;
        });
        return next;
      });
    } else if (splitMode === 'shares') {
      setShares((prev) => {
        const next = { ...prev };
        participantIds.forEach((id) => {
          if (next[id] === undefined) next[id] = 1;
        });
        return next;
      });
    } else if (splitMode === 'exact') {
      setExactAmounts((prev) => {
        const next = { ...prev };
        const per = participantIds.length ? Math.round((amountNum / participantIds.length) * 100) / 100 : 0;
        participantIds.forEach((id) => {
          if (next[id] === undefined) next[id] = per;
        });
        return next;
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [splitMode, participantKey]);

  const customValues = { percentages, exactAmounts, shares };

  const previewSplits = React.useMemo(() => {
    if (!amountNum || participantIds.length === 0) return new Map<string, number>();
    try {
      return calculateSplits(amountNum, participantIds, splitMode, customValues);
    } catch {
      return new Map<string, number>();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [amountNum, participantKey, splitMode, percentages, exactAmounts, shares]);

  // Validate the current split configuration.
  const validation = React.useMemo(() => {
    if (participantIds.length === 0) {
      return { valid: false, hint: 'Selecciona al menos un participante' };
    }
    if (splitMode === 'percentage') {
      const total = participantIds.reduce((s, id) => s + (percentages[id] || 0), 0);
      return {
        valid: Math.abs(total - 100) < 0.01,
        hint: `${total.toFixed(total % 1 === 0 ? 0 : 2)}% de 100%`,
      };
    }
    if (splitMode === 'exact') {
      const total = participantIds.reduce((s, id) => s + (exactAmounts[id] || 0), 0);
      return {
        valid: Math.abs(total - amountNum) < 0.01,
        hint: `${formatMoney(total, currency)} de ${formatMoney(amountNum, currency)}`,
      };
    }
    if (splitMode === 'shares') {
      const total = participantIds.reduce((s, id) => s + (shares[id] || 0), 0);
      return { valid: total > 0, hint: `${total} ${total === 1 ? 'parte' : 'partes'}` };
    }
    return { valid: true, hint: '' };
  }, [splitMode, participantIds, percentages, exactAmounts, shares, amountNum, currency]);

  const toggleParticipant = (userId: string) => {
    const next = new Set(activeParticipants);
    if (next.has(userId)) next.delete(userId);
    else next.add(userId);
    setActiveParticipants(next);
  };

  const canSubmit =
    !loading && !!amountNum && !!description.trim() && !!payerId && validation.valid;

  const handleSubmit = async () => {
    if (!amountNum || !description.trim()) {
      toast.error('Completa todos los campos');
      return;
    }
    if (!payerId) {
      toast.error('Selecciona quién pagó');
      return;
    }
    if (!validation.valid) {
      toast.error('Revisa cómo se divide el gasto');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();

      // Upload a new receipt image if one was chosen.
      let finalReceiptUrl = receiptUrl;
      if (receiptFile) {
        const ext = receiptFile.name.split('.').pop()?.toLowerCase() || 'jpg';
        const path = `${trip.id}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('receipts')
          .upload(path, receiptFile, { upsert: false });
        if (uploadError) throw uploadError;
        finalReceiptUrl = supabase.storage.from('receipts').getPublicUrl(path).data.publicUrl;
      }

      const splitMap = calculateSplits(amountNum, participantIds, splitMode, customValues);
      const buildSplits = (expenseId: string) =>
        participantIds.map((userId) => ({
          expense_id: expenseId,
          user_id: userId,
          amount: splitMap.get(userId) ?? 0,
          split_type: splitMode,
        }));

      if (isEdit && expense) {
        const { error: expenseError } = await supabase
          .from('expenses')
          .update({ name: description, amount: amountNum, category, paid_by: payerId, receipt_url: finalReceiptUrl })
          .eq('id', expense.id);
        if (expenseError) throw expenseError;

        const { error: delError } = await supabase
          .from('expense_splits')
          .delete()
          .eq('expense_id', expense.id);
        if (delError) throw delError;

        const { error: splitError } = await supabase
          .from('expense_splits')
          .insert(buildSplits(expense.id));
        if (splitError) throw splitError;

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
            receipt_url: finalReceiptUrl,
          })
          .select()
          .single();
        if (expenseError) throw expenseError;

        const { error: splitError } = await supabase
          .from('expense_splits')
          .insert(buildSplits(newExpense.id));
        if (splitError) throw splitError;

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
            <div className="inline-flex items-center gap-2 bg-[var(--bg)] px-3 py-2 rounded-[11px] mb-4">
              <span className="text-sm font-bold text-[var(--foreground)]">{currency}</span>
            </div>
            <Label htmlFor="expense-amount" className="sr-only">
              Monto del gasto
            </Label>
            <div className="font-numeric text-[52px] font-semibold text-[var(--foreground)] tracking-[-1px] flex items-center justify-center">
              <span className="text-[var(--muted)] font-medium">{symbol}</span>
              <input
                id="expense-amount"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                aria-label="Monto del gasto"
                className="w-[6ch] bg-transparent border-none outline-none text-center font-numeric text-[52px] font-semibold text-[var(--foreground)] tracking-[-1px] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
            </div>
          </div>

          <div className="mb-5">
            <Label htmlFor="expense-description" className="text-[13px] font-bold text-[var(--foreground-soft)] mb-2 block">
              Concepto
            </Label>
            <div className="flex items-center gap-3 bg-[var(--bg)] rounded-[15px] p-3">
              <div className="w-9 h-9 rounded-[12px] flex items-center justify-center flex-shrink-0" style={{ background: getCategoryInfo(category).tint }} aria-hidden="true">
                <div className="w-5 h-5" style={{ color: getCategoryInfo(category).color }}>
                  {getCategoryInfo(category).icon}
                </div>
              </div>
              <input
                id="expense-description"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descripción del gasto"
                className="flex-1 bg-transparent border-none outline-none text-[16px] font-bold text-[var(--foreground)]"
              />
            </div>
          </div>

          <div className="mb-5">
            <Label htmlFor="expense-category" className="text-[13px] font-bold text-[var(--foreground-soft)] mb-2 block">
              Categoría
            </Label>
            <select
              id="expense-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full h-12 rounded-[14px] border border-[var(--border-soft)] px-4 bg-[var(--bg)] text-[var(--foreground)] font-bold"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {getCategoryInfo(cat).label}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-5">
            <span className="text-[13px] font-bold text-[var(--foreground-soft)] mb-2 block">Recibo (opcional)</span>
            <label className="flex items-center gap-3 bg-[var(--bg)] rounded-[15px] p-3 cursor-pointer focus-within:ring-2 focus-within:ring-[var(--primary)]">
              <div className="w-9 h-9 rounded-[12px] bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center flex-shrink-0" aria-hidden="true">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
              </div>
              <span className="flex-1 text-[14px] font-semibold text-[var(--muted)] truncate">
                {receiptFile
                  ? receiptFile.name
                  : receiptUrl
                    ? 'Recibo adjunto'
                    : 'Adjuntar imagen · JPG, PNG, WebP (máx 5MB)'}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => onSelectReceipt(e.target.files?.[0] ?? null)}
                aria-label="Adjuntar recibo"
              />
            </label>
            {(receiptFile || receiptUrl) && (
              <button
                type="button"
                onClick={() => {
                  setReceiptFile(null);
                  setReceiptUrl(null);
                }}
                className="mt-2 text-[12.5px] font-semibold text-[var(--destructive)] focus-visible:outline-none focus-visible:underline"
              >
                Quitar recibo
              </button>
            )}
          </div>

          <div className="mb-5">
            <span className="text-[13px] font-bold text-[var(--foreground-soft)] mb-2 block" id="payer-label">
              ¿Quién pagó?
            </span>
            <div className="flex gap-3 flex-wrap" role="group" aria-labelledby="payer-label">
              {members.map((m) => {
                const isSelected = m.user_id === payerId;
                const name = m.profile?.full_name || 'Desconocido';
                return (
                  <button
                    key={m.user_id}
                    type="button"
                    onClick={() => setPayerId(m.user_id)}
                    aria-pressed={isSelected}
                    aria-label={`Pagado por ${name}`}
                    className="flex flex-col items-center gap-1.5 p-1 rounded-2xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                  >
                    <div className={`p-[3px] rounded-full ${isSelected ? 'bg-[var(--primary)]' : 'bg-transparent'}`}>
                      <div className="p-[2px] rounded-full bg-[var(--surface)]">
                        <Avatar name={name} size={46} />
                      </div>
                    </div>
                    <span className={`text-[12px] font-semibold ${isSelected ? 'text-[var(--foreground)]' : 'text-[var(--muted)]'}`}>
                      {name.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mb-5">
            <span className="text-[13px] font-bold text-[var(--foreground-soft)] mb-2 block" id="split-mode-label">
              ¿Cómo se divide?
            </span>
            <div className="inline-flex bg-[var(--bg)] rounded-[14px] p-[4px] gap-[4px]" role="group" aria-labelledby="split-mode-label">
              {SPLIT_TABS.map(({ mode, label }) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSplitMode(mode)}
                  aria-pressed={splitMode === mode}
                  className={`px-4 py-2 rounded-[11px] text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
                    splitMode === mode
                      ? 'bg-[var(--surface)] shadow-[0_2px_6px_rgba(30,43,40,0.10)] text-[var(--foreground)]'
                      : 'text-[var(--muted)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[var(--bg)] rounded-[16px] p-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-soft)]">
              <span className="text-[13px] font-bold text-[var(--foreground-soft)]">
                Entre {participantIds.length} {participantIds.length === 1 ? 'persona' : 'personas'}
              </span>
              {splitMode !== 'equal' && (
                <span
                  className={`text-[13px] font-bold ${validation.valid ? 'text-[var(--primary)]' : 'text-[var(--destructive)]'}`}
                  aria-live="polite"
                >
                  {validation.hint}
                </span>
              )}
            </div>
            {members.map((m) => {
              const isActive = activeParticipants.has(m.user_id);
              const name = m.profile?.full_name || 'Desconocido';
              const computed = previewSplits.get(m.user_id);
              return (
                <div key={m.user_id} className="flex items-center gap-3 py-3 border-b border-[var(--border-soft)] last:border-b-0">
                  <button
                    type="button"
                    onClick={() => toggleParticipant(m.user_id)}
                    role="checkbox"
                    aria-checked={isActive}
                    aria-label={`Incluir a ${name} en la división`}
                    className="w-6 h-6 rounded-[8px] flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                  >
                    <div className={`w-6 h-6 rounded-[8px] border-2 flex items-center justify-center ${
                      isActive ? 'bg-[var(--primary)] border-transparent' : 'border-[var(--border-soft)] bg-[var(--surface)]'
                    }`}>
                      {isActive && (
                        <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 12.5l4.5 4.5L19 7" />
                        </svg>
                      )}
                    </div>
                  </button>
                  <Avatar name={name} size={34} />
                  <span className={`flex-1 text-[15px] font-bold ${isActive ? 'text-[var(--foreground)]' : 'text-[var(--muted)]'}`}>
                    {name}
                  </span>

                  {!isActive ? (
                    <span className="font-numeric text-[15px] font-semibold text-[var(--muted)]">—</span>
                  ) : splitMode === 'percentage' ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={percentages[m.user_id] ?? ''}
                        onChange={(e) =>
                          setPercentages((p) => ({ ...p, [m.user_id]: parseFloat(e.target.value) || 0 }))
                        }
                        aria-label={`Porcentaje para ${name}`}
                        className="w-16 h-9 rounded-[10px] border border-[var(--border-soft)] bg-[var(--surface)] px-2 text-right font-numeric text-[14px] font-semibold text-[var(--foreground)]"
                      />
                      <span className="text-[13px] font-semibold text-[var(--muted)]">%</span>
                    </div>
                  ) : splitMode === 'exact' ? (
                    <div className="flex items-center gap-1">
                      <span className="text-[13px] font-semibold text-[var(--muted)]">{symbol}</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={exactAmounts[m.user_id] ?? ''}
                        onChange={(e) =>
                          setExactAmounts((p) => ({ ...p, [m.user_id]: parseFloat(e.target.value) || 0 }))
                        }
                        aria-label={`Monto exacto para ${name}`}
                        className="w-20 h-9 rounded-[10px] border border-[var(--border-soft)] bg-[var(--surface)] px-2 text-right font-numeric text-[14px] font-semibold text-[var(--foreground)]"
                      />
                    </div>
                  ) : splitMode === 'shares' ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={shares[m.user_id] ?? ''}
                        onChange={(e) =>
                          setShares((p) => ({ ...p, [m.user_id]: parseInt(e.target.value, 10) || 0 }))
                        }
                        aria-label={`Partes para ${name}`}
                        className="w-14 h-9 rounded-[10px] border border-[var(--border-soft)] bg-[var(--surface)] px-2 text-right font-numeric text-[14px] font-semibold text-[var(--foreground)]"
                      />
                      <span className="font-numeric text-[13px] font-semibold text-[var(--muted)] w-16 text-right">
                        {computed !== undefined ? formatMoney(computed, currency) : '—'}
                      </span>
                    </div>
                  ) : (
                    <span className="font-numeric text-[15px] font-semibold text-[var(--foreground)]">
                      {computed !== undefined ? formatMoney(computed, currency) : '—'}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <DialogFooter className="px-6 py-4 border-t border-[var(--border-soft)] gap-3">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[14px] bg-[var(--primary-soft)] text-[var(--primary)] font-extrabold text-[14.5px] hover:brightness-95 transition-all"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-[15px] bg-[var(--primary)] text-white font-bold text-[15px] shadow-[0_10px_24px_rgba(31,201,160,0.4)] hover:shadow-[0_14px_30px_rgba(31,201,160,0.48)] hover:-translate-y-0.5 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            {loading ? 'Guardando...' : isEdit ? 'Actualizar' : 'Guardar gasto'}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
