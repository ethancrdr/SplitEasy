'use client';

import useSWR from 'swr';
import { fetchTripBalances } from '@/lib/trip-balances';

export function useTripBalances(userId: string | undefined) {
  return useSWR(userId ? ['trip-balances', userId] : null, () => fetchTripBalances(userId!));
}
