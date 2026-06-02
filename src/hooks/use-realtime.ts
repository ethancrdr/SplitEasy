'use client';

import { useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { RealtimeChannel } from '@supabase/supabase-js';

export function useRealtime<T>(
  table: string,
  callback: (payload: { new: T; old: T; eventType: string }) => void,
  filter?: { column: string; value: string }
) {
  const supabase = createClient();

  useEffect(() => {
    let channel: RealtimeChannel;

    const setupChannel = () => {
      channel = supabase
        .channel(`realtime:${table}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table,
            filter: filter ? `${filter.column}=eq.${filter.value}` : undefined,
          },
          (payload) => {
            callback({
              new: payload.new as T,
              old: payload.old as T,
              eventType: payload.eventType,
            });
          }
        )
        .subscribe();
    };

    setupChannel();

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [supabase, table, filter, callback]);
}

export function useRealtimeTripActivity(tripId: string) {
  const supabase = createClient();

  const subscribe = useCallback(
    (callback: (activity: { type: string; data: unknown }) => void) => {
      const channel = supabase
        .channel(`trip-activity:${tripId}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'expenses',
            filter: `trip_id=eq.${tripId}`,
          },
          (payload) => {
            callback({
              type: 'new_expense',
              data: payload.new,
            });
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'settlements',
            filter: `trip_id=eq.${tripId}`,
          },
          (payload) => {
            callback({
              type: 'new_settlement',
              data: payload.new,
            });
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    },
    [supabase, tripId]
  );

  return { subscribe };
}
