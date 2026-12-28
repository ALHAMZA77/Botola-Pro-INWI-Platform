import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Calendar,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Info,
  MapPin,
  Search,
  Shield,
  Shirt,
  Target,
  Trophy,
} from 'lucide-react';
import {
  bp2Data,
  clubByCode,
  getMatchesForClub,
  shortClubName,
  uniqueCities,
} from '../../data/botolaPro2Data';
import { BP2_CLUB_HERITAGE } from '../../data/botolaPro2Heritage';
import { LEGACY_CHAMPIONS } from '../../data/botolaLegacy';
import { ClubMonogram, MatchCard } from './Bp2Primitives';

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(124, 58, 237, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

interface ClubsDirectoryProps {
  onNavigate: (hash: string) => void;
}

export const Bp2Clubs: React.FC<ClubsDirectoryProps> = ({ onNavigate }) => {
  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('ALL');

  const filteredClubs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bp2Data.clubs.filter((club) => {
      if (cityFilter !== 'ALL' && club.city !== cityFilter) return false;
      if (!q) return true;
      return (
        club.name.toLowerCase().includes(q) ||
        club.code.toLowerCase().includes(q) ||
        club.city.toLowerCase().includes(q) ||
        club.stadium.toLowerCase().includes(q) ||
        club.venueNotes.toLowerCase().includes(q)
      );
    });
  }, [query, cityFilter]);

  return (
    <div className="mx-auto w-[min(1240px,calc(100%-28px))] space-y-8 py-8 sm:w-[min(1240px,calc(100%-48px))] sm:py-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#C4B5FD]/55 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7C3AED]">
            Club Directory · Season 2027/2028
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[#2E1065] sm:text-5xl">
            All 16 Botola Pro 2 Clubs
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#4C3F69]">
            Select any club to open its full dedicated profile blending white, purple, violet, and
            the club’s authentic colors — complete with Botola story, honours, milestones, and all
            30 scheduled fixtures.
          </p>
        </div>
        <div className="font-mono text-xs font-semibold text-[#4C1D95]">
          Showing {filteredClubs.length} of {bp2Data.clubs.length} clubs
        </div>
      </div>

      {/* Filters */}
      <div className="bp-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7C3AED]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search club name, code, city, or stadium..."
            className="w-full rounded-xl border border-[#DDD6FE] bg-white/85 py-2.5 pl-10 pr-4 text-sm text-[#201336] outline-none transition-colors focus:border-[#7C3AED] focus:bg-white"
          />
        </div>
        <select
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          className="rounded-xl border border-[#DDD6FE] bg-white/85 px-3.5 py-2.5 text-sm font-medium text-[#201336] outline-none focus:border-[#7C3AED] focus:bg-white sm:w-56"
          aria-label="Filter clubs by city"
        >
          <option value="ALL">All cities ({uniqueCities.length})</option>
          {uniqueCities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </div>

      {/* Club Cards Grid */}
      {filteredClubs.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredClubs.map((club) => {
            const heritage = BP2_CLUB_HERITAGE[club.code];
            const accent = heritage?.primaryColor ?? '#7C3AED';
            return (
              <button
                key={club.code}
                type="button"
                onClick={() => onNavigate(`#/clubs/${club.code}`)}
                className="bp-card bp-card-hover group relative flex h-full flex-col overflow-hidden rounded-2xl text-left"
              >
                {/* Blended team-color × violet × purple top strip */}
                <span
                  aria-hidden="true"
                  className="h-1.5 w-full shrink-0"
                  style={{
                    background: `linear-gradient(90deg, ${accent} 0%, #FFFFFF 45%, #7C3AED 78%, #4C1D95 100%)`,
                  }}
                />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <ClubMonogram code={club.code} size="md" />
                    <div className="text-right">
                      <span className="block font-mono text-xs font-bold tracking-wider text-[#6D28D9]">
                        {club.code}
                      </span>
                      {heritage && (
                        <span className="font-num text-[14px] font-bold text-[#4C1D95]">
                          Est. {heritage.founded}
                        </span>
                      )}
                    </div>
                  </div>

                  <h2 className="mt-4 font-display text-[17px] font-extrabold leading-snug text-[#2E1065] group-hover:text-[#6D28D9]">
                    {shortClubName(club.name)}
                  </h2>
                  {club.name.includes('(') && (
                    <p className="mt-0.5 text-[11px] leading-snug text-[#5B4B7A]">
                      {club.name.slice(club.name.indexOf('(') + 1, -1)}
                    </p>
                  )}

                  {heritage && (
                    <p className="mt-2.5 line-clamp-2 text-[12px] leading-relaxed text-[#4C3F69]">
                      {heritage.story}
                    </p>
                  )}

                  <div className="mt-4 space-y-2 border-t border-[#EDE9FE] pt-3 text-xs text-[#5B4B7A]">
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7C3AED]" />
                      <span>
                        <span className="font-semibold text-[#201336]">{club.stadium}</span>
                        <span className="mx-1 text-[#A78BFA]">·</span>
                        {club.city}
                      </span>
                    </div>
                    {heritage && heritage.botola1Titles > 0 && (
                      <div className="text-[11px] font-bold text-[#4C1D95]">
                        {heritage.botola1Titles} Botola Pro 1{' '}
                        {heritage.botola1Titles === 1 ? 'title' : 'titles'}
                      </div>
                    )}
                  </div>

                  <div className="mt-auto flex items-center justify-between pt-4 text-xs font-bold text-[#4C1D95] group-hover:text-[#7C3AED]">
                    <span>Full profile &amp; 30 matches</span>
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="bp-card rounded-2xl p-12 text-center">
          <p className="text-sm font-bold text-[#2E1065]">No clubs match your filter.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCityFilter('ALL');
            }}
            className="mt-3 rounded-lg bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4C1D95]"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};

interface ClubProfileProps {
  code: string;
  onNavigate: (hash: string) => void;
}

export const Bp2ClubProfile: React.FC<ClubProfileProps> = ({ code, onNavigate }) => {
  const [tab, setTab] = useState<'all' | 'home' | 'away' | 'upcoming'>('all');
  const normalizedCode = code.toUpperCase();
  const club = clubByCode[normalizedCode];
  const heritage = BP2_CLUB_HERITAGE[normalizedCode];

  useEffect(() => {
    setTab('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [normalizedCode]);

  if (!club) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-extrabold text-[#2E1065]">Club Not Found</h1>
        <p className="mt-2 text-sm text-[#5B4B7A]">
          No club with code “{code}” exists in the 2027/2028 Botola Pro 2 directory.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('#/clubs')}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#6D28D9] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#4C1D95]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All 16 Clubs
        </button>
      </div>
    );
  }

  const teamPrimary = heritage?.primaryColor ?? '#6D28D9';
  const teamSecondary = heritage?.secondaryColor ?? '#A78BFA';
  const allMatches = getMatchesForClub(club.code);
  const homeMatches = allMatches.filter((m) => m.homeCode === club.code);
  const awayMatches = allMatches.filter((m) => m.awayCode === club.code);
  const upcomingMatches = allMatches.slice(0, 6);

  const visibleMatches =
    tab === 'home'
      ? homeMatches
      : tab === 'away'
      ? awayMatches
      : tab === 'upcoming'
      ? upcomingMatches
      : allMatches;

  const championSeasons = heritage?.legacyCode
    ? LEGACY_CHAMPIONS.filter((c) => c.code === heritage.legacyCode)
    : [];

  const clubIdx = bp2Data.clubs.findIndex((c) => c.code === club.code);
  const prevClub = bp2Data.clubs[(clubIdx - 1 + bp2Data.clubs.length) % bp2Data.clubs.length];
  const nextClub = bp2Data.clubs[(clubIdx + 1) % bp2Data.clubs.length];

  // Luminous White + Purple (#4C1D95) + Violet (#7C3AED) + Club Color Blend
  const heroBgStyle = {
    background: `radial-gradient(ellipse 64% 88% at 6% 12%, rgba(255, 255, 255, 0.96), transparent 64%), radial-gradient(ellipse 56% 78% at 92% 16%, ${hexToRgba(teamPrimary, 0.28)}, transparent 60%), radial-gradient(ellipse 58% 72% at 62% 96%, rgba(124, 58, 237, 0.22), transparent 62%), linear-gradient(128deg, #FFFFFF 0%, ${hexToRgba(teamPrimary, 0.12)} 34%, #EDE9FE 70%, ${hexToRgba('#4C1D95', 0.22)} 100%)`,
  };

  const pageAmbientStyle = {
    background: `radial-gradient(ellipse 65% 40% at 8% 0%, ${hexToRgba(teamPrimary, 0.12)}, transparent 58%), radial-gradient(ellipse 60% 42% at 94% 12%, rgba(124, 58, 237, 0.14), transparent 62%), linear-gradient(180deg, #FFFFFF 0%, #F7F2FF 40%, #EFE8FF 78%, #FFFFFF 100%)`,
  };

  const blendedCardStyle = {
    background: `linear-gradient(155deg, rgba(255, 255, 255, 0.96) 0%, #FAF8FF 56%, ${hexToRgba(teamPrimary, 0.08)} 100%)`,
    borderColor: hexToRgba(teamPrimary, 0.24),
  };

  return (
    <div className="pb-16" style={pageAmbientStyle}>
      {/* Full-Width Luminous Hero: White + Purple + Violet + Team Color */}
      <section className="relative overflow-hidden border-b border-[#C4B5FD]/60 pb-10 pt-6 sm:pb-12 sm:pt-8" style={heroBgStyle}>
        <div className="bp2-zellige-pattern pointer-events-none absolute inset-0" aria-hidden="true" />
        {/* Top signature gradient bar: Team Color → White → Violet → Purple */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[4px]"
          style={{
            background: `linear-gradient(90deg, ${teamPrimary} 0%, ${teamSecondary} 24%, #FFFFFF 48%, #7C3AED 74%, #4C1D95 100%)`,
          }}
        />

        <div className="relative mx-auto w-[min(1240px,calc(100%-28px))] sm:w-[min(1240px,calc(100%-48px))]">
          {/* Top Navigation Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigate('#/clubs')}
              className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-full border border-[#C4B5FD] bg-white/90 px-4 text-[12.5px] font-semibold text-[#4C1D95] shadow-sm transition hover:border-[#7C3AED] hover:bg-white"
            >
              <ArrowLeft className="h-4 w-4 text-[#7C3AED]" />
              <span>Back to All 16 Clubs</span>
            </button>

            {heritage && (
              <div className="flex items-center gap-2 text-[11.5px] font-medium text-[#4C3F69]">
                <span className="flex items-center gap-1">
                  {heritage.swatches.map((hex) => (
                    <span
                      key={hex}
                      className="h-3 w-3 rounded-full border border-[#4C1D95]/25"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </span>
                <span>{heritage.colorsLabel}</span>
                <span aria-hidden="true" className="text-[#A78BFA]">
                  ·
                </span>
                <span>White, Purple &amp; Violet Edition</span>
              </div>
            )}
          </div>

          {/* 16-Club Quick Switcher */}
          <div
            className="no-scrollbar mt-4 flex items-center gap-2 overflow-x-auto pb-1"
            aria-label="Switch Botola Pro 2 club"
          >
            {bp2Data.clubs.map((c) => {
              const active = c.code === club.code;
              const ch = BP2_CLUB_HERITAGE[c.code];
              const cPrimary = ch?.primaryColor ?? '#7C3AED';
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => onNavigate(`#/clubs/${c.code}`)}
                  style={
                    active
                      ? {
                          background: `linear-gradient(135deg, ${cPrimary} 0%, #6D28D9 60%, #4C1D95 100%)`,
                          borderColor: 'rgba(255,255,255,0.85)',
                        }
                      : undefined
                  }
                  className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-2.5 py-1.5 text-[11.5px] font-bold transition ${
                    active
                      ? 'text-white shadow-md'
                      : 'border-[#DDD6FE] bg-white/80 text-[#4C1D95] hover:border-[#7C3AED] hover:bg-white'
                  }`}
                >
                  <ClubMonogram code={c.code} size="xs" />
                  <span>{c.code}</span>
                </button>
              );
            })}
          </div>

          {/* Hero Club Identity */}
          <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
            <div
              className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl border bg-white p-2 shadow-[0_18px_36px_-14px_rgba(76,29,149,0.28)] sm:h-28 sm:w-28"
              style={{ borderColor: hexToRgba(teamPrimary, 0.45) }}
            >
              <ClubMonogram code={club.code} size="lg" />
            </div>

            <div className="min-w-0">
              <div className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#6D28D9]">
                Club Code · {club.code}
                {heritage ? ` · Est. ${heritage.founded}` : ''}
              </div>
              <h1 className="mt-1 font-display text-[clamp(30px,5.2vw,56px)] font-extrabold leading-[1.02] tracking-[-0.03em] text-[#2E1065]">
                {shortClubName(club.name)}
              </h1>
              {club.name.includes('(') && (
                <p className="mt-1 text-sm font-medium text-[#5B4B7A]">
                  {club.name.slice(club.name.indexOf('(') + 1, -1)}
                </p>
              )}
              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium text-[#4C3F69]">
                <span className="inline-flex items-center gap-1.5 text-[#2E1065]">
                  <MapPin className="h-3.5 w-3.5 text-[#7C3AED]" />
                  {club.stadium} · {club.city}
                </span>
                <span aria-hidden="true" className="text-[#A78BFA]">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5 text-amber-800">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                  {club.verification}
                </span>
              </div>
            </div>
          </div>

          {/* 4-Column KPI Strip */}
          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="relative overflow-hidden rounded-2xl border p-4 shadow-sm sm:p-5" style={blendedCardStyle}>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px]"
                style={{ background: `linear-gradient(90deg, ${teamPrimary}, #7C3AED)` }}
              />
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#5B4B7A]">
                <Trophy className="h-3.5 w-3.5 text-[#7C3AED]" />
                <span>Botola Pro 1 Titles</span>
              </div>
              <div className="mt-2 font-num text-[42px] font-extrabold leading-none tabular-nums text-[#2E1065] sm:text-[50px]">
                {heritage?.botola1Titles ?? 0}
              </div>
              <div className="mt-1 text-[11.5px] text-[#5B4B7A]">
                {heritage && heritage.botola1Titles > 0
                  ? 'Post-independence national titles'
                  : 'Verified honours listed below'}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl border p-4 shadow-sm sm:p-5" style={blendedCardStyle}>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px]"
                style={{ background: `linear-gradient(90deg, #7C3AED, ${teamPrimary})` }}
              />
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#5B4B7A]">
                <Target className="h-3.5 w-3.5 text-[#7C3AED]" />
                <span>Goals in Botola</span>
              </div>
              <div className="mt-2 font-num text-[28px] font-extrabold leading-none tracking-tight text-[#2E1065] sm:text-[34px]">
                No unified ledger
              </div>
              <div className="mt-1.5 text-[11.5px] text-[#5B4B7A]">
                FRMF tracks goals season-by-season only
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl border p-4 shadow-sm sm:p-5" style={blendedCardStyle}>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px]"
                style={{ background: `linear-gradient(90deg, ${teamPrimary}, #4C1D95)` }}
              />
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#5B4B7A]">
                <CalendarDays className="h-3.5 w-3.5 text-[#7C3AED]" />
                <span>2027/28 Fixtures</span>
              </div>
              <div className="mt-2 font-num text-[42px] font-extrabold leading-none tabular-nums text-[#2E1065] sm:text-[50px]">
                {allMatches.length}
              </div>
              <div className="mt-1 text-[11.5px] text-[#5B4B7A]">
                {homeMatches.length} Home · {awayMatches.length} Away
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl border p-4 shadow-sm sm:p-5" style={blendedCardStyle}>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px]"
                style={{ background: `linear-gradient(90deg, #4C1D95, ${teamPrimary})` }}
              />
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#5B4B7A]">
                <Calendar className="h-3.5 w-3.5 text-[#7C3AED]" />
                <span>Founded</span>
              </div>
              <div className="mt-2 font-num text-[42px] font-extrabold leading-none tabular-nums text-[#2E1065] sm:text-[50px]">
                {heritage?.founded ?? '—'}
              </div>
              <div className="mt-1 truncate text-[11.5px] text-[#5B4B7A]">
                {heritage?.foundedNote ?? club.city}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="mx-auto mt-10 w-[min(1240px,calc(100%-28px))] space-y-10 sm:w-[min(1240px,calc(100%-48px))]">
        {/* Formation & Squad Section (Honest PDF Transparency in Team × White × Purple × Violet) */}
        <section className="rounded-3xl border p-5 shadow-sm sm:p-7" style={blendedCardStyle}>
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E0F3] pb-4">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6D28D9]">
                <Shirt className="h-3.5 w-3.5" style={{ color: teamPrimary }} />
                <span>2027/28 Tactical Setup &amp; Squad</span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#2E1065] sm:text-3xl">
                Team Formation Status
              </h2>
            </div>
            <span className="font-mono text-xs font-semibold text-[#5B4B7A]">
              Source: Botola Pro 2 PDF
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 items-center gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            {/* Clean Luminous White/Violet/Team-Color Pitch Placeholder (No Fake Players) */}
            <div
              className="relative flex aspect-[16/9] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border p-6 text-center"
              style={{
                borderColor: hexToRgba(teamPrimary, 0.35),
                background: `radial-gradient(ellipse 65% 65% at 50% 50%, ${hexToRgba(teamPrimary, 0.14)}, transparent 68%), linear-gradient(135deg, #FFFFFF 0%, #F5F0FF 48%, ${hexToRgba('#4C1D95', 0.14)} 100%)`,
              }}
            >
              <svg
                viewBox="0 0 800 450"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
              >
                <g fill="none" stroke={hexToRgba(teamPrimary, 0.28)} strokeWidth="2">
                  <rect x="20" y="20" width="760" height="410" rx="8" />
                  <line x1="400" y1="20" x2="400" y2="430" />
                  <circle cx="400" cy="225" r="58" />
                  <rect x="20" y="110" width="120" height="230" />
                  <rect x="660" y="110" width="120" height="230" />
                </g>
              </svg>
              <div className="relative flex max-w-md flex-col items-center">
                <ClubMonogram code={club.code} size="md" />
                <h3 className="mt-3 font-display text-lg font-extrabold text-[#2E1065]">
                  Lineup &amp; Formation Not Included in PDF
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4C3F69]">
                  To keep this Botola Pro 2 archive 100% factual, no invented players, jersey
                  numbers, coaches, or starting formations are shown for {shortClubName(club.name)}.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-[#DDD6FE] bg-white/90 p-5">
                <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6D28D9]">
                  Home Venue Details
                </div>
                <dl className="mt-3 divide-y divide-[#EDE9FE] text-sm">
                  <div className="flex justify-between gap-3 py-2">
                    <dt className="text-[#5B4B7A]">City</dt>
                    <dd className="font-semibold text-[#2E1065]">{club.city}</dd>
                  </div>
                  <div className="flex justify-between gap-3 py-2">
                    <dt className="text-[#5B4B7A]">Stadium</dt>
                    <dd className="text-right font-semibold text-[#2E1065]">{club.stadium}</dd>
                  </div>
                  <div className="flex justify-between gap-3 py-2">
                    <dt className="text-[#5B4B7A]">Verification</dt>
                    <dd className="text-right font-semibold text-amber-800">{club.verification}</dd>
                  </div>
                </dl>
                <p className="mt-3 text-xs leading-relaxed text-[#5B4B7A]">
                  <Shield className="mr-1 inline h-3.5 w-3.5 text-[#7C3AED]" />
                  {club.venueNotes}
                </p>
                <a
                  href={club.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:text-[#4C1D95] hover:underline"
                >
                  Venue source reference
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Story in Botola & Verified Trophy Cabinet */}
        {heritage && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <section className="rounded-3xl border p-5 shadow-sm sm:p-7" style={blendedCardStyle}>
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6D28D9]">
                <BookOpen className="h-3.5 w-3.5" style={{ color: teamPrimary }} />
                <span>Club Heritage Narrative</span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#2E1065] sm:text-3xl">
                {heritage.shortName}’s Story in Botola
              </h2>
              <p className="mt-3 text-[15px] leading-[1.75] text-[#352652]">{heritage.story}</p>

              <div className="mt-7 border-t border-[#E5E0F3] pt-5">
                <h3 className="flex items-center gap-2 font-display text-[18px] font-bold text-[#2E1065]">
                  <Calendar className="h-4 w-4 text-[#7C3AED]" />
                  <span>Historical Milestones</span>
                </h3>
                <div className="mt-3 divide-y divide-[#EDE9FE]">
                  {heritage.milestones.map((m) => (
                    <div
                      key={`${m.year}-${m.detail}`}
                      className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-4"
                    >
                      <span
                        className="w-32 shrink-0 font-num text-[17px] font-extrabold"
                        style={{ color: teamPrimary }}
                      >
                        {m.year}
                      </span>
                      <span className="text-[13.5px] leading-relaxed text-[#352652]">{m.detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="flex flex-col gap-5">
              <div className="rounded-3xl border p-5 shadow-sm sm:p-6" style={blendedCardStyle}>
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6D28D9]">
                  <Trophy className="h-3.5 w-3.5" style={{ color: teamPrimary }} />
                  <span>Honours &amp; Titles</span>
                </div>
                <h2 className="mt-1 font-display text-[22px] font-extrabold text-[#2E1065]">
                  Verified Trophy Cabinet
                </h2>
                <div className="mt-4 space-y-2.5">
                  {heritage.trophies.map((t) => (
                    <div
                      key={t.competition}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#DDD6FE] bg-white/90 px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold text-[#2E1065]">{t.competition}</div>
                        {t.years && <div className="text-[11px] text-[#5B4B7A]">{t.years}</div>}
                      </div>
                      <span
                        className="shrink-0 font-num text-[26px] font-extrabold leading-none tabular-nums"
                        style={{ color: teamPrimary }}
                      >
                        {t.count}
                      </span>
                    </div>
                  ))}
                </div>

                {championSeasons.length > 0 && (
                  <div className="mt-5 border-t border-[#E5E0F3] pt-4">
                    <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-[#6D28D9]">
                      <span>Botola Pro 1 Winning Seasons</span>
                      <span className="font-num text-[14px] text-[#2E1065]">
                        {championSeasons.length} listed
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {championSeasons.map((cs) => (
                        <span
                          key={cs.season}
                          className="rounded-md border border-[#C4B5FD] bg-[#F5F0FF] px-2 py-1 font-mono text-[11px] font-semibold tabular-nums text-[#4C1D95]"
                        >
                          {cs.season}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-[#DDD6FE] bg-white/90 p-5">
                <div className="flex items-start gap-2.5">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED]" />
                  <div>
                    <h3 className="text-[12.5px] font-bold text-[#2E1065]">
                      About All-Time Botola Goals
                    </h3>
                    <p className="mt-1 text-[12px] leading-relaxed text-[#5B4B7A]">
                      The FRMF does not maintain a single unified cumulative goals-scored ledger
                      across Moroccan league history. No goal counts have been invented or estimated
                      for {heritage.shortName}.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Scheduled Fixtures */}
        <section className="space-y-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold text-[#2E1065] sm:text-3xl">
              <CalendarDays className="h-6 w-6 text-[#7C3AED]" />
              Scheduled 2027/28 Fixtures
            </h2>

            <div className="no-scrollbar flex max-w-full gap-1.5 overflow-x-auto rounded-xl border border-[#DDD6FE] bg-white/90 p-1">
              {(
                [
                  ['all', `All (${allMatches.length})`],
                  ['home', `Home (${homeMatches.length})`],
                  ['away', `Away (${awayMatches.length})`],
                  ['upcoming', `Upcoming (${upcomingMatches.length})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  style={
                    tab === key
                      ? {
                          background: `linear-gradient(135deg, ${teamPrimary}, #6D28D9)`,
                        }
                      : undefined
                  }
                  className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors active:scale-95 sm:min-h-0 ${
                    tab === key
                      ? 'text-white shadow-sm'
                      : 'text-[#5B4B7A] hover:bg-[#F5F0FF] hover:text-[#2E1065]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleMatches.map((m) => (
              <MatchCard
                key={m.id}
                match={m}
                highlightClubCode={club.code}
                onSelectClub={(c) => onNavigate(`#/clubs/${c}`)}
                onSelectRound={(r) => onNavigate(`#/fixtures?round=${r}`)}
              />
            ))}
          </div>
        </section>

        {/* Footer Source + Prev / Next Club Navigation */}
        <div className="flex flex-col gap-4 border-t border-[#C4B5FD]/55 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-[11.5px] text-[#5B4B7A]">
            {heritage?.sourceNote ?? 'Derived from proposed 2027/28 Botola Pro 2 PDF schedule.'}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate(`#/clubs/${prevClub.code}`)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DDD6FE] bg-white/90 px-3.5 text-[12.5px] font-semibold text-[#2E1065] transition hover:border-[#7C3AED]"
            >
              <ChevronLeft className="h-4 w-4 text-[#7C3AED]" />
              <span className="truncate">{prevClub.code}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate(`#/clubs/${nextClub.code}`)}
              style={{
                background: `linear-gradient(135deg, ${teamPrimary} 0%, #6D28D9 60%, #4C1D95 100%)`,
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-[12.5px] font-semibold text-white shadow-md transition hover:brightness-110"
            >
              <span className="truncate">{nextClub.code}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
