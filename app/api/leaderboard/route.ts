import { calculateMatchPoints } from '@/lib/calculate-match-points';
import { supabaseServer } from '@/lib/supabase-server';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await calculateMatchPoints();

    const { data, error } = await supabaseServer.rpc('get_leaderboard');

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch leaderboard', details: error },
        { status: 500 }
      );
    }

    const entries = (data || []).filter(
      (entry: { predictions_count: number }) => entry.predictions_count > 0
    );

    return NextResponse.json(entries);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
