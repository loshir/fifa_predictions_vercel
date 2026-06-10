'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { calculatePoints } from '@/lib/scoring';
import { Clock } from 'lucide-react';

interface Match {
  id: number;
  external_match_id: number;
  home_team: string;
  away_team: string;
  kickoff_at: string;
  status: string;
  home_score: number | null;
  away_score: number | null;
  stage: string;
}

interface Prediction {
  match_id: number;
  pred_home: number;
  pred_away: number;
  points_awarded?: number;
}

type MatchOutcome = 'pending' | 'won' | 'lost';

const cardClass =
  'group rounded-2xl border border-[#e8e5df] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.04)] transition-all duration-200 hover:border-[#ddd7ce] hover:shadow-[0_2px_6px_rgba(16,24,40,0.06),0_12px_30px_rgba(16,24,40,0.06)]';

const inputClass =
  'w-full rounded-xl border border-[#ddd7ce] bg-[#fcfbf8] px-3 py-2.5 text-center text-[16px] font-semibold text-[#1f2937] shadow-[inset_0_1px_2px_rgba(16,24,40,0.03)] transition-all placeholder:text-[#c7c2b8] focus:border-[#2563eb] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#2563eb]/10 disabled:cursor-not-allowed disabled:opacity-50';

  const countryCodeMap: Record<string, string> = {
    'Mexico': 'MX',
    'South Korea': 'KR',
    'Canada': 'CA',
    'United States': 'US',
    'Qatar': 'QA',
    'Brazil': 'BR',
    'Haiti': 'HT',
    'Australia': 'AU',
    'Germany': 'DE',
    'Netherlands': 'NL',
    'Ivory Coast': 'CI',
    'Sweden': 'SE',
    'Spain': 'ES',
    'Belgium': 'BE',
    'Saudi Arabia': 'SA',
    'Iran': 'IR',
    'France': 'FR',
    'Iraq': 'IQ',
    'Argentina': 'AR',
    'Austria': 'AT',
    'Portugal': 'PT',
    'England': 'GB',
    'Ghana': 'GH',
    'Uzbekistan': 'UZ',
    'Czechia': 'CZ',
    'Switzerland': 'CH',
    'Scotland': 'GB',
    'Turkey': 'TR',
    'Ecuador': 'EC',
    'Tunisia': 'TN',
    'Uruguay': 'UY',
    'New Zealand': 'NZ',
    'Norway': 'NO',
    'Jordan': 'JO',
    'Panama': 'PA',
    'Colombia': 'CO',
    'Bosnia-Herzegovina': 'BA',
    'Morocco': 'MA',
    'South Africa': 'ZA',
    'Curaçao': 'CW',
    'Japan': 'JP',
    'Senegal': 'SN',
    'Cape Verde Islands': 'CV',
    'Egypt': 'EG',
    'Croatia': 'HR',
    'Congo DR': 'CD',
    'Algeria': 'DZ',
  };
  
  function countryCodeToFlag(code: string) {
    return code
      .toUpperCase()
      .replace(/./g, (char) =>
        String.fromCodePoint(127397 + char.charCodeAt(0))
      );
  }
  
  function getFlag(country: string) {
    const code = countryCodeMap[country];
    return code ? countryCodeToFlag(code) : '🏳️';
  }


function getMatchOutcome(
  match: Match,
  prediction: Prediction | undefined,
  isSaved: boolean
): MatchOutcome | null {
  if (!isSaved || !prediction) return null;

  if (
    match.status !== 'FINISHED' ||
    match.home_score === null ||
    match.away_score === null
  ) {
    return 'pending';
  }

  const { points } = calculatePoints(
    prediction.pred_home,
    prediction.pred_away,
    match.home_score,
    match.away_score
  );

  return points > 0 ? 'won' : 'lost';
}

function MatchOutcomeBadge({ outcome }: { outcome: MatchOutcome }) {
  if (outcome === 'pending') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e8ddc7] bg-[#fbf7ef] px-3 py-1.5 text-[12px] font-medium text-[#8a7352]">
        <Clock className="h-3.5 w-3.5" strokeWidth={1.8} />
        En attente
      </span>
    );
  }

  if (outcome === 'won') {
    return (
      <span className="inline-flex items-center rounded-full border border-[#cfe3d5] bg-[#eff8f2] px-3 py-1.5 text-[12px] font-medium text-[#35624a]">
        Pronostic gagné
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full border border-[#ecd7d0] bg-[#fcf4f1] px-3 py-1.5 text-[12px] font-medium text-[#8a5649]">
      Pronostic perdu
    </span>
  );
}

function ScoreFinalBadge({
  homeScore,
  awayScore,
  outcome,
}: {
  homeScore: number;
  awayScore: number;
  outcome: MatchOutcome | null;
}) {
  if (outcome === 'won') {
    return (
      <div className="mb-3 flex items-center justify-between rounded-full border border-[#cfe3d5] bg-[#eff8f2] px-4 py-3">
        <span className="text-[12px] font-medium text-[#35624a]">Score final</span>
        <span className="text-[20px] font-semibold tabular-nums tracking-tight text-[#35624a]">
          {homeScore} – {awayScore}
        </span>
      </div>
    );
  }

  if (outcome === 'lost') {
    return (
      <div className="mb-3 flex items-center justify-between rounded-full border border-[#ecd7d0] bg-[#fcf4f1] px-4 py-3">
        <span className="text-[12px] font-medium text-[#8a5649]">Score final</span>
        <span className="text-[20px] font-semibold tabular-nums tracking-tight text-[#8a5649]">
          {homeScore} – {awayScore}
        </span>
      </div>
    );
  }

  return (
    <div className="mb-3 flex items-center justify-between rounded-full border border-[#e8ddc7] bg-[#fbf7ef] px-4 py-3">
      <span className="text-[12px] font-medium text-[#8a7352]">Score final</span>
      <span className="text-[20px] font-semibold tabular-nums tracking-tight text-[#8a7352]">
        {homeScore} – {awayScore}
      </span>
    </div>
  );
}

function MatchCard({
  match,
  prediction,
  isSaved,
  submitting,
  onChange,
  onSubmit,
}: {
  match: Match;
  prediction: Prediction | undefined;
  isSaved: boolean;
  submitting: boolean;
  onChange: (matchId: number, home: number, away: number) => void;
  onSubmit: (matchId: number) => void;
}) {
  const isFinished = match.status === 'FINISHED';
  const outcome = getMatchOutcome(match, prediction, isSaved);

  return (
    <article className={cardClass}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-[#9b9488]">
            {new Date(match.kickoff_at).toLocaleString('fr-FR', {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
          {match.stage && (
            <p className="mt-1 text-[12px] text-[#8d867b]">{match.stage}</p>
          )}
        </div>

        {outcome && (
          <div className="shrink-0">
            <MatchOutcomeBadge outcome={outcome} />
          </div>
        )}
      </div>

      <div className="mb-4 rounded-2xl border border-[#f0ebe3] bg-[#fcfbf8] px-4 py-4">
        <div className="flex items-center gap-3">
          <p className="flex flex-1 items-center gap-2 text-[16px] font-semibold leading-snug text-[#0f172a]">
            <span className="text-[20px] leading-none">{getFlag(match.home_team)}</span>
            <span>{match.home_team}</span>
          </p>

          <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#a39b8f] shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            vs
          </span>

          <p className="flex flex-1 items-center justify-end gap-2 text-right text-[16px] font-semibold leading-snug text-[#0f172a]">
            <span>{match.away_team}</span>
            <span className="text-[20px] leading-none">{getFlag(match.away_team)}</span>
          </p>
        </div>
      </div>

      {isFinished && match.home_score !== null && match.away_score !== null && (
        <ScoreFinalBadge
          homeScore={match.home_score}
          awayScore={match.away_score}
          outcome={outcome}
        />
      )}

      {isSaved && prediction && (
        <div className="mb-3 rounded-xl border border-[#e6e1d8] bg-[#fcfbf8] px-4 py-3.5">
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9b9488]">
            Votre pronostic
          </p>
          <p className="text-[18px] font-semibold tabular-nums tracking-tight text-[#374151]">
            {prediction.pred_home}
            <span className="mx-2 text-[#c7c2b8]">–</span>
            {prediction.pred_away}
          </p>
        </div>
      )}

      {!isSaved && !isFinished && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-2 block text-[12px] font-semibold uppercase tracking-[0.06em] text-[#7e7669]">
                Domicile
              </label>
              <input
                type="number"
                min="0"
                max="10"
                value={prediction?.pred_home ?? ''}
                onChange={(e) =>
                  onChange(
                    match.id,
                    e.target.value === '' ? 0 : parseInt(e.target.value) || 0,
                    prediction?.pred_away ?? 0
                  )
                }
                className={inputClass}
                placeholder="—"
              />
            </div>
            <div>
              <label className="mb-2 block text-[12px] font-semibold uppercase tracking-[0.06em] text-[#7e7669]">
                Extérieur
              </label>
              <input
                type="number"
                min="0"
                max="10"
                value={prediction?.pred_away ?? ''}
                onChange={(e) =>
                  onChange(
                    match.id,
                    prediction?.pred_home ?? 0,
                    e.target.value === '' ? 0 : parseInt(e.target.value) || 0
                  )
                }
                className={inputClass}
                placeholder="—"
              />
            </div>
          </div>

          <button
            onClick={() => onSubmit(match.id)}
            disabled={submitting || prediction === undefined}
            className="w-full rounded-2xl bg-[#2563eb] px-4 py-3 text-[15px] font-semibold text-white shadow-[0_10px_30px_rgba(37,99,235,0.20)] transition-all duration-200 hover:bg-[#1d4ed8] hover:shadow-[0_14px_34px_rgba(37,99,235,0.24)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {submitting ? 'Enregistrement...' : 'Enregistrer mon pronostic'}
          </button>
        </div>
      )}
    </article>
  );
}

export default function PredictionsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [matches, setMatches] = useState<Match[]>([]);
  const [predictions, setPredictions] = useState<Map<number, Prediction>>(
    new Map()
  );
  const [savedMatchIds, setSavedMatchIds] = useState<Set<number>>(new Set());
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [submittingMatchId, setSubmittingMatchId] = useState<number | null>(
    null
  );

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;

    fetch(`/api/profiles?userId=${user.id}`).then((response) => {
      if (response.status === 404) {
        router.push('/auth/complete-profile');
      }
    });

    fetchMatches();
    fetchUserPredictions();
  }, [user, router]);

  const fetchMatches = async () => {
    try {
      const response = await fetch('/api/matches');
      if (!response.ok) throw new Error('Failed to fetch matches');
      const data = await response.json();
      setMatches(data as Match[]);
    } catch (err) {
      console.error('Error fetching matches:', err);
    } finally {
      setLoadingMatches(false);
    }
  };

  const fetchUserPredictions = async () => {
    if (!user) return;

    try {
      const response = await fetch(`/api/predictions?userId=${user.id}`);
      if (!response.ok) throw new Error('Failed to fetch predictions');
      const data = await response.json();

      const predMap = new Map<number, Prediction>();
      const savedIds = new Set<number>();
      data.forEach((pred: Prediction) => {
        predMap.set(pred.match_id, {
          match_id: pred.match_id,
          pred_home: pred.pred_home,
          pred_away: pred.pred_away,
          points_awarded: pred.points_awarded,
        });
        savedIds.add(pred.match_id);
      });
      setPredictions(predMap);
      setSavedMatchIds(savedIds);
    } catch (err) {
      console.error('Error fetching predictions:', err);
    }
  };

  const handlePredictionChange = (
    matchId: number,
    home: number,
    away: number
  ) => {
    if (savedMatchIds.has(matchId)) return;

    setPredictions(
      new Map(predictions).set(matchId, {
        match_id: matchId,
        pred_home: home,
        pred_away: away,
      })
    );
  };

  const handleSubmit = async (matchId: number) => {
    if (!user) return;

    const prediction = predictions.get(matchId);
    if (!prediction || savedMatchIds.has(matchId)) return;

    setSubmittingMatchId(matchId);
    try {
      const response = await fetch('/api/predictions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          matchId,
          predHome: prediction.pred_home,
          predAway: prediction.pred_away,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Échec de l'enregistrement du pronostic");
      }

      setSavedMatchIds((prev) => new Set(prev).add(matchId));
    } catch (err) {
      console.error('Error submitting prediction:', err);
      alert(
        err instanceof Error
          ? err.message
          : "Erreur lors de l'enregistrement du pronostic"
      );
    } finally {
      setSubmittingMatchId(null);
    }
  };

  if (!user || loading) {
    return (
      <div className="mx-auto max-w-5xl px-5 py-8">
        <p className="text-[14px] text-[#7e7669]">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8">
      <header className="mb-8 rounded-3xl border border-[rgba(15,23,42,0.06)] bg-white/80 px-6 py-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] backdrop-blur">
        <h1 className="text-[22px] font-semibold tracking-tight text-[#0f172a]">
          Pronostics
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-7 text-[#64748b]">
          Saisissez vos scores avant le coup d&apos;envoi de chaque match et
          retrouvez facilement vos pronostics enregistrés.
        </p>
      </header>

      {loadingMatches ? (
        <p className="text-[14px] text-[#7e7669]">Chargement des matchs...</p>
      ) : matches.length === 0 ? (
        <div className="rounded-2xl border border-[#ece7df] bg-white px-5 py-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <p className="text-[15px] text-[#6b7280]">Aucun match disponible.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {matches.map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              prediction={predictions.get(match.id)}
              isSaved={savedMatchIds.has(match.id)}
              submitting={submittingMatchId === match.id}
              onChange={handlePredictionChange}
              onSubmit={handleSubmit}
            />
          ))}
        </div>
      )}
    </div>
  );
}