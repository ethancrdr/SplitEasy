'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import type { TripMember } from '@/types';

interface RemoveMemberDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  member: TripMember | null;
  tripId: string;
  isOwner: boolean;
}

export function RemoveMemberDialog({
  open,
  onOpenChange,
  member,
  tripId,
  isOwner,
}: RemoveMemberDialogProps) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  const handleRemove = async () => {
    if (!member) return;

    setLoading(true);
    try {
      const supabase = createClient();

      const { error } = await supabase
        .from('trip_members')
        .delete()
        .eq('id', member.id);

      if (error) throw error;

      toast.success('Miembro eliminado');
      onOpenChange(false);
      router.refresh();
    } catch (error) {
      toast.error('Error al eliminar miembro');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!member) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] p-0 overflow-hidden rounded-[20px]">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="font-display text-xl font-semibold text-[var(--foreground)]">
            Eliminar miembro
          </DialogTitle>
          <DialogDescription className="text-[var(--muted)]">
            {isOwner
              ? "No puedes eliminarte a ti mismo del viaje."
              : "Esta acción no se puede deshacer."}
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 py-4">
          <p className="text-[var(--foreground)]">
            {isOwner
              ? `Eres el propietario de este viaje. No puedes eliminarte.`
              : `¿Seguro que quieres eliminar a ${member.profile?.full_name || 'este miembro'} del viaje?`}
          </p>
        </div>

        <DialogFooter className="px-6 py-4 border-t border-[var(--border-soft)] gap-3">
          <button
            onClick={() => onOpenChange(false)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[14px] bg-[var(--primary-soft)] text-[var(--primary)] font-extrabold text-[14.5px] hover:brightness-95 transition-all"
          >
            Cancelar
          </button>
          {!isOwner && (
            <button
              onClick={handleRemove}
              disabled={loading}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-[15px] bg-[var(--destructive)] text-white font-bold text-[15px] shadow-[0_10px_24px_rgba(255,122,107,0.4)] hover:-translate-y-0.5 transition-all duration-150 disabled:opacity-50"
            >
              {loading ? 'Eliminando...' : 'Eliminar'}
            </button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}