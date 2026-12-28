import { useCallback, useEffect, useState } from 'react';
import { BotolaPro1App } from './components/BotolaPro1App';
import type { AppPage } from './components/Header';
import { Bp2Header } from './components/bp2/Bp2Header';
import { Bp2Footer } from './components/bp2/Bp2Footer';
import { Bp2MobileBottomNav } from './components/bp2/Bp2MobileBottomNav';
import { Bp2SearchModal } from './components/bp2/Bp2SearchModal';
import { Bp2Home } from './components/bp2/Bp2Home';
import { Bp2ClubProfile, Bp2Clubs } from './components/bp2/Bp2Clubs';
import { Bp2Fixtures } from './components/bp2/Bp2Fixtures';
import { Bp2Classement } from './components/bp2/Bp2Classement';
import { Bp2Calendar } from './components/bp2/Bp2Calendar';
import { Bp2Venues } from './components/bp2/Bp2Venues';
import { Bp2About } from './components/bp2/Bp2About';
import type { Bp2Route } from './types/botola2';

type UnifiedRoute =
  | { league: 'pro1'; page: AppPage }
  | { league: 'pro2'; sub: Bp2Route };

const parseUnifiedHash = (hash: string): UnifiedRoute => {
  const cleaned = hash.replace(/^#/, '') || '/';
  const [rawPath, queryStr] = cleaned.split('?');
  const path = rawPath.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(queryStr || '');

  // Botola Pro 2 routes under #/pro2/*
  if (path === '/pro2' || path.startsWith('/pro2/')) {
    const subPath = path === '/pro2' ? '/' : path.slice('/pro2'.length);

    if (subPath === '/' || subPath === '/home' || subPath === '/overview') {
      return { league: 'pro2', sub: { page: 'home' } };
    }
    if (subPath === '/clubs') {
      return { league: 'pro2', sub: { page: 'clubs' } };
    }
    if (subPath.startsWith('/clubs/')) {
      const code = decodeURIComponent(subPath.slice('/clubs/'.length));
      return { league: 'pro2', sub: { page: 'club', code } };
    }
    if (subPath === '/fixtures' || subPath === '/schedule') {
      const roundVal = params.get('round');
      const round = roundVal ? parseInt(roundVal, 10) : undefined;
      return {
        league: 'pro2',
        sub: {
          page: 'fixtures',
          round: round && !Number.isNaN(round) ? round : undefined,
          club: params.get('club') || undefined,
          city: params.get('city') || undefined,
          stadium: params.get('stadium') || undefined,
        },
      };
    }
    if (subPath === '/classement' || subPath === '/standings') {
      return { league: 'pro2', sub: { page: 'classement' } };
    }
    if (subPath === '/calendar') {
      return { league: 'pro2', sub: { page: 'calendar' } };
    }
    if (subPath === '/venues' || subPath === '/stadiums') {
      return { league: 'pro2', sub: { page: 'venues' } };
    }
    if (subPath === '/about' || subPath === '/notes') {
      return { league: 'pro2', sub: { page: 'about' } };
    }
    return { league: 'pro2', sub: { page: 'home' } };
  }

  // Botola Pro 1 (Inwi) routes
  const pro1Map: Record<string, AppPage> = {
    '/': 'home',
    '/home': 'home',
    '/schedule': 'schedule',
    '/classement': 'classement',
    '/calendar': 'calendar',
    '/clubs': 'clubs',
    '/news': 'news',
    '/officials': 'officials',
    '/notes': 'notes',
    '/legacy': 'legacy',
    '/quiz-legacy': 'legacy',
    '/quiz': 'legacy',
    '/fantasy': 'legacy',
    '/account': 'account',
  };

  if (path.startsWith('/legacy/')) {
    return { league: 'pro1', page: 'legacy' };
  }

  return { league: 'pro1', page: pro1Map[path] ?? 'home' };
};

/**
 * Ensures any internal hash emitted by Botola Pro 2 views (e.g. #/clubs/OCK or #/fixtures?round=1)
 * stays scoped inside #/pro2/* so switching between Pro 1 and Pro 2 never collides.
 */
const normalizePro2Hash = (hash: string): string => {
  const cleaned = hash.replace(/^#/, '') || '/';
  if (cleaned === '/pro2' || cleaned.startsWith('/pro2/')) {
    return `#${cleaned}`;
  }
  if (cleaned === '/') {
    return '#/pro2';
  }
  return `#/pro2${cleaned.startsWith('/') ? '' : '/'}${cleaned}`;
};

export default function App() {
  const [route, setRoute] = useState<UnifiedRoute>(() =>
    parseUnifiedHash(typeof window !== 'undefined' ? window.location.hash : '#/'),
  );
  const [searchOpen, setSearchOpen] = useState(false);

  const pushHash = useCallback((nextHash: string) => {
    if (window.location.hash === nextHash) {
      setRoute(parseUnifiedHash(nextHash));
    } else {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigatePro1Page = useCallback(
    (page: AppPage) => {
      pushHash(page === 'home' ? '#/' : `#/${page}`);
    },
    [pushHash],
  );

  const navigatePro2 = useCallback(
    (hash: string) => {
      pushHash(normalizePro2Hash(hash));
    },
    [pushHash],
  );

  const openPro2 = useCallback(() => {
    setSearchOpen(false);
    pushHash('#/pro2');
  }, [pushHash]);

  const backToPro1 = useCallback(() => {
    setSearchOpen(false);
    pushHash('#/');
  }, [pushHash]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseUnifiedHash(window.location.hash));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (route.league !== 'pro2') return;
    const onShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, [route.league]);

  useEffect(() => {
    document.title =
      route.league === 'pro2'
        ? 'BOTOLA PRO 2 — Season 2027/2028'
        : 'Botola Pro Inwi 2027/28 — Fixture Programme';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', route.league === 'pro2' ? '#F7F2FF' : '#120921');
    }
  }, [route.league]);

  if (route.league === 'pro1') {
    return (
      <BotolaPro1App
        currentPage={route.page}
        onNavigatePage={navigatePro1Page}
        onOpenPro2={openPro2}
      />
    );
  }

  const bp2Route = route.sub;

  return (
    <div className="bp2-shell flex min-h-screen flex-col pb-[72px] text-[#201336] lg:pb-0">
      <div className="bp2-ambient-bg pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-[140px] -top-[160px] h-[520px] w-[520px] rounded-full bg-[#A78BFA] opacity-25 blur-[96px]" />
        <div className="absolute -right-[160px] top-[280px] h-[480px] w-[480px] rounded-full bg-[#7C3AED] opacity-16 blur-[100px]" />
        <div className="absolute -bottom-[240px] left-[26%] h-[560px] w-[560px] rounded-full bg-[#C4B5FD] opacity-30 blur-[100px]" />
        <svg
          className="absolute inset-0 h-full w-full opacity-75"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="bp2PitchLine" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#7C3AED" stopOpacity="0.16" />
              <stop offset="1" stopColor="#C4B5FD" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g fill="none" stroke="url(#bp2PitchLine)" strokeWidth="1">
            <circle cx="1220" cy="180" r="290" />
            <circle cx="1220" cy="180" r="180" />
            <circle cx="1220" cy="180" r="72" />
            <path d="M930 180h580M1220 -110v580" />
            <rect x="960" y="-80" width="520" height="520" rx="4" transform="rotate(12 1220 180)" />
            <path d="M-100 740L700 260M-160 860L640 380" />
          </g>
        </svg>
      </div>
      <Bp2Header
        route={bp2Route}
        onNavigate={navigatePro2}
        onOpenSearch={() => setSearchOpen(true)}
        onBackToPro1={backToPro1}
      />

      <main className="flex-1">
        {bp2Route.page === 'home' && <Bp2Home onNavigate={navigatePro2} />}
        {bp2Route.page === 'clubs' && <Bp2Clubs onNavigate={navigatePro2} />}
        {bp2Route.page === 'club' && (
          <Bp2ClubProfile code={bp2Route.code} onNavigate={navigatePro2} />
        )}
        {bp2Route.page === 'fixtures' && (
          <Bp2Fixtures
            initialRound={bp2Route.round}
            initialClub={bp2Route.club}
            initialCity={bp2Route.city}
            initialStadium={bp2Route.stadium}
            onNavigate={navigatePro2}
          />
        )}
        {bp2Route.page === 'classement' && <Bp2Classement onNavigate={navigatePro2} />}
        {bp2Route.page === 'calendar' && <Bp2Calendar onNavigate={navigatePro2} />}
        {bp2Route.page === 'venues' && <Bp2Venues onNavigate={navigatePro2} />}
        {bp2Route.page === 'about' && <Bp2About onNavigate={navigatePro2} />}
      </main>

      <Bp2Footer onNavigate={navigatePro2} onBackToPro1={backToPro1} />

      <Bp2MobileBottomNav
        route={bp2Route}
        onNavigate={navigatePro2}
        onOpenSearch={() => setSearchOpen(true)}
        onBackToPro1={backToPro1}
      />

      <Bp2SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigatePro2}
      />
    </div>
  );
}
