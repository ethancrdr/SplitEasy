import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { token } = await request.json();

    const { data: invite, error: inviteError } = await supabase
      .from('invites')
      .select(`
        *,
        trip:trips(
          id,
          name,
          owner_id
        )
      `)
      .eq('token', token)
      .single();

    if (inviteError || !invite) {
      return NextResponse.json({ error: 'Invite not found' }, { status: 404 });
    }

    if (new Date(invite.expires_at) < new Date()) {
      return NextResponse.json({ error: 'Invite has expired' }, { status: 400 });
    }

    if (invite.used_at) {
      return NextResponse.json({ error: 'Invite has already been used' }, { status: 400 });
    }

    const { data: existingMember } = await supabase
      .from('trip_members')
      .select('id')
      .eq('trip_id', invite.trip_id)
      .eq('user_id', user.id)
      .single();

    if (existingMember) {
      return NextResponse.json({ 
        error: 'Already a member',
        tripId: invite.trip_id 
      }, { status: 400 });
    }

    const { error: memberError } = await supabase
      .from('trip_members')
      .insert({
        trip_id: invite.trip_id,
        user_id: user.id,
        role: 'member',
      });

    if (memberError) {
      console.error('Error joining trip:', memberError);
      return NextResponse.json({ error: 'Failed to join trip' }, { status: 500 });
    }

  // Notify existing members that someone joined
  const { data: existingMembers } = await supabase
    .from('trip_members')
    .select('user_id')
    .eq('trip_id', invite.trip_id)
    .neq('user_id', user.id);

  if (existingMembers?.length) {
    const { data: joinerProfile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .maybeSingle();

    await supabase.from('notifications').insert(
      existingMembers.map((m) => ({
        user_id: m.user_id,
        type: 'member_joined',
        data: {
          joinerName: joinerProfile?.full_name ?? 'Someone',
          groupName: invite.trip?.name ?? '',
          tripId: invite.trip_id,
        },
      }))
    );
  }

    await supabase
      .from('invites')
      .update({ used_at: new Date().toISOString() })
      .eq('id', invite.id);

    revalidatePath('/dashboard');
    revalidatePath('/balances');

    return NextResponse.json({
      success: true,
      tripId: invite.trip_id,
      tripName: invite.trip?.name,
    });

  } catch (error) {
    console.error('Join invite error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}