import { supabaseServer } from '@/lib/supabase-server';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Check if matches exist
    const { data: matches, error: matchError, count } = await supabaseServer
      .from('matches')
      .select('*', { count: 'exact' })
      .limit(5);

    if (matchError) {
      return NextResponse.json({
        error: 'Error fetching matches',
        details: matchError,
      }, { status: 500 });
    }

    // Check profiles
    const { data: profiles, error: profileError } = await supabaseServer
      .from('profiles')
      .select('*')
      .limit(5);

    if (profileError) {
      return NextResponse.json({
        error: 'Error fetching profiles',
        details: profileError,
      }, { status: 500 });
    }

    return NextResponse.json({
      matchesCount: count,
      firstMatches: matches,
      profilesCount: profiles?.length || 0,
      profiles,
    });
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
