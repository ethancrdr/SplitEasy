import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { sendEmail, renderInviteEmail } from '@/lib/email';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const tripId = body.tripId;
    const recipientEmail = typeof body.email === 'string' && body.email.trim() ? body.email.trim() : null;

    const { data: trip, error: tripError } = await supabase
      .from('trips')
      .select('id, name, owner_id')
      .eq('id', tripId)
      .single();

    if (tripError || !trip) {
      return NextResponse.json({ error: 'Trip not found' }, { status: 404 });
    }

    if (trip.owner_id !== user.id) {
      return NextResponse.json({ error: 'Only trip owner can create invites' }, { status: 403 });
    }

    const token = randomUUID();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const { data: invite, error: inviteError } = await supabase
      .from('invites')
      .insert({
        trip_id: tripId,
        token,
        expires_at: expiresAt.toISOString(),
      })
      .select()
      .single();

    if (inviteError) {
      console.error('Error creating invite:', inviteError);
      return NextResponse.json(
        { error: 'Failed to create invite', detail: process.env.NODE_ENV === 'development' ? inviteError.message : undefined },
        { status: 500 }
      );
    }

    const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/invite/${token}`;

    // Optionally email the invite link (no-op if Resend isn't configured).
    if (recipientEmail) {
      const { data: inviter } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .maybeSingle();
      const { subject, html } = renderInviteEmail({
        inviterName: inviter?.full_name || undefined,
        groupName: trip.name,
        inviteUrl,
      });
      await sendEmail({ to: recipientEmail, subject, html });
    }

    return NextResponse.json({
      invite,
      inviteUrl,
      url: inviteUrl, // backwards-compatible field consumed by the client
    });

  } catch (error) {
    console.error('Create invite error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}