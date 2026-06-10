'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';

interface LeaderboardEntry {
  id: string;
  username: string;
  total_points: number;
  predictions_count: number;
}

function getRankBadge(index: number) {
  if (index === 0) {
    return (
      <span className="inline-flex min-w-[42px] items-center justify-center rounded-full border border-[#ead9b3] bg-[#fbf6e8] px-2.5 py-1 text-[12px] font-semibold text-[#9a6b16]">
        🥇
      </span>
    );
  }

  if (index === 1) {
    return (
      <span className="inline-flex min-w-[42px] items-center justify-center rounded-full border border-[#dfe3e8] bg-[#f6f7f8] px-2.5 py-1 text-[12px] font-semibold text-[#667085]">
        🥈
      </span>
    );
  }

  if (index === 2) {
    return (
      <span className="inline-flex min-w-[42px] items-center justify-center rounded-full border border-[#ead8cf] bg-[#faf3ef] px-2.5 py-1 text-[12px] font-semibold text-[#9a5b3f]">
        🥉
      </span>
    );
  }

  return (
    <span className="inline-flex min-w-[42px] items-center justify-center rounded-full border border-[#e6e1d8] bg-[#fcfbf8] px-2.5 py-1 text-[12px] font-medium text-[#6b7280]">
      #{index + 1}
    </span>
  );
}

export default function LeaderboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      fetchLeaderboard();
    }
  }, [user]);

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch('/api/leaderboard');
      if (!response.ok) throw new Error('Failed to fetch leaderboard');
      const data = await response.json();
      setLeaderboard(data);
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
    } finally {
      setLoadingData(false);
    }
  };

  if (!user || loading) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-8">
        <p className="text-[13px] text-[#7e7669]">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8">
      <header className="mb-8 rounded-3xl border border-[#ece7df] bg-[#fcfbf8] px-5 py-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        <h1 className="text-[24px] font-semibold tracking-tight text-[#1f2937]">
          Classement
        </h1>
        <p className="mt-1.5 max-w-2xl text-[14px] leading-6 text-[#6b7280]">
          Suivez les meilleurs scores, comparez vos performances et voyez où vous
          vous situez parmi les participants.
        </p>
      </header>

      {loadingData ? (
        <p className="text-[13px] text-[#7e7669]">Chargement du classement...</p>
      ) : leaderboard.length === 0 ? (
        <div className="rounded-2xl border border-[#ece7df] bg-white px-5 py-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <p className="text-[14px] text-[#6b7280]">
            Aucun pronostic pour le moment. Commencez à pronostiquer.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-[#e8e5df] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.04)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead>
                <tr className="border-b border-[#efeae3] bg-[#fcfbf8]">
                  <th className="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8d867b]">
                    Rang
                  </th>
                  <th className="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8d867b]">
                    Pseudo
                  </th>
                  <th className="px-6 py-4 text-center text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8d867b]">
                    Pronostics
                  </th>
                  <th className="px-6 py-4 text-right text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8d867b]">
                    Points
                  </th>
                </tr>
              </thead>

              <tbody>
                {leaderboard.map((entry, index) => {
                  const isCurrentUser = entry.id === user?.id;

                  return (
                    <tr
                      key={entry.id}
                      className={`border-b border-[#f3efe8] transition-colors last:border-b-0 ${
                        isCurrentUser ? 'bg-[#f3f7fb]' : 'hover:bg-[#fcfbf8]'
                      }`}
                    >
                      <td className="px-6 py-4 align-middle">
                        {getRankBadge(index)}
                      </td>

                      <td className="px-6 py-4 align-middle">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[15px] font-semibold ${
                              isCurrentUser ? 'text-[#2f516f]' : 'text-[#1f2937]'
                            }`}
                          >
                            {entry.username}
                          </span>
                          {isCurrentUser && (
                            <span className="inline-flex items-center rounded-full border border-[#cfdbe7] bg-white px-2 py-0.5 text-[11px] font-medium text-[#4f6579]">
                              Vous
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-center align-middle">
                        <span className="text-[14px] font-medium tabular-nums text-[#6b7280]">
                          {entry.predictions_count}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right align-middle">
                        <span
                          className={`text-[18px] font-semibold tabular-nums tracking-tight ${
                            isCurrentUser ? 'text-[#4f6579]' : 'text-[#8a6a2f]'
                          }`}
                        >
                          {entry.total_points}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}