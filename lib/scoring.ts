export interface PredictionResult {
  points: number;
  type: 'exact' | 'correct_result' | 'none';
}

/**
 * Calculate points for a prediction
 * @param predictedHome Predicted home team score
 * @param predictedAway Predicted away team score
 * @param actualHome Actual home team score
 * @param actualAway Actual away team score
 * @returns Points awarded and type of prediction
 */
export function calculatePoints(
  predictedHome: number,
  predictedAway: number,
  actualHome: number,
  actualAway: number
): PredictionResult {
  // 10 points for exact score match
  if (predictedHome === actualHome && predictedAway === actualAway) {
    return { points: 10, type: 'exact' };
  }

  // 5 points for correct result (win/draw)
  const predictedResult = getResult(predictedHome, predictedAway);
  const actualResult = getResult(actualHome, actualAway);

  if (predictedResult === actualResult) {
    return { points: 5, type: 'correct_result' };
  }

  return { points: 0, type: 'none' };
}

/**
 * Get the result of a match
 * @returns 'home_win' | 'draw' | 'away_win'
 */
function getResult(
  home: number,
  away: number
): 'home_win' | 'draw' | 'away_win' {
  if (home > away) return 'home_win';
  if (home < away) return 'away_win';
  return 'draw';
}
