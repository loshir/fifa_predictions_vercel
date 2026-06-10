'use client';

import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabase';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { LogOut, Trophy, ChevronDown } from 'lucide-react';

function getInitials(name: string | null) {
  if (!name) return '?';
  return name.slice(0, 2).toUpperCase();
}

function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const active = pathname === href;

  return (
    <Link
      href={href}
      className={`text-[13px] transition-colors ${
        active
          ? 'font-medium text-[#2563eb]'
          : 'text-[#71717a] hover:text-[#3f3f46]'
      }`}
    >
      {children}
    </Link>
  );
}

export default function Navigation() {
  const { user, username, loading } = useAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    await supabase.auth.signOut();
    router.push('/');
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-[rgba(39,39,42,0.08)] bg-[#f3f3f1]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-12 max-w-5xl items-center justify-between px-5">
        <Link
          href="/"
          className="flex items-center gap-2 text-[13px] font-medium tracking-tight text-[#3f3f46]"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-md border border-[rgba(39,39,42,0.09)] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <Trophy className="h-3.5 w-3.5 text-[#a1a1aa]" strokeWidth={1.75} />
          </span>
          Accueil
        </Link>

        <div className="flex items-center gap-5">
          {!loading && user ? (
            <>
              <NavLink href="/predictions">Pronostics</NavLink>
              <NavLink href="/leaderboard">Classement</NavLink>

              <div className="relative ml-0.5" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((open) => !open)}
                  className="flex items-center gap-1 rounded-md py-1 pl-1 pr-1.5 text-[#71717a] transition-colors hover:bg-[rgba(39,39,42,0.04)] hover:text-[#3f3f46]"
                  aria-expanded={menuOpen}
                  aria-haspopup="true"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[rgba(39,39,42,0.08)] bg-white text-[10px] font-medium text-[#52525b]">
                    {getInitials(username)}
                  </span>
                  <ChevronDown
                    className={`h-3 w-3 text-[#a1a1aa] transition-transform ${menuOpen ? 'rotate-180' : ''}`}
                    strokeWidth={2}
                  />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-[calc(100%+4px)] w-44 overflow-hidden rounded-lg border border-[rgba(39,39,42,0.09)] bg-white py-1 shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
                    <div className="border-b border-[rgba(39,39,42,0.06)] px-3 py-2">
                      <p className="truncate text-[13px] font-medium text-[#27272a]">
                        {username}
                      </p>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] text-[#71717a] transition-colors hover:bg-[#f4f4f2] hover:text-[#3f3f46]"
                    >
                      <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Déconnexion
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            !loading && (
              <>
                <NavLink href="/auth/login">Connexion</NavLink>
                <Link
                  href="/auth/signup"
                  className="rounded-md bg-[#2563eb] px-3 py-1.5 text-[13px] font-medium text-white shadow-[0_1px_2px_rgba(37,99,235,0.2)] transition-colors hover:bg-[#1d4ed8]"
                >
                  S&apos;inscrire
                </Link>
              </>
            )
          )}
        </div>
      </div>
    </nav>
  );
}
