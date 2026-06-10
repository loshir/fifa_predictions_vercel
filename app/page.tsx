'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import {
  ArrowRight,
  BarChart3,
  Crosshair,
  Sparkles,
  Trophy,
} from 'lucide-react';

function PrimaryButton({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-[#2563eb] px-5 text-[14px] font-semibold text-white shadow-[0_10px_30px_rgba(37,99,235,0.20)] transition-all duration-200 hover:bg-[#1d4ed8] hover:shadow-[0_14px_34px_rgba(37,99,235,0.24)]"
    >
      {children}
    </Link>
  );
}

function SecondaryButton({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-[rgba(15,23,42,0.10)] bg-white/90 px-5 text-[14px] font-medium text-[#334155] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-200 hover:border-[rgba(15,23,42,0.16)] hover:bg-white hover:text-[#0f172a]"
    >
      {children}
    </Link>
  );
}

function MiniFeature({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <article className="rounded-3xl border border-[rgba(15,23,42,0.08)] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_16px_40px_rgba(15,23,42,0.05)]">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#eef4ff] text-[#2563eb]">
        {icon}
      </div>
      <h3 className="mt-5 text-[16px] font-semibold tracking-tight text-[#0f172a]">
        {title}
      </h3>
      <p className="mt-2 text-[14px] leading-6 text-[#64748b]">
        {description}
      </p>
    </article>
  );
}

export default function Home() {
  const { user, loading } = useAuth();

  const predictionsHref = user ? '/predictions' : '/auth/login';
  const leaderboardHref = user ? '/leaderboard' : '/auth/login';

  return (
    <div className="min-h-screen bg-[#f4f7fb]">
      <div className="mx-auto max-w-6xl px-5 py-6 sm:px-6 lg:px-8">
        <header className="mb-8 flex items-center justify-between rounded-3xl border border-[rgba(15,23,42,0.06)] bg-white/80 px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] backdrop-blur">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#2563eb] text-white shadow-[0_10px_24px_rgba(37,99,235,0.24)]">
              <Trophy className="h-5 w-5" strokeWidth={2} />
            </div>

            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#94a3b8]">
                Pronostics
              </p>
              <h1 className="truncate text-[18px] font-semibold tracking-tight text-[#0f172a] sm:text-[19px]">
                Coupe du Monde 2026
              </h1>
            </div>
          </div>

          <Image
            src="/fifa26logo.png"
            alt="Coupe du Monde FIFA 2026"
            width={160}
            height={64}
            className="h-12 w-auto object-contain sm:h-14"
            priority
          />
        </header>

        <main>
          <section className="grid gap-4 lg:grid-cols-[1.35fr_0.9fr]">
            <div className="relative overflow-hidden rounded-[32px] border border-[rgba(15,23,42,0.08)] bg-[linear-gradient(135deg,#ffffff_0%,#f8fbff_58%,#eef4ff_100%)] p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_24px_60px_rgba(37,99,235,0.10)] sm:p-8">
              <div className="absolute right-0 top-0 h-44 w-44 rounded-full bg-[rgba(37,99,235,0.08)] blur-3xl" />
              <div className="relative max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(37,99,235,0.12)] bg-white/70 px-3 py-1 text-[11px] font-medium text-[#2563eb]">
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
                  Concours interne
                </div>

                <h2 className="mt-5 max-w-xl text-[34px] font-semibold leading-[1.02] tracking-tight text-[#0f172a] sm:text-[42px]">
                  Faites vos pronostics avant les autres
                </h2>

                <p className="mt-4 max-w-xl text-[16px] leading-7 text-[#5b6b80]">
                  Suivez les matchs, enregistrez vos scores et comparez vos
                  résultats avec vos collègues dans une interface simple,
                  rapide et claire.
                </p>

                {!loading && (
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <PrimaryButton href={predictionsHref}>
                      Faire des pronostics
                      <ArrowRight className="h-4 w-4" strokeWidth={2} />
                    </PrimaryButton>

                    <SecondaryButton href={leaderboardHref}>
                      Voir le classement
                    </SecondaryButton>
                  </div>
                )}

                <div className="mt-8 grid max-w-lg grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-[rgba(15,23,42,0.06)] bg-white/78 px-4 py-3">
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#94a3b8]">
                      Score exact
                    </p>
                    <p className="mt-1 text-[24px] font-semibold tracking-tight text-[#0f172a]">
                      10
                      <span className="ml-1 text-[12px] font-medium text-[#94a3b8]">
                        pts
                      </span>
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[rgba(15,23,42,0.06)] bg-white/78 px-4 py-3">
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#94a3b8]">
                      Bon résultat
                    </p>
                    <p className="mt-1 text-[24px] font-semibold tracking-tight text-[#0f172a]">
                      5
                      <span className="ml-1 text-[12px] font-medium text-[#94a3b8]">
                        pts
                      </span>
                    </p>
                  </div>

                  <div className="col-span-2 rounded-2xl border border-[rgba(15,23,42,0.06)] bg-[#0f172a] px-4 py-3 text-white sm:col-span-1">
                    <p className="text-[11px] uppercase tracking-[0.12em] text-white/60">
                      Classement
                    </p>
                    <p className="mt-1 text-[15px] font-medium text-white">
                      Mise à jour en temps réel
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <MiniFeature
                icon={<Crosshair className="h-5 w-5" strokeWidth={1.9} />}
                title="Pronostics rapides"
                description="Saisissez un score en quelques secondes avant le coup d’envoi de chaque match."
              />

              <MiniFeature
                icon={<Trophy className="h-5 w-5" strokeWidth={1.9} />}
                title="Barème clair"
                description="10 points pour un score exact, 5 points pour le bon résultat."
              />

              <MiniFeature
                icon={<BarChart3 className="h-5 w-5" strokeWidth={1.9} />}
                title="Classement live"
                description="Consultez votre position et suivez la progression du classement après chaque rencontre."
              />
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}