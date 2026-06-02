'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Trip, TripMember } from '@/types';

export function useTrip(tripId: string) {
  const supabase = createClient();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [members, setMembers] = useState<TripMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrip = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('trips')
        .select(`
          *,
          trip_members(
            *,
            profile:profiles(*)
          )
        `)
        .eq('id', tripId)
        .single();

      if (error) throw error;
      setTrip(data);
      setMembers(data?.trip_members || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch trip');
    } finally {
      setLoading(false);
    }
  }, [supabase, tripId]);

  useEffect(() => {
    fetchTrip();

    // Subscribe to realtime changes
    const channel = supabase
      .channel(`trip:${tripId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'expenses',
          filter: `trip_id=eq.${tripId}`,
        },
        () => fetchTrip()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchTrip, supabase, tripId]);

  const updateTrip = async (updates: Partial<Trip>) => {
    const { error } = await supabase
      .from('trips')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', tripId);

    if (error) throw error;
    await fetchTrip();
  };

  return { trip, members, loading, error, updateTrip, refetch: fetchTrip };
}

export function useTrips(userId: string) {
  const supabase = createClient();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrips = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('trips')
        .select(`
          *,
          trip_members(count),
          expenses(count)
        `)
        .or(`owner_id.eq.${userId},trip_members.user_id.eq.${userId}`)
        .eq('is_archived', false)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTrips(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch trips');
    } finally {
      setLoading(false);
    }
  }, [supabase, userId]);

  useEffect(() => {
    if (userId) fetchTrips();
  }, [userId, fetchTrips]);

  const createTrip = async (trip: {
    name: string;
    description?: string;
    currency: string;
  }) => {
    const { data, error } = await supabase
      .from('trips')
      .insert({ ...trip, owner_id: userId })
      .select()
      .single();

    if (error) throw error;
    await fetchTrips();
    return data;
  };

  return { trips, loading, error, createTrip, refetch: fetchTrips };
}
