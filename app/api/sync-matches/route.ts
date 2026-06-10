import { supabaseServer } from '@/lib/supabase-server';
import { getMatches } from '@/lib/football-data';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    if (!process.env.FOOTBALL_DATA_API_KEY) {
      return NextResponse.json(
        { error: 'Football API key not configured' },
        { status: 500 }
      );
    }

    const matches = await getMatches();

    let synced = 0;
    let errors = 0;

    for (const match of matches) {
      // Map API status to our status values
      let dbStatus = 'SCHEDULED';
      if (['IN_PLAY', 'LIVE', 'PAUSED'].includes(match.status)) {
        dbStatus = 'LIVE';
      } else if (['FINISHED'].includes(match.status)) {
        dbStatus = 'FINISHED';
      } else if (['TIMED', 'SCHEDULED'].includes(match.status)) {
        dbStatus = 'SCHEDULED';
      }

      const { error } = await supabaseServer
        .from('matches')
        .upsert({
          external_match_id: match.id,
          home_team: match.homeTeam.name,
          away_team: match.awayTeam.name,
          kickoff_at: match.utcDate,
          status: dbStatus,
          home_score: match.score.fullTime.home,
          away_score: match.score.fullTime.away,
          stage: match.stage,
        });

      if (error) {
        console.error(`Error syncing match ${match.id}:`, error);
        errors++;
      } else {
        synced++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Synced ${synced}/${matches.length} matches${errors > 0 ? ` (${errors} errors)` : ''}`,
      synced,
      errors,
      total: matches.length,
    });
  } catch (error) {
    console.error('Sync error:', error);
    return NextResponse.json(
      { error: 'Failed to sync matches', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
