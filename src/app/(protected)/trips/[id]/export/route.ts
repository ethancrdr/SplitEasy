import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { calculateNetBalances } from '@/lib/balance';
import type { Expense, TripMember, Profile } from '@/types';

// Wrap a CSV field, escaping quotes and quoting when needed.
function csvCell(value: unknown): string {
  const s = value == null ? '' : String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function toCsv(rows: (string | number | null | undefined)[][]): string {
  return rows.map((row) => row.map(csvCell).join(',')).join('\n');
}

function safeName(name: string): string {
  return name.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'trip';
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const format = new URL(request.url).searchParams.get('format') === 'json' ? 'json' : 'csv';

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Authorization: only members (or the owner) may export a trip.
  const { data: trip } = await supabase
    .from('trips')
    .select('*, trip_members(*, profile:profiles(*))')
    .eq('id', id)
    .single();

  if (!trip) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const members = (trip.trip_members || []) as TripMember[];
  const isMember = members.some((m) => m.user_id === user.id) || trip.owner_id === user.id;
  if (!isMember) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { data: expensesData } = await supabase
    .from('expenses')
    .select('*, payer:profiles!paid_by(*), splits:expense_splits(*)')
    .eq('trip_id', id)
    .order('date', { ascending: true });
  const expenses = (expensesData || []) as Expense[];

  const { data: settlements } = await supabase
    .from('settlements')
    .select('*')
    .eq('trip_id', id)
    .order('settled_at', { ascending: true });

  const nameOf = (userId: string) =>
    members.find((m) => m.user_id === userId)?.profile?.full_name || 'Unknown';

  const profiles = new Map<string, Profile>();
  members.forEach((m) => {
    if (m.profile) profiles.set(m.user_id, m.profile);
  });
  const balances = calculateNetBalances(
    expenses,
    members.map((m) => m.user_id),
    profiles
  );

  const filenameBase = `spliteasy-${safeName(trip.name)}-${new Date().toISOString().slice(0, 10)}`;

  if (format === 'json') {
    const payload = {
      exported_at: new Date().toISOString(),
      trip: { id: trip.id, name: trip.name, currency: trip.currency, description: trip.description },
      members: members.map((m) => ({ user_id: m.user_id, name: nameOf(m.user_id), role: m.role })),
      expenses,
      settlements: settlements || [],
      balances: balances.map((b) => ({ user_id: b.user_id, name: nameOf(b.user_id), net: b.net })),
    };
    return new NextResponse(JSON.stringify(payload, null, 2), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filenameBase}.json"`,
      },
    });
  }

  const rows: (string | number | null)[][] = [
    ['Date', 'Description', 'Category', 'Paid by', 'Amount', 'Currency'],
    ...expenses.map((e) => [
      new Date(e.date).toISOString().slice(0, 10),
      e.name,
      e.category,
      nameOf(e.paid_by),
      e.amount,
      trip.currency,
    ]),
    [],
    ['Balances'],
    ['Member', 'Net', 'Currency'],
    ...balances.map((b) => [nameOf(b.user_id), b.net, trip.currency]),
  ];

  return new NextResponse(toCsv(rows), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filenameBase}.csv"`,
    },
  });
}
