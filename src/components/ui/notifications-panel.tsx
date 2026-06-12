'use client';

import * as React from 'react';
import Link from 'next/link';
import * as Popover from '@radix-ui/react-popover';
import { Bell, CheckCircle, Receipt, UserPlus, X } from '@phosphor-icons/react/dist/ssr';
import { createClient } from '@/lib/supabase/client';

interface Notification {
  id: string;
  type: 'member_joined' | 'settlement_received' | 'expense_added';
  data: {
    joinerName?: string;
    fromName?: string;
    payerName?: string;
    expenseName?: string;
    groupName?: string;
    amount?: number;
    currency?: string;
    tripId?: string;
  };
  read_at: string | null;
  created_at: string;
}

const currencySymbols: Record<string, string> = {
  USD: '$', EUR: '€', GBP: '£', CRC: '₡', MXN: '$', COP: '$',
};

function timeAgo(dateStr: string): string {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diffMs / 60000);
  const h = Math.floor(m / 60);
  const d = Math.floor(h / 24);
  if (m < 1) return 'Ahora';
  if (m < 60) return `hace ${m}m`;
  if (h < 24) return `hace ${h}h`;
  if (d === 1) return 'Ayer';
  return `hace ${d}d`;
}

function NotifIcon({ type }: { type: Notification['type'] }) {
  if (type === 'settlement_received') return <CheckCircle size={16} weight="fill" className="text-[var(--primary)]" />;
  if (type === 'expense_added') return <Receipt size={16} weight="fill" className="text-[var(--foreground-soft)]" />;
  return <UserPlus size={16} weight="fill" className="text-[var(--foreground-soft)]" />;
}

function notifText(n: Notification): string {
  const sym = currencySymbols[n.data.currency ?? 'USD'] ?? '$';
  if (n.type === 'member_joined') return `${n.data.joinerName} se unió a ${n.data.groupName}`;
  if (n.type === 'settlement_received') return `${n.data.fromName} te pagó ${sym}${n.data.amount?.toLocaleString()} en ${n.data.groupName}`;
  return `${n.data.payerName} agregó ${n.data.expenseName} · ${sym}${n.data.amount?.toLocaleString()} en ${n.data.groupName}`;
}

export function NotificationsPanel() {
  const supabase = createClient();
  const [notifications, setNotifications] = React.useState<Notification[]>([]);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(15);
      setNotifications((data as Notification[]) ?? []);
    };
    load();
  }, [supabase]);

  const unread = notifications.filter((n) => !n.read_at).length;

  const handleOpen = async (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen || unread === 0) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase
      .from('notifications')
      .update({ read_at: new Date().toISOString() })
      .eq('user_id', user.id)
      .is('read_at', null);
    setNotifications((prev) => prev.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })));
  };

  return (
    <Popover.Root open={open} onOpenChange={handleOpen}>
      <Popover.Trigger asChild>
        <button
          className="relative w-9 h-9 rounded-full flex items-center justify-center text-[var(--muted)] hover:bg-[var(--surface)] transition-colors duration-300"
          aria-label="Notificaciones"
        >
          <Bell size={17} weight="regular" />
          {unread > 0 && (
            <span className="absolute top-1.5 right-1.5 min-w-[14px] h-[14px] rounded-full bg-[var(--destructive)] text-white text-[9px] font-bold flex items-center justify-center px-0.5 leading-none">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          className="z-50 w-[340px] max-h-[400px] overflow-y-auto rounded-[20px] bg-[var(--surface)] border border-[var(--border)] shadow-[0_8px_30px_rgba(0,0,0,0.12),0_2px_8px_rgba(0,0,0,0.08)] animate-in fade-in-0 zoom-in-95 duration-200"
        >
          <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-[var(--border)]">
            <p className="text-[13.5px] font-semibold text-[var(--foreground)]">Notificaciones</p>
            <Popover.Close asChild>
              <button className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--muted)] hover:bg-[var(--bg)] transition-colors" aria-label="Cerrar">
                <X size={13} weight="bold" />
              </button>
            </Popover.Close>
          </div>

          {notifications.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <Bell size={28} weight="regular" className="mx-auto text-[var(--muted-soft)] mb-3" />
              <p className="text-[13px] text-[var(--muted)] font-medium">Sin notificaciones</p>
            </div>
          ) : (
            notifications.map((n) => (
              <Link
                key={n.id}
                href={n.data.tripId ? `/trips/${n.data.tripId}` : '/dashboard'}
                onClick={() => setOpen(false)}
                className={`flex items-start gap-3 px-5 py-3.5 hover:bg-[var(--bg)] transition-colors border-b border-[var(--border-soft)] last:border-b-0 ${
                  !n.read_at ? 'bg-[var(--primary)]/[0.04]' : ''
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center flex-shrink-0 mt-0.5">
                  <NotifIcon type={n.type} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-[var(--foreground)] leading-snug">{notifText(n)}</p>
                  <p className="text-[11.5px] text-[var(--muted)] mt-0.5">{timeAgo(n.created_at)}</p>
                </div>
                {!n.read_at && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] flex-shrink-0 mt-2" />
                )}
              </Link>
            ))
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
