import { useCallback, useEffect, useMemo, useState } from 'react';
import { BotolaData, Match, ResultsMap, SquadsData, Team } from '../types/botola';
import { computeRoundMeta } from '../utils/format';
import { AppPage, Header } from './Header';
import { HeroSection } from './HeroSection';
import { ScheduleSection } from './ScheduleSection';
import { ClassementSection } from './ClassementSection';
import { CalendarSection } from './CalendarSection';
import { ClubsSection } from './ClubsSection';
import { OfficialsSection } from './OfficialsSection';
import { NotesSection } from './NotesSection';
import { NewsPage } from './NewsPage';
import { QuizLegacyPage } from './QuizLegacyPage';
import { AccountPage } from './AccountPage';
import { Footer } from './Footer';
import { MatchSheetModal } from './MatchSheetModal';
import { ClubModalTab, ClubSquadModal } from './ClubSquadModal';
import { MobileBottomNav } from './MobileBottomNav';

const RESULTS_KEY = 'botola_2027_28_results_v1';

interface BotolaPro1AppProps {
  currentPage: AppPage;
  onNavigatePage: (page: AppPage) => void;
  onOpenPro2: () => void;
}

function loadSavedResults(): ResultsMap {
  try {
    const raw = window.localStorage.getItem(RESULTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as ResultsMap) : {};
  } catch {
    return {};
  }
}

export function BotolaPro1App({
  currentPage,
  onNavigatePage,
  onOpenPro2,
}: BotolaPro1AppProps) {
  const [data, setData] = useState<BotolaData | null>(null);
  const [squads, setSquads] = useState<SquadsData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedClub, setSelectedClub] = useState<string>('all');
  const [selectedRound, setSelectedRound] = useState<string>('1');
  const [savedResults, setSavedResults] = useState<ResultsMap>(loadSavedResults);
  const [activeMatchSheet, setActiveMatchSheet] = useState<{
    match: Match;
    tab: 'xi' | 'squads';
  } | null>(null);
  const [activeClubSheet, setActiveClubSheet] = useState<{
    code: string;
    tab: ClubModalTab;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch('/assets/aistudio/fixtures_2027_28.json').then((r) => {
        if (!r.ok) throw new Error('Unable to load Botola Pro 2027/28 fixtures.');
        return r.json() as Promise<BotolaData>;
      }),
      fetch('/assets/aistudio/squads_6c63ea5b.json')
        .then((r) => (r.ok ? (r.json() as Promise<SquadsData>) : null))
        .catch(() => null),
    ])
      .then(([fixturesData, squadsData]) => {
        if (cancelled) return;
        setData(fixturesData);
        setSquads(squadsData);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const rounds = useMemo(() => {
    if (!data) return [];
    return [...new Set(data.matches.map((m) => m.round))].sort((a, b) => a - b);
  }, [data]);

  const roundMeta = useMemo(() => (data ? computeRoundMeta(data.matches) : {}), [data]);

  const teamByName = useMemo<Record<string, Team>>(() => {
    if (!data) return {};
    return Object.fromEntries(data.teams.map((t) => [t.name, t]));
  }, [data]);

  const teamByCode = useMemo<Record<string, Team>>(() => {
    if (!data) return {};
    return Object.fromEntries(data.teams.map((t) => [t.code, t]));
  }, [data]);

  const handleUpdateScore = useCallback((key: string, homeGoals: string, awayGoals: string) => {
    setSavedResults((prev) => {
      const next = { ...prev };
      if (homeGoals === '' && awayGoals === '') {
        delete next[key];
      } else {
        const hg = parseInt(homeGoals, 10);
        const ag = parseInt(awayGoals, 10);
        if (!Number.isNaN(hg) && !Number.isNaN(ag) && hg >= 0 && ag >= 0) {
          next[key] = [hg, ag];
        }
      }
      try {
        window.localStorage.setItem(RESULTS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const handleClearResults = useCallback(() => {
    setSavedResults({});
    try {
      window.localStorage.removeItem(RESULTS_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleJumpToRound = useCallback(
    (round: number) => {
      setSelectedRound(String(round));
      setSelectedClub('all');
      onNavigatePage('schedule');
    },
    [onNavigatePage],
  );

  const handleSelectClubFixtures = useCallback(
    (clubName: string) => {
      setSelectedClub(clubName);
      setSelectedRound('all');
      onNavigatePage('schedule');
    },
    [onNavigatePage],
  );

  if (error) {
    return (
      <div className="bp1-shell ambient-bg flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <h1 className="text-2xl font-bold text-[#f6f2ff]">Unable to load Botola Pro</h1>
        <p className="mt-2 text-sm text-[#b1a3cc]">{error}</p>
        <button
          type="button"
          onClick={onOpenPro2}
          className="mt-5 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
        >
          Open Botola Pro 2
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bp1-shell ambient-bg flex min-h-screen items-center justify-center text-sm font-semibold text-[#d8c8ff]">
        Loading Botola Pro Inwi 2027/28…
      </div>
    );
  }

  return (
    <div className="bp1-shell ambient-bg flex min-h-screen flex-col pb-[72px] lg:pb-0">
      <Header
        currentPage={currentPage}
        onNavigatePage={onNavigatePage}
        onOpenPro2={onOpenPro2}
        teamByCode={teamByCode}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HeroSection
            data={data}
            teamByName={teamByName}
            onOpenMatchSheet={(match, tab) => setActiveMatchSheet({ match, tab })}
            onOpenClubSheet={(code, tab = 'formation') => setActiveClubSheet({ code, tab })}
            onNavigatePage={onNavigatePage}
            onOpenPro2={onOpenPro2}
          />
        )}

        {currentPage === 'schedule' && (
          <ScheduleSection
            data={data}
            rounds={rounds}
            roundMeta={roundMeta}
            teamByName={teamByName}
            selectedClub={selectedClub}
            selectedRound={selectedRound}
            onChangeClub={setSelectedClub}
            onChangeRound={setSelectedRound}
            onOpenMatchSheet={(match, tab) => setActiveMatchSheet({ match, tab })}
          />
        )}

        {currentPage === 'classement' && (
          <ClassementSection
            data={data}
            squads={squads}
            rounds={rounds}
            roundMeta={roundMeta}
            teamByName={teamByName}
            teamByCode={teamByCode}
            savedResults={savedResults}
            onUpdateScore={handleUpdateScore}
            onClearResults={handleClearResults}
          />
        )}

        {currentPage === 'calendar' && (
          <CalendarSection
            data={data}
            teamByName={teamByName}
            onJumpToRound={handleJumpToRound}
          />
        )}

        {currentPage === 'clubs' && (
          <ClubsSection
            data={data}
            squads={squads}
            onSelectClubFixtures={handleSelectClubFixtures}
            onOpenClubSheet={(code, tab = 'formation') => setActiveClubSheet({ code, tab })}
          />
        )}

        {currentPage === 'news' && (
          <NewsPage
            data={data}
            squads={squads}
            teamByCode={teamByCode}
            onNavigatePage={onNavigatePage}
            onJumpToRound={handleJumpToRound}
            onOpenClubSheet={(code) => setActiveClubSheet({ code, tab: 'formation' })}
          />
        )}

        {currentPage === 'officials' && <OfficialsSection data={data} />}

        {currentPage === 'notes' && <NotesSection data={data} />}

        {currentPage === 'legacy' && (
          <QuizLegacyPage
            data={data}
            squads={squads}
            teamByCode={teamByCode}
            onBackToProgramme={() => onNavigatePage('home')}
            onOpenClubSheet={(code) => setActiveClubSheet({ code, tab: 'formation' })}
          />
        )}

        {currentPage === 'account' && (
          <AccountPage
            data={data}
            teamByCode={teamByCode}
            onNavigatePage={onNavigatePage}
          />
        )}
      </main>

      <Footer
        sourceFile={data.meta.sourceFile}
        onNavigatePage={onNavigatePage}
        onOpenPro2={onOpenPro2}
      />

      {activeMatchSheet && (
        <MatchSheetModal
          match={activeMatchSheet.match}
          tab={activeMatchSheet.tab}
          onChangeTab={(tab) =>
            setActiveMatchSheet((prev) => (prev ? { ...prev, tab } : null))
          }
          onClose={() => setActiveMatchSheet(null)}
          teamByCode={teamByCode}
          squads={squads}
        />
      )}

      {activeClubSheet && (
        <ClubSquadModal
          teams={data.teams}
          squads={squads}
          selectedClubCode={activeClubSheet.code}
          initialTab={activeClubSheet.tab}
          onSelectClubCode={(code) =>
            setActiveClubSheet((prev) => (prev ? { ...prev, code } : null))
          }
          onSelectClubFixtures={(clubName) => {
            setActiveClubSheet(null);
            handleSelectClubFixtures(clubName);
          }}
          onClose={() => setActiveClubSheet(null)}
        />
      )}
      <MobileBottomNav
        currentPage={currentPage}
        onNavigatePage={onNavigatePage}
        onOpenPro2={onOpenPro2}
      />
    </div>
  );
}
