import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Crown,
  FileText,
  Globe2,
  MapPin,
  Shield,
  Table2,
  Trophy,
} from 'lucide-react';
import { bp2Data, getMatchesForRound, shortClubName } from '../../data/botolaPro2Data';
import { ClubMonogram, MatchCard } from './Bp2Primitives';

interface HomeProps {
  onNavigate: (hash: string) => void;
}

export const Bp2Home: React.FC<HomeProps> = ({ onNavigate }) => {
  const { overview, validation, breaks } = bp2Data;
  const openingMatches = getMatchesForRound(1).slice(0, 4);
  const opener = openingMatches[0];
  const [spotlightTab, setSpotlightTab] = useState<'opener' | 'final'>('opener');

  const kpiStats: Array<{
    num: string;
    small?: string;
    label: string;
    sub: string;
    hash: string;
  }> = [
    {
      num: String(overview.clubsCount),
      label: 'Clubs',
      sub: 'Browse club directory',
      hash: '#/clubs',
    },
    {
      num: String(overview.roundsCount),
      label: 'Rounds',
      sub: '15 first · 15 return',
      hash: '#/fixtures',
    },
    {
      num: String(overview.matchesCount),
      label: 'Fixtures',
      sub: 'Double round-robin',
      hash: '#/classement',
    },
    {
      num: '13 Aug',
      small: '’27',
      label: 'Season span',
      sub: 'Open season calendar',
      hash: '#/calendar',
    },
  ];

  const pageLinks = [
    {
      title: 'Fixtures',
      subtitle: 'All 30 rounds, filters & match details',
      hash: '#/fixtures',
      icon: CalendarDays,
    },
    {
      title: 'Classement',
      subtitle: 'Interactive standings & score tracker',
      hash: '#/classement',
      icon: Table2,
    },
    {
      title: 'Calendar',
      subtitle: 'FIFA windows, pauses & key dates',
      hash: '#/calendar',
      icon: Crown,
      highlight: true,
    },
    {
      title: 'Clubs',
      subtitle: '16 clubs, crests & full club schedules',
      hash: '#/clubs',
      icon: Shield,
    },
    {
      title: 'Venues',
      subtitle: 'Provisional grounds & verification notes',
      hash: '#/venues',
      icon: MapPin,
    },
    {
      title: 'About & Sources',
      subtitle: 'Planning assumptions, rules & PDF audit',
      hash: '#/about',
      icon: FileText,
    },
  ];

  return (
    <div className="space-y-12 pb-10">
      {/* Hero Section — White → Lavender → Violet → Purple Gradient with Pro 1 Layout & Typography */}
      <section className="bp2-hero-luminous relative overflow-hidden border-b border-[#C4B5FD]/55">
        <div className="bp2-zellige-pattern pointer-events-none absolute inset-0" aria-hidden="true" />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#7C3AED]/50 to-transparent"
          aria-hidden="true"
        />

        <div className="relative mx-auto w-[min(1240px,calc(100%-28px))] pb-12 pt-8 sm:w-[min(1240px,calc(100%-48px))] sm:pb-16 sm:pt-[68px]">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)] lg:gap-12">
            {/* Left column: Typographic hero mirroring Botola Pro 1 */}
            <div>
              <div className="inline-flex max-w-full items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-[#6D28D9] sm:text-[11.5px]">
                <span className="truncate uppercase">Proposed Season · Moroccan Football</span>
              </div>

              <h1 className="my-4 flex items-center gap-3.5 font-display text-[clamp(38px,10.5vw,78px)] font-extrabold leading-[1.02] tracking-[-0.035em] text-[#2E1065] sm:my-5 sm:gap-5">
                <span className="flex h-[68px] w-[54px] shrink-0 items-center justify-center rounded-2xl border border-[#DDD6FE] bg-white p-1.5 shadow-[0_14px_30px_-10px_rgba(91,33,182,0.28)] sm:h-24 sm:w-20 sm:p-2">
                  <img
                    src="/assets/aistudio/BOTOLAPRO-2-INWI-2_1018696e.png"
                    alt="Botola Pro 2 Inwi logo"
                    className="h-full w-full object-contain"
                  />
                </span>
                <span>
                  Botola Pro 2
                  <br />
                  <span className="bp2-gradient-text">{overview.season}</span>
                </span>
              </h1>

              <p className="max-w-[560px] text-[14.5px] leading-[1.65] text-[#4C3F69] sm:text-[17px] sm:leading-[1.7]">
                {overview.subtitle} Complete proposed double round-robin calendar featuring 16 clubs,
                30 matchdays, 240 fixtures, protected FIFA windows, and provisional stadium directory.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#5B4B7A] sm:text-[13.5px]">
                <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums text-[#2E1065]">
                  <CalendarDays className="h-4 w-4 text-[#7C3AED]" />
                  {overview.dateRange}
                </span>
                <span aria-hidden="true" className="text-[#A78BFA]">
                  ·
                </span>
                <span>{overview.timezoneNote}</span>
              </div>

              <div className="no-print mt-6 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:flex-wrap sm:gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('#/fixtures')}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-[linear-gradient(135deg,#4C1D95_0%,#6D28D9_52%,#8B5CF6_100%)] px-6 py-3.5 text-[14px] font-semibold text-white shadow-[0_14px_30px_-8px_rgba(109,40,217,0.48)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-8px_rgba(124,58,237,0.58)] active:scale-[0.98] sm:w-auto"
                >
                  <span>Explore match schedule</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
                <div className="grid grid-cols-2 gap-2.5 sm:contents">
                  <button
                    type="button"
                    onClick={() => onNavigate('#/clubs')}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#C4B5FD] bg-white/85 px-4 py-3 text-[13.5px] font-semibold text-[#4C1D95] shadow-sm transition hover:border-[#7C3AED] hover:bg-white active:scale-[0.98] sm:px-5 sm:text-[14px]"
                  >
                    Clubs &amp; profiles
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('#/calendar')}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#DDD6FE] bg-white/55 px-4 py-3 text-[13.5px] font-semibold text-[#5B21B6] transition hover:border-[#8B5CF6] hover:bg-white/90 hover:text-[#4C1D95] active:scale-[0.98] sm:px-5 sm:text-[14px]"
                  >
                    Calendar
                  </button>
                </div>
              </div>

              <p className="mt-6 flex max-w-[540px] items-start gap-2.5 text-[12px] text-[#5B4B7A]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED]" />
                <span>
                  Planning model derived from the supplied PDF schedule — not an official FRMF / LNFP
                  announcement.
                </span>
              </p>
            </div>

            {/* Right column: Royal Purple → Violet Spotlight Card mirroring Botola Pro 1 */}
            <aside
              aria-label="Season match spotlight"
              className="bp2-spotlight-card relative max-w-[520px] overflow-hidden rounded-[22px] border border-white/25 p-5 text-white shadow-[0_26px_60px_-16px_rgba(76,29,149,0.48),inset_0_1px_0_rgba(255,255,255,0.22)] sm:p-6 lg:max-w-none"
            >
              <div className="bp2-zellige-light pointer-events-none absolute inset-0" aria-hidden="true" />

              <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-white/18 pb-3.5">
                <div className="flex items-center gap-2">
                  <Trophy className="h-4 w-4 shrink-0 text-[#DDD6FE]" />
                  <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#EDE9FE]">
                    {spotlightTab === 'opener' ? 'Opening · Round 01' : 'Final Rounds · Sync'}
                  </span>
                </div>

                <div className="inline-flex rounded-lg bg-white/12 p-0.5">
                  <button
                    type="button"
                    onClick={() => setSpotlightTab('opener')}
                    className={`whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      spotlightTab === 'opener'
                        ? 'bg-white text-[#4C1D95] shadow-sm'
                        : 'text-[#EDE9FE] hover:text-white'
                    }`}
                  >
                    Round 01
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpotlightTab('final')}
                    className={`whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      spotlightTab === 'final'
                        ? 'bg-white text-[#4C1D95] shadow-sm'
                        : 'text-[#EDE9FE] hover:text-white'
                    }`}
                  >
                    R29 &amp; R30
                  </button>
                </div>
              </div>

              {spotlightTab === 'opener' && opener ? (
                <div className="relative">
                  <div className="mt-3 text-right text-[11.5px] font-medium text-[#EDE9FE]">
                    {opener.day}, {opener.date}
                  </div>

                  <div className="my-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onNavigate(`#/clubs/${opener.homeCode}`)}
                      className="group flex flex-col items-center gap-2.5 rounded-2xl p-2 text-center transition hover:bg-white/10"
                    >
                      <ClubMonogram code={opener.homeCode} size="lg" />
                      <div>
                        <strong className="block font-display text-[15px] font-bold leading-tight text-white group-hover:text-[#EDE9FE] sm:text-[16px]">
                          {shortClubName(opener.home)}
                        </strong>
                        <span className="mt-0.5 block text-[10.5px] font-medium text-[#DDD6FE]">
                          Home
                        </span>
                      </div>
                    </button>

                    <div className="flex flex-col items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 font-num text-[22px] font-bold tracking-[0.06em] text-white">
                        <span className="h-px w-4 bg-gradient-to-r from-transparent to-white/75" />
                        VS
                        <span className="h-px w-4 bg-gradient-to-l from-transparent to-white/75" />
                      </span>
                      <span className="rounded-md border border-white/30 bg-white/16 px-2.5 py-0.5 font-num text-[20px] font-bold leading-none tabular-nums text-white">
                        {opener.kickoff}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate(`#/clubs/${opener.awayCode}`)}
                      className="group flex flex-col items-center gap-2.5 rounded-2xl p-2 text-center transition hover:bg-white/10"
                    >
                      <ClubMonogram code={opener.awayCode} size="lg" />
                      <div>
                        <strong className="block font-display text-[15px] font-bold leading-tight text-white group-hover:text-[#EDE9FE] sm:text-[16px]">
                          {shortClubName(opener.away)}
                        </strong>
                        <span className="mt-0.5 block text-[10.5px] font-medium text-[#DDD6FE]">
                          Away
                        </span>
                      </div>
                    </button>
                  </div>

                  <div className="space-y-2 border-t border-white/18 pt-3.5 text-[12px] text-[#EDE9FE]">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#DDD6FE]" />
                      <span className="truncate">
                        <strong className="font-semibold text-white">{opener.stadium}</strong> ·{' '}
                        {opener.city}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate">Ref: {opener.referee}</span>
                      <button
                        type="button"
                        onClick={() => onNavigate('#/fixtures?round=1')}
                        className="shrink-0 whitespace-nowrap rounded-lg border border-white/30 bg-white/14 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-white hover:text-[#4C1D95]"
                      >
                        View Round 01 →
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative mt-4 space-y-3">
                  {overview.synchronizedFinalRounds.map((sr) => (
                    <button
                      key={sr.round}
                      type="button"
                      onClick={() => onNavigate(`#/fixtures?round=${sr.round}`)}
                      className="group flex w-full items-center justify-between rounded-xl border border-white/20 bg-white/10 px-4 py-3.5 text-left transition hover:border-white/40 hover:bg-white/18"
                    >
                      <div>
                        <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#DDD6FE]">
                          Round {sr.round} · {sr.matches} Matches
                        </div>
                        <div className="mt-0.5 font-display text-xl font-bold text-white">
                          {sr.date}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-num text-2xl font-bold leading-none tabular-nums text-white">
                          {sr.kickoff}
                        </div>
                        <div className="mt-1 inline-flex items-center gap-0.5 text-[11px] font-medium text-[#EDE9FE] group-hover:text-white">
                          Open round
                          <ChevronRight className="h-3.5 w-3.5" />
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <a
                href={overview.sourcePdfPath}
                target="_blank"
                rel="noreferrer"
                className="relative mt-4 flex items-center justify-between rounded-xl border border-white/18 bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                <span className="inline-flex min-w-0 items-center gap-2">
                  <FileText className="h-4 w-4 shrink-0 text-[#DDD6FE]" />
                  <span className="truncate">{overview.sourcePdfName}</span>
                </span>
                <span className="shrink-0 pl-2 text-[#EDE9FE]">PDF</span>
              </a>
            </aside>
          </div>

          {/* 4-Column KPI Strip — Full-Width Below Hero Split (mirroring Botola Pro 1) */}
          <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-3.5 lg:grid-cols-4">
            {kpiStats.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => onNavigate(s.hash)}
                className="bp-card bp-card-hover group relative overflow-hidden rounded-2xl px-4 py-4 text-left sm:px-[22px] sm:py-5"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#4C1D95] via-[#7C3AED] to-[#C4B5FD]"
                />
                <div className="font-num text-[34px] font-extrabold leading-none tabular-nums text-[#2E1065] transition group-hover:text-[#6D28D9] sm:text-[42px]">
                  {s.num}
                  {s.small && (
                    <small className="ml-0.5 text-[17px] font-semibold text-[#7C3AED]">
                      {s.small}
                    </small>
                  )}
                </div>
                <div className="mt-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#5B4B7A]">
                  {s.label}
                </div>
                <div className="mt-0.5 text-[12px] font-medium text-[#7C3AED] transition group-hover:text-[#4C1D95]">
                  {s.sub} →
                </div>
              </button>
            ))}
          </div>

          {/* Browse Season Pages — mirroring Botola Pro 1's iconic section */}
          <div className="mt-10 sm:mt-12">
            <div className="mb-4 text-[11px] font-bold uppercase tracking-[0.18em] text-[#6D28D9]">
              Browse Season Pages
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {pageLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.hash}
                    type="button"
                    onClick={() => onNavigate(item.hash)}
                    className={`group flex items-center justify-between gap-4 rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 ${
                      item.highlight
                        ? 'border-[#8B5CF6]/50 bg-[linear-gradient(135deg,#FFFFFF_0%,#F3EEFF_55%,#E9D5FF_100%)] shadow-[0_10px_26px_-14px_rgba(109,40,217,0.28)] hover:border-[#6D28D9]'
                        : 'border-[#DDD6FE] bg-white/88 shadow-[0_6px_20px_-14px_rgba(76,29,149,0.18)] hover:border-[#8B5CF6] hover:bg-white'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${
                          item.highlight
                            ? 'border-[#7C3AED]/30 bg-[linear-gradient(135deg,#4C1D95,#7C3AED)] text-white'
                            : 'border-[#DDD6FE] bg-[#F5F0FF] text-[#6D28D9]'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <strong className="block font-display text-[16px] font-bold text-[#2E1065] transition group-hover:text-[#6D28D9]">
                          {item.title}
                        </strong>
                        <span className="block truncate text-[12px] text-[#5B4B7A]">
                          {item.subtitle}
                        </span>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#7C3AED] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#4C1D95]" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="mx-auto w-[min(1240px,calc(100%-28px))] space-y-10 sm:w-[min(1240px,calc(100%-48px))] sm:space-y-12">
        {/* Opening Matchday Preview */}
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7C3AED]">
                Round 01 · Opening Weekend
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#2E1065] sm:text-3xl">
                Fri 13 Aug — Sun 15 Aug 2027
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('#/fixtures?round=1')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6D28D9] transition hover:text-[#4C1D95]"
            >
              See all 8 Round 01 matches
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {openingMatches.map((m) => (
              <MatchCard
                key={m.id}
                match={m}
                onSelectClub={(code) => onNavigate(`#/clubs/${code}`)}
                onSelectRound={(r) => onNavigate(`#/fixtures?round=${r}`)}
              />
            ))}
          </div>
        </section>

        {/* International Windows & Proposed Breaks */}
        <section className="bp-card rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E5E0F3] pb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7C3AED]">
                Season Pauses &amp; Protection
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#2E1065]">
                FIFA Windows &amp; Domestic Breaks
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('#/calendar')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6D28D9] transition hover:text-[#4C1D95]"
            >
              Full season timeline
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <div className="no-scrollbar -mx-2 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-2 pb-1 md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0 md:pb-0">
            {breaks.map((b, idx) => (
              <div
                key={`${b.type}-${idx}`}
                className={`w-[76vw] max-w-[260px] shrink-0 snap-start rounded-xl border p-3.5 md:w-auto md:max-w-none ${
                  b.isOfficialFifa
                    ? 'border-[#C4B5FD] bg-[linear-gradient(155deg,#FFFFFF_0%,#F5F0FF_100%)]'
                    : 'border-amber-200 bg-amber-50/75'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider">
                  <Globe2
                    className={`h-3.5 w-3.5 ${
                      b.isOfficialFifa ? 'text-[#6D28D9]' : 'text-amber-700'
                    }`}
                  />
                  <span className={b.isOfficialFifa ? 'text-[#4C1D95]' : 'text-amber-800'}>
                    {b.isOfficialFifa ? 'Official FIFA' : 'Proposed Domestic'}
                  </span>
                </div>
                <div className="mt-2 text-xs font-bold text-[#201336]">{b.type}</div>
                <div className="mt-1 font-mono text-[11px] font-semibold tabular-nums text-[#5B4B7A]">
                  {b.displayWindow}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Competition Overview & Calendar Control */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="bp-card rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-[#E5E0F3] pb-3">
              <h2 className="font-display text-2xl font-extrabold text-[#2E1065]">
                Competition Overview
              </h2>
              <Shield className="h-5 w-5 text-[#7C3AED]" />
            </div>
            <dl className="mt-3 divide-y divide-[#EDE9FE] text-sm">
              {[
                ['Season opening', overview.seasonOpening],
                ['Season closing', overview.seasonClosing],
                ['Competition format', overview.format],
                ['Matches per round', String(overview.matchesPerRound)],
                ['Rounds per club', String(overview.roundsCount)],
                ['Total league matches', String(overview.matchesCount)],
                ['First-leg / Return-leg', `${overview.firstLegRounds} / ${overview.returnLegRounds} rounds`],
                ['Referee appointments', overview.refereeAppointments],
                ['Final rounds', overview.finalRounds],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="text-[#5B4B7A]">{k}</dt>
                  <dd className="text-right font-semibold tabular-nums text-[#201336]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="bp-card flex flex-col rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-[#E5E0F3] pb-3">
              <h2 className="font-display text-2xl font-extrabold text-[#2E1065]">
                Calendar Control
              </h2>
              <CalendarDays className="h-5 w-5 text-[#7C3AED]" />
            </div>
            <dl className="mt-3 divide-y divide-[#EDE9FE] text-sm">
              {overview.calendarControl.map((row) => (
                <div key={row.item} className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="text-[#5B4B7A]">{row.item}</dt>
                  <dd className="text-right font-semibold text-[#5B21B6]">{row.status}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-auto pt-5">
              <div className="rounded-xl border border-[#DDD6FE] bg-[#F6F2FF] p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#4C1D95]">
                  Key Planning Notes
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-[#4C3F69]">
                  {overview.keyPlanningNotes.map((note) => (
                    <li key={note} className="leading-relaxed">
                      · {note}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* PDF Data Validation & Official Notice */}
        <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="bp-card rounded-2xl p-5 sm:p-6">
            <div className="flex items-center gap-2 border-b border-[#E5E0F3] pb-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <h2 className="font-display text-2xl font-extrabold text-[#2E1065]">
                PDF Data Validation
              </h2>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                ['Clubs verified', `${validation.clubsCount} / 16`],
                ['Rounds verified', `${validation.roundsCount} / 30`],
                ['Matches verified', `${validation.matchesCount} / 240`],
                ['Unique Match IDs', `${validation.uniqueMatchIds}`],
                ['Home / Away Balance', validation.balancedHomeAway15x15 ? '15H / 15A' : 'Check'],
                ['Invented Scores', validation.zeroScoresInvented ? '0 (Blank)' : 'Check'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl border border-[#EDE9FE] bg-[#FAF8FF] p-3">
                  <div className="text-[11px] text-[#5B4B7A]">{k}</div>
                  <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-emerald-700">
                    {v}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#DDD6FE] bg-[linear-gradient(155deg,#FFFFFF_0%,#F4EEFF_55%,#EDE9FE_100%)] p-5 sm:p-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6D28D9]">
                <AlertTriangle className="h-4 w-4 text-[#7C3AED]" />
                <span>Planning Notice</span>
              </div>
              <h3 className="mt-2 font-display text-xl font-extrabold text-[#2E1065]">
                Proposed Calendar — Not Official LNFP / FRMF
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#4C3F69]">
                Match dates, kick-off times, stadium assignments, and blank score fields follow the
                provided 2027/2028 planning draft. Referees remain TBC pending FRMF designation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('#/about')}
              className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-xl bg-[#4C1D95] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#6D28D9]"
            >
              Read Notes &amp; Sources
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
