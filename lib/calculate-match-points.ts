import { supabaseServer } from '@/lib/supabase-server';
import { calculatePoints } from '@/lib/scoring';

export async function calculateMatchPoints() {
  const { data: finishedMatches, error: matchError } = await supabaseServer
    .from('matches')
    .select('*')
    .eq('status', 'FINISHED');

  if (matchError) throw matchError;
  if (!finishedMatches || finishedMatches.length === 0) {
    return 0;
  }

  let pointsCalculated = 0;

  for (const match of finishedMatches) {
    if (match.home_score === null || match.away_score === null) continue;

    const { data: predictions, error: predError } = await supabaseServer
      .from('predictions')
      .select('*')
      .eq('match_id', match.id)
      .eq('points_awarded', 0);

    if (predError) throw predError;

    for (const prediction of predictions || []) {
      const result = calculatePoints(
        prediction.pred_home,
        prediction.pred_away,
        match.home_score,
        match.away_score
      );

      const { error: updateError } = await supabaseServer
        .from('predictions')
        .update({ points_awarded: result.points })
        .eq('id', prediction.id);

      if (updateError) throw updateError;
      pointsCalculated++;
    }
  }

  return pointsCalculated;
}
