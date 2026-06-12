import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const currency =
      typeof body.currency === 'string' && body.currency ? body.currency : 'USD';
    const description =
      typeof body.description === 'string' && body.description
        ? body.description.trim()
        : null;
    const allowedGroupTypes = ['trip', 'household', 'couple', 'event', 'project', 'other'];
    const groupType =
      typeof body.groupType === 'string' && allowedGroupTypes.includes(body.groupType)
        ? body.groupType
        : 'trip';

    if (!name) {
      return NextResponse.json(
        { error: 'Trip name is required' },
        { status: 400 }
      );
    }

    // Ensure the user has a profile (signup trigger may not have run yet)
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', user.id)
      .maybeSingle();

    if (!existingProfile) {
      // Create the profile manually. SECURITY DEFINER on the trigger
      // already handles this, but if the trigger missed (older signups),
      // we backfill here.
      await supabase.from('profiles').insert({
        id: user.id,
        full_name:
          (user.user_metadata?.full_name as string | undefined) ?? '',
        avatar_url: (user.user_metadata?.avatar_url as string | undefined) ?? null,
      });
    }

    // Create the trip
    const { data: trip, error: tripError } = await supabase
      .from('trips')
      .insert({
        name,
        currency,
        description,
        group_type: groupType,
        owner_id: user.id,
      })
      .select()
      .single();

    if (tripError || !trip) {
      console.error('Error creating trip:', tripError);
      return NextResponse.json(
        { error: tripError?.message || 'Failed to create trip' },
        { status: 500 }
      );
    }

    // Add the creator as an owner-member
    const { error: memberError } = await supabase
      .from('trip_members')
      .insert({
        trip_id: trip.id,
        user_id: user.id,
        role: 'owner',
      });

    if (memberError) {
      console.error('Error adding owner as member:', memberError);
      // Roll back: delete the trip we just created
      await supabase.from('trips').delete().eq('id', trip.id);
      return NextResponse.json(
        { error: 'Could not add you as a member. Trip creation rolled back.' },
        { status: 500 }
      );
    }

    revalidatePath('/dashboard');
    return NextResponse.json({ trip });
  } catch (error) {
    console.error('Create trip error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
