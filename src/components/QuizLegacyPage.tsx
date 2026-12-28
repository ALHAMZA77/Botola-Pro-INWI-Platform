import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Crown, HelpCircle, Trophy } from 'lucide-react';
import { CLUB_HERITAGE_PROFILES } from '../data/botolaClubHeritage';
import { QUIZ_MEDIA } from '../data/botolaQuizData';
import { BotolaData, SquadsData, Team } from '../types/botola';
import { BotolaQuizView } from './BotolaQuizView';
import { BotolaLegacyView } from './BotolaLegacyView';
import { BotolaFantasyView } from './BotolaFantasyView';
import { LegacyClubDetailPage } from './LegacyClubDetailPage';

export type QuizLegacyTab = 'quiz' | 'legacy' | 'fantasy';

interface QuizLegacyPageProps {
  data: BotolaData;
  squads: SquadsData | null;
  teamByCode: Record<string, Team>;
  initialTab?: QuizLegacyTab;
  onBackToProgramme: () => void;
  onOpenClubSheet: (clubCode: string) => void;
}

function readClubFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw.startsWith('/legacy/')) return null;
  const code = decodeURIComponent(raw.slice('/legacy/'.length).split('?')[0]);
  return CLUB_HERITAGE_PROFILES.some((c) => c.code === code) ? code : null;
}

export function QuizLegacyPage({
  data,
  squads,
  teamByCode,
  initialTab,
  onBackToProgramme,
  onOpenClubSheet,
}: QuizLegacyPageProps) {
  const [selectedLegacyClubCode, setSelectedLegacyClubCode] = useState<string | null>(() =>
    readClubFromHash(),
  );
  const [activeTab, setActiveTab] = useState<QuizLegacyTab>(() => {
    if (readClubFromHash()) return 'legacy';
    if (initialTab) return initialTab;
    const h = typeof window !== 'undefined' ? window.location.hash : '';
    if (h.startsWith('#/fantasy')) return 'fantasy';
    if (h.startsWith('#/legacy')) return 'legacy';
    return 'quiz';
  });

  useEffect(() => {
    const syncFromHash = () => {
      const clubCode = readClubFromHash();
      if (clubCode) {
        setActiveTab('legacy');
        setSelectedLegacyClubCode(clubCode);
      } else {
        setSelectedLegacyClubCode(null);
      }
    };
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const selectedLegacyClub = useMemo(
    () =>
      selectedLegacyClubCode
        ? CLUB_HERITAGE_PROFILES.find((c) => c.code === selectedLegacyClubCode) ?? null
        : null,
    [selectedLegacyClubCode],
  );

  const openLegacyClubPage = (code: string) => {
    setActiveTab('legacy');
    setSelectedLegacyClubCode(code);
    const targetHash = `#/legacy/${encodeURIComponent(code)}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeLegacyClubPage = () => {
    setSelectedLegacyClubCode(null);
    if (window.location.hash !== '#/legacy') {
      window.location.hash = '#/legacy';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const switchTab = (tab: QuizLegacyTab) => {
    setSelectedLegacyClubCode(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Dedicated full-page club legacy profile (blended club color + purple + violet)
  if (activeTab === 'legacy' && selectedLegacyClub) {
    return (
      <LegacyClubDetailPage
        club={selectedLegacyClub}
        team={teamByCode[selectedLegacyClub.code]}
        teamByCode={teamByCode}
        squads={squads}
        onBack={closeLegacyClubPage}
        onSelectClub={openLegacyClubPage}
        onOpenClubSheet={onOpenClubSheet}
      />
    );
  }

  return (
    <div id="quiz-legacy-top" className="relative pb-20">
      {/* Unified Editorial Hero Matching Botola Pro Dark Plum/Violet/Gold System */}
      <section className="relative overflow-hidden border-b border-[rgba(178,143,255,0.18)] pb-8 pt-8 sm:pb-10 sm:pt-12">
        <img
          src={QUIZ_MEDIA.heroStadium}
          alt="Moroccan stadium twilight panorama under floodlights"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="zellige-pattern pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0d0718]/80 via-[#120921]/82 to-[#0d0718]" />

        <div className="relative mx-auto w-[min(1240px,calc(100%-24px))] sm:w-[min(1240px,calc(100%-48px))]">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackToProgramme}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-[rgba(196,181,253,0.28)] bg-[rgba(31,18,56,0.72)] px-4 text-[12px] font-semibold text-[#d8c8ff] backdrop-blur-md transition hover:border-[#e8c87a]/60 hover:text-[#e8c87a]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to 2027/28 Programme</span>
            </button>
            <span className="text-[11.5px] font-medium text-[#c4b5fd]">
              Quiz · Historical Archive · Botola Fantasy 2027/28
            </span>
          </div>

          <div className="max-w-[780px]">
            <h1 className="font-[var(--font-display)] text-[clamp(38px,6.2vw,72px)] font-extrabold leading-[0.98] tracking-[-0.025em] text-[#f6f2ff]">
              QUIZ &amp;{' '}
              <span className="bg-gradient-to-r from-[#f5dfa2] via-[#e8c87a] to-[#c4b5fd] bg-clip-text text-transparent">
                LEGACY
              </span>
            </h1>
            <p className="mt-3 max-w-[640px] text-[15px] leading-[1.6] text-[#d8c8ff] sm:text-[16.5px]">
              {activeTab === 'quiz'
                ? 'Test your mastery of Moroccan football across 12 verified categories — clubs, champions, stadiums, CAF glory, legends, and records.'
                : activeTab === 'legacy'
                  ? 'Explore verified histories for all 16 Botola Pro 2027/28 clubs, every national champion since 1956/57, and the interactive timeline of Moroccan football.'
                  : 'Build your 15-player dream squad within 100M credits, compete in global and private leagues, play chips, and rule Botola Pro 2027/28.'}
            </p>
          </div>

          {/* Primary Three-Tab Switcher */}
          <div
            role="tablist"
            aria-label="Quiz, Legacy, and Fantasy sections"
            className="mt-7 grid w-full max-w-[660px] grid-cols-3 gap-1.5 rounded-[14px] border border-[rgba(196,181,253,0.28)] bg-[rgba(13,7,24,0.82)] p-1.5 backdrop-blur-md"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'quiz'}
              onClick={() => switchTab('quiz')}
              className={`flex min-h-[46px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] px-2.5 text-[11.5px] font-extrabold tracking-[0.04em] transition sm:gap-2 sm:px-4 sm:text-[13px] ${
                activeTab === 'quiz'
                  ? 'bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-white shadow-[0_8px_22px_rgba(124,58,237,0.45)]'
                  : 'text-[#cbbde4] hover:text-white'
              }`}
            >
              <HelpCircle className="h-4 w-4 shrink-0 text-[#e8c87a]" />
              <span className="truncate">QUIZ</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'legacy'}
              onClick={() => switchTab('legacy')}
              className={`flex min-h-[46px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] px-2.5 text-[11.5px] font-extrabold tracking-[0.04em] transition sm:gap-2 sm:px-4 sm:text-[13px] ${
                activeTab === 'legacy'
                  ? 'bg-gradient-to-r from-[#e8c87a] to-[#c99b3b] text-[#160a2e] shadow-[0_8px_22px_rgba(232,200,122,0.35)]'
                  : 'text-[#cbbde4] hover:text-white'
              }`}
            >
              <Crown className="h-4 w-4 shrink-0" />
              <span className="truncate">LEGACY</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'fantasy'}
              onClick={() => switchTab('fantasy')}
              className={`flex min-h-[46px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] px-2.5 text-[11.5px] font-extrabold tracking-[0.04em] transition sm:gap-2 sm:px-4 sm:text-[13px] ${
                activeTab === 'fantasy'
                  ? 'bg-gradient-to-r from-[#6d28d9] via-[#7c3aed] to-[#e8c87a] text-white shadow-[0_8px_22px_rgba(124,58,237,0.45)]'
                  : 'text-[#cbbde4] hover:text-white'
              }`}
            >
              <Trophy className="h-4 w-4 shrink-0 text-[#f5dfa2]" />
              <span className="truncate">FANTASY</span>
            </button>
          </div>
        </div>
      </section>

      {/* Active Tab View */}
      {activeTab === 'quiz' ? (
        <BotolaQuizView teamByCode={teamByCode} onSwitchToLegacy={() => switchTab('legacy')} />
      ) : activeTab === 'legacy' ? (
        <BotolaLegacyView
          teamByCode={teamByCode}
          squads={squads}
          onOpenClubSheet={onOpenClubSheet}
          onSelectClubPage={openLegacyClubPage}
        />
      ) : (
        <BotolaFantasyView data={data} squads={squads} teamByCode={teamByCode} />
      )}
    </div>
  );
}
