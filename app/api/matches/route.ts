import { supabaseServer } from '@/lib/supabase-server';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { data: matches, error } = await supabaseServer
      .from('matches')
      .select('*')
      .order('kickoff_at', { ascending: true });

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch matches', details: error },
        { status: 500 }
      );
    }

    return NextResponse.json(matches || []);
  } catch (error) {
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
