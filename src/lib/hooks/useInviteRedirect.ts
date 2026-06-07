'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';

const INVITE_TOKEN_KEY = 'spliteasy_pending_invite_token';

export function useInviteRedirect() {
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const handleInviteAfterAuth = async () => {
      const pendingToken = localStorage.getItem(INVITE_TOKEN_KEY);

      if (!pendingToken) return;

      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return; // Not signed in yet — keep the token for after auth.

        const response = await fetch('/api/invites/join', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: pendingToken }),
        });

        const result = await response.json();

        if (result.success) {
          localStorage.removeItem(INVITE_TOKEN_KEY);
          toast.success(`Te uniste a ${result.tripName || 'el viaje'}`);
          router.push(`/trips/${result.tripId}`);
        } else if (result.error === 'Already a member') {
          localStorage.removeItem(INVITE_TOKEN_KEY);
          router.push(`/trips/${result.tripId}`);
        } else {
          // Token rejected by the server (invalid/expired) — drop it so we don't loop.
          localStorage.removeItem(INVITE_TOKEN_KEY);
          toast.error(result.error || 'Error al unirse');
        }
      } catch (error) {
        // Network/transient error — keep the token so the join can be retried.
        console.error('Error joining via invite:', error);
        toast.error('Error al unirse al viaje');
      }
    };

    handleInviteAfterAuth();
  }, [router, supabase]);
}

export function storePendingInviteToken(token: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(INVITE_TOKEN_KEY, token);
  }
}

export function clearPendingInviteToken() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(INVITE_TOKEN_KEY);
  }
}

export function getPendingInviteToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(INVITE_TOKEN_KEY);
}
