import axios from 'axios';
import https from 'https';

const API_KEY = process.env.FOOTBALL_DATA_API_KEY;
const BASE_URL = 'https://api.football-data.org/v4';

const httpsAgent = new https.Agent({
  rejectUnauthorized: true,
  keepAlive: true,
});

const client = axios.create({
  baseURL: BASE_URL,
  headers: {
    'X-Auth-Token': API_KEY,
    'User-Agent': 'FIFA-Predictions-App/1.0',
  },
  timeout: 30000,
  httpsAgent,
});

export interface Match {
  id: number;
  utcDate: string;
  status: string;
  stage: string;
  homeTeam: { name: string };
  awayTeam: { name: string };
  score: {
    fullTime: { home: number | null; away: number | null };
  };
}

export interface CompetitionMatches {
  matches: Match[];
}

// Get all matches for the current World Cup
export async function getMatches(): Promise<Match[]> {
  try {
    if (!API_KEY) {
      console.error('Football Data API key not configured');
      return [];
    }

    const response = await client.get<CompetitionMatches>(
      '/competitions/WC/matches',
      {
        params: {
          status: 'SCHEDULED,LIVE,FINISHED,TIMED,IN_PLAY,PAUSED,SUSPENDED,POSTPONED,CANCELLED',
        },
      }
    );
    
    console.log(`Fetched ${response.data.matches.length} matches from Football Data API`);
    return response.data.matches;
  } catch (error) {
    console.error('Error fetching matches:', error instanceof Error ? error.message : error);
    throw error;
  }
}

// Get a specific match by ID
export async function getMatch(matchId: number): Promise<Match> {
  try {
    const response = await client.get<{ match: Match }>(
      `/matches/${matchId}`
    );
    return response.data.match;
  } catch (error) {
    console.error('Error fetching match:', error instanceof Error ? error.message : error);
    throw error;
  }
}
