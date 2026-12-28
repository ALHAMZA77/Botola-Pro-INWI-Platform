import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Crown,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { BotolaData, Match, Team } from '../types/botola';
import {
  dateRange,
  getBigRoundInfo,
  getDerbyInfo,
  monthYear,
  shortDate,
} from '../utils/format';
import { ClubBadge } from './BrandAssets';

interface CalendarSectionProps {
  data: BotolaData;
  teamByName: Record<string, Team>;
  onJumpToRound: (round: number) => void;
}

type TimelineItem =
  | {
      kind: 'window';
      sortDate: string;
      event: BotolaData['cafCalendar'][number];
    }
  | {
      kind: 'big-round';
      sortDate: string;
      round: 10 | 25;
      first: string;
      last: string;
      matchCount: number;
      derbyCount: number;
      headlineLabel: string;
      headlineTeams: string;
    };

type BigRoundMode = '10' | '25' | 'compare';

export function CalendarSection({
  data,
  teamByName,
  onJumpToRound,
}: CalendarSectionProps) {
  const [stageMode, setStageMode] = useState<BigRoundMode>('10');

  const bigRounds = useMemo(() => {
    const build = (roundNo: 10 | 25) => {
      const matches = data.matches
        .filter((m) => m.round === roundNo)
        .sort((a, b) => `${a.date} ${a.kickoff}`.localeCompare(`${b.date} ${b.kickoff}`));
      if (matches.length === 0) return null;

      const byDay = new Map<string, { day: string; date: string; matches: Match[] }>();
      for (const m of matches) {
        const existing = byDay.get(m.date);
        if (existing) {
          existing.matches.push(m);
        } else {
          byDay.set(m.date, { day: m.day, date: m.date, matches: [m] });
        }
      }

      const headline =
        matches.find((m) => getDerbyInfo(m.homeCode, m.awayCode)?.tier === 'marquee') ?? matches[0];
      const derbyCount = matches.filter((m) => Boolean(getDerbyInfo(m.homeCode, m.awayCode))).length;
      const info = getBigRoundInfo(roundNo)!;
      const lastDate = matches[matches.length - 1].date;
      const nextFifa = data.cafCalendar.find(
        (c) => c.category === 'FIFA International Window' && c.start > lastDate
      );

      return {
        round: roundNo,
        info,
        first: matches[0].date,
        last: lastDate,
        matches,
        days: [...byDay.values()],
        derbyCount,
        headline,
        otherMatches: matches.filter(
          (m) => !(m.homeCode === headline.homeCode && m.awayCode === headline.awayCode)
        ),
        nextFifa: nextFifa ?? null,
      };
    };

    return {
      10: build(10),
      25: build(25),
    };
  }, [data.matches, data.cafCalendar]);

  const pairedRows = useMemo(() => {
    const r10 = bigRounds[10];
    const r25 = bigRounds[25];
    if (!r10 || !r25) return [];

    return r10.matches.map((firstLeg) => {
      const returnLeg = r25.matches.find(
        (m) => m.homeCode === firstLeg.awayCode && m.awayCode === firstLeg.homeCode
      );
      const derby = getDerbyInfo(firstLeg.homeCode, firstLeg.awayCode);
      return {
        key: `${firstLeg.homeCode}-${firstLeg.awayCode}`,
        firstLeg,
        returnLeg: returnLeg ?? null,
        derby,
      };
    }).sort((a, b) => {
      const rank = (tier?: string) => (tier === 'marquee' ? 0 : tier === 'major' ? 1 : tier === 'regional' ? 2 : 3);
      return rank(a.derby?.tier) - rank(b.derby?.tier);
    });
  }, [bigRounds]);

  const timelineItems = useMemo<TimelineItem[]>(() => {
    const items: TimelineItem[] = data.cafCalendar.map((event) => ({
      kind: 'window',
      sortDate: event.start,
      event,
    }));

    for (const r of [10, 25] as const) {
      const br = bigRounds[r];
      if (!br) continue;
      items.push({
        kind: 'big-round',
        sortDate: br.first,
        round: br.round,
        first: br.first,
        last: br.last,
        matchCount: br.matches.length,
        derbyCount: br.derbyCount,
        headlineLabel:
          getDerbyInfo(br.headline.homeCode, br.headline.awayCode)?.label ?? 'Marquee Fixture',
        headlineTeams: `${br.headline.home} vs ${br.headline.away}`,
      });
    }

    return items.sort((a, b) => a.sortDate.localeCompare(b.sortDate));
  }, [data.cafCalendar, bigRounds]);

  const activeRound = stageMode === '25' ? bigRounds[25] : bigRounds[10];

  return (
    <section
      id="calendar"
      className="relative border-y border-[rgba(178,143,255,0.16)] bg-[linear-gradient(180deg,rgba(40,20,74,0.34),rgba(24,12,45,0.22))] py-[58px] sm:py-[82px]"
    >
      <div
        className="section-alt-pattern pointer-events-none absolute inset-0 opacity-55"
        aria-hidden="true"
      />
      <div className="relative mx-auto w-[min(1240px,calc(100%-32px))] sm:w-[min(1240px,calc(100%-48px))]">
        {/* Section Heading */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-2.5 flex items-center gap-2 text-[10.5px] font-bold tracking-[0.2em] text-[#a78bfa]">
              <span className="text-[11px] text-[#e8c87a]">✦</span>
              <span>COMPETITION WINDOWS</span>
            </div>
            <h2 className="font-[var(--font-display)] text-[clamp(30px,3.6vw,44px)] font-bold leading-[1.12] text-[#f6f2ff]">
              Season Calendar
            </h2>
            <p className="mt-2.5 max-w-[680px] text-[14.5px] text-[#b1a3cc]">
              CAF interclub dates, FIFA international breaks, Coupe du Trône placeholders, and both
              marquee <span className="font-semibold text-[#f5dfa2]">Big Round</span> derby
              weekends mapped in chronological order.
            </p>
          </div>
        </div>

        {/* Editorial Broadcast Stage: Round 10 & Round 25 — THE BIG ROUND */}
        {(bigRounds[10] || bigRounds[25]) && (
          <div className="mb-8 overflow-hidden rounded-[22px] border border-[rgba(232,200,122,0.34)] bg-[#130a26] shadow-[0_32px_80px_rgba(4,1,12,0.72),inset_0_1px_0_rgba(245,223,162,0.22)]">
            {/* Top Razor Gold Hairline */}
            <div
              aria-hidden="true"
              className="h-[2px] w-full bg-[linear-gradient(90deg,transparent_0%,#8b5cf6_20%,#f5dfa2_50%,#8b5cf6_80%,transparent_100%)]"
            />

            {/* Stage Top Control Bar */}
            <div className="flex flex-wrap items-center justify-between gap-5 border-b border-[rgba(196,181,253,0.14)] bg-[linear-gradient(90deg,rgba(44,21,82,0.7),rgba(19,10,38,0.92))] px-5 py-5 sm:px-8">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[rgba(245,223,162,0.45)] bg-[rgba(232,200,122,0.1)] text-[#f5dfa2]">
                  <Crown className="h-5 w-5" />
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.22em] text-[#e8c87a]">
                    Marquee Calendar Feature
                  </span>
                  <h3 className="mt-0.5 font-[var(--font-display)] text-[clamp(22px,2.8vw,30px)] font-extrabold leading-none tracking-[-0.02em] text-[#f6f2ff]">
                    THE{' '}
                    <span className="bg-gradient-to-r from-[#f5dfa2] via-[#e8c87a] to-[#c4b5fd] bg-clip-text text-transparent">
                      BIG ROUND
                    </span>
                  </h3>
                </div>
              </div>

              {/* Clean Segmented Switcher */}
              <div
                role="tablist"
                aria-label="Big Round selector"
                className="inline-flex w-full gap-1 rounded-xl border border-[rgba(196,181,253,0.18)] bg-[rgba(9,4,19,0.78)] p-1 sm:w-auto"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={stageMode === '10'}
                  onClick={() => setStageMode('10')}
                  className={`flex-1 cursor-pointer rounded-lg px-4 py-2 text-left transition sm:flex-none ${
                    stageMode === '10'
                      ? 'bg-[linear-gradient(135deg,#f5dfa2,#d4aa52)] text-[#160a28] shadow-[0_6px_20px_rgba(232,200,122,0.28)]'
                      : 'text-[#d8c8ff] hover:bg-[rgba(139,92,246,0.18)] hover:text-white'
                  }`}
                >
                  <span className="block font-[var(--font-num)] text-[14px] font-extrabold leading-none tracking-[0.06em]">
                    ROUND 10
                  </span>
                  <span
                    className={`mt-0.5 block text-[10px] font-semibold ${
                      stageMode === '10' ? 'text-[#2c1944]' : 'text-[#9a8bb8]'
                    }`}
                  >
                    05–07 Nov 2027
                  </span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={stageMode === '25'}
                  onClick={() => setStageMode('25')}
                  className={`flex-1 cursor-pointer rounded-lg px-4 py-2 text-left transition sm:flex-none ${
                    stageMode === '25'
                      ? 'bg-[linear-gradient(135deg,#f5dfa2,#d4aa52)] text-[#160a28] shadow-[0_6px_20px_rgba(232,200,122,0.28)]'
                      : 'text-[#d8c8ff] hover:bg-[rgba(139,92,246,0.18)] hover:text-white'
                  }`}
                >
                  <span className="block font-[var(--font-num)] text-[14px] font-extrabold leading-none tracking-[0.06em]">
                    ROUND 25
                  </span>
                  <span
                    className={`mt-0.5 block text-[10px] font-semibold ${
                      stageMode === '25' ? 'text-[#2c1944]' : 'text-[#9a8bb8]'
                    }`}
                  >
                    17–19 Mar 2028
                  </span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={stageMode === 'compare'}
                  onClick={() => setStageMode('compare')}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-[11.5px] font-bold transition ${
                    stageMode === 'compare'
                      ? 'bg-[linear-gradient(135deg,#7c3aed,#5b21b6)] text-white shadow-[0_6px_20px_rgba(124,58,237,0.38)]'
                      : 'text-[#b1a3cc] hover:bg-[rgba(139,92,246,0.18)] hover:text-white'
                  }`}
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Both Legs</span>
                </button>
              </div>
            </div>

            {stageMode !== 'compare' && activeRound ? (
              <div>
                {/* Monumental Marquee Match Spotlight (Casablanca Derby) */}
                <div className="relative overflow-hidden border-b border-[rgba(196,181,253,0.14)] px-5 py-8 sm:px-8 sm:py-10">
                  {/* Soft ambient radial stadium glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(124,58,237,0.28),transparent_62%),radial-gradient(ellipse_at_50%_100%,rgba(232,200,122,0.1),transparent_58%)]"
                  />
                  {/* Faint architectural centre-circle watermark */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 h-[290px] w-[290px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[rgba(196,181,253,0.08)]"
                  />

                  <div className="relative mx-auto max-w-[920px]">
                    <div className="mb-6 flex flex-wrap items-center justify-center gap-3 text-center">
                      <span className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#f5dfa2]">
                        {activeRound.info.leg}
                      </span>
                      <span className="h-1 w-1 rounded-full bg-[#e8c87a]/60" />
                      <span className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#d8c8ff]">
                        {getDerbyInfo(activeRound.headline.homeCode, activeRound.headline.awayCode)?.label ??
                          'Main Event'}
                      </span>
                      <span className="h-1 w-1 rounded-full bg-[#e8c87a]/60" />
                      <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#b1a3cc]">
                        {activeRound.headline.day} · {shortDate(activeRound.headline.date)}
                      </span>
                    </div>

                    {/* Monumental Club Crest Clash */}
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 sm:gap-10">
                      <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:justify-end sm:gap-5 sm:text-right">
                        <div className="order-2 sm:order-1">
                          <h4 className="font-[var(--font-display)] text-[clamp(18px,3vw,34px)] font-extrabold leading-tight tracking-[-0.02em] text-[#f6f2ff]">
                            {activeRound.headline.home}
                          </h4>
                          <span className="mt-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#9a8bb8]">
                            Home
                          </span>
                        </div>
                        <div className="order-1 sm:order-2">
                          <ClubBadge
                            code={activeRound.headline.homeCode}
                            team={teamByName[activeRound.headline.home]}
                            size="xl"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col items-center">
                        <span className="font-[var(--font-num)] text-[clamp(28px,4vw,44px)] font-bold leading-none tracking-[0.04em] text-[#f5dfa2]">
                          {activeRound.headline.kickoff}
                        </span>
                        <span className="mt-1.5 h-px w-10 bg-gradient-to-r from-transparent via-[rgba(232,200,122,0.55)] to-transparent" />
                        <span className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#c4b5fd]">
                          Local KO
                        </span>
                      </div>

                      <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:justify-start sm:gap-5 sm:text-left">
                        <ClubBadge
                          code={activeRound.headline.awayCode}
                          team={teamByName[activeRound.headline.away]}
                          size="xl"
                        />
                        <div>
                          <h4 className="font-[var(--font-display)] text-[clamp(18px,3vw,34px)] font-extrabold leading-tight tracking-[-0.02em] text-[#f6f2ff]">
                            {activeRound.headline.away}
                          </h4>
                          <span className="mt-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#9a8bb8]">
                            Away
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Clean Venue & Referee Sub-Rail */}
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12px] text-[#cbbde4]">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#e8c87a]" />
                        {activeRound.headline.stadium} · {activeRound.headline.city}
                      </span>
                      <span className="hidden h-3 w-px bg-[rgba(196,181,253,0.22)] sm:inline-block" />
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#a78bfa]" />
                        Proposed Ref: {activeRound.headline.referee}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Clean 3-Column Day-by-Day Editorial Programme */}
                <div className="grid grid-cols-1 divide-y divide-[rgba(196,181,253,0.12)] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
                  {activeRound.days.map((group) => (
                    <div key={group.date} className="flex flex-col px-5 py-5 sm:px-6 sm:py-6">
                      <div className="mb-4 flex items-baseline justify-between border-b border-[rgba(196,181,253,0.14)] pb-2.5">
                        <div className="flex items-baseline gap-2">
                          <span className="font-[var(--font-display)] text-[16px] font-bold tracking-[0.02em] text-[#f6f2ff]">
                            {group.day}
                          </span>
                          <span className="font-[var(--font-num)] text-[15px] font-bold tracking-[0.06em] text-[#e8c87a]">
                            {shortDate(group.date).toUpperCase()}
                          </span>
                        </div>
                        <span className="text-[10.5px] font-medium uppercase tracking-[0.1em] text-[#9a8bb8]">
                          {group.matches.length} {group.matches.length === 1 ? 'match' : 'matches'}
                        </span>
                      </div>

                      <div className="flex-1 divide-y divide-[rgba(196,181,253,0.08)]">
                        {group.matches.map((m) => {
                          const derby = getDerbyInfo(m.homeCode, m.awayCode);
                          const isMarquee = derby?.tier === 'marquee';

                          return (
                            <div
                              key={`${m.round}-${m.homeCode}-${m.awayCode}`}
                              className={`py-3 first:pt-1 last:pb-1 ${
                                isMarquee ? 'opacity-100' : ''
                              }`}
                            >
                              <div className="mb-1.5 flex items-center justify-between gap-2">
                                <span
                                  className={`font-[var(--font-num)] text-[13.5px] font-bold tracking-[0.06em] ${
                                    isMarquee ? 'text-[#f5dfa2]' : 'text-[#cbbde4]'
                                  }`}
                                >
                                  {m.kickoff}
                                </span>
                                {derby && (
                                  <span
                                    className={`text-[9.5px] font-bold uppercase tracking-[0.1em] ${
                                      isMarquee ? 'text-[#f5dfa2]' : 'text-[#c4b5fd]'
                                    }`}
                                  >
                                    {isMarquee ? '★ ' : ''}
                                    {derby.label}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0 flex-1 space-y-1.5">
                                  <div className="flex items-center gap-2">
                                    <ClubBadge
                                      code={m.homeCode}
                                      team={teamByName[m.home]}
                                      size="xs"
                                    />
                                    <span
                                      className={`truncate font-[var(--font-display)] text-[13.5px] leading-none ${
                                        isMarquee
                                          ? 'font-extrabold text-[#fff7e0]'
                                          : 'font-semibold text-[#f6f2ff]'
                                      }`}
                                    >
                                      {m.home}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <ClubBadge
                                      code={m.awayCode}
                                      team={teamByName[m.away]}
                                      size="xs"
                                    />
                                    <span
                                      className={`truncate font-[var(--font-display)] text-[13.5px] leading-none ${
                                        isMarquee
                                          ? 'font-extrabold text-[#fff7e0]'
                                          : 'font-semibold text-[#f6f2ff]'
                                      }`}
                                    >
                                      {m.away}
                                    </span>
                                  </div>
                                </div>

                                <span className="max-w-[96px] shrink-0 text-right text-[10.5px] leading-snug text-[#9a8bb8]">
                                  {m.city}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Clean Editorial Footer Rail */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(196,181,253,0.14)] bg-[rgba(9,4,19,0.5)] px-5 py-3.5 text-[12px] sm:px-8">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[#b1a3cc]">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#f5dfa2]">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {dateRange(activeRound.first, activeRound.last)}
                    </span>
                    {activeRound.nextFifa && (
                      <span>
                        Precedes FIFA break ({shortDate(activeRound.nextFifa.start)}–
                        {shortDate(activeRound.nextFifa.end)})
                      </span>
                    )}
                    <span>{activeRound.derbyCount} headline rivalries</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onJumpToRound(activeRound.round)}
                    className="no-print inline-flex cursor-pointer items-center gap-1.5 font-bold text-[#f5dfa2] transition hover:text-white"
                  >
                    Open Round {activeRound.round} in Match Centre
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              /* Compare Both Legs View: Clean Symmetric Head-to-Head Ledger */
              <div>
                <div className="hidden grid-cols-[1fr_140px_1fr] border-b border-[rgba(196,181,253,0.12)] bg-[rgba(9,4,19,0.45)] px-6 py-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9a8bb8] md:grid">
                  <span>Round 10 · First Leg (05–07 Nov 2027)</span>
                  <span className="text-center text-[#e8c87a]">Fixture</span>
                  <span className="text-right">Round 25 · Return Leg (17–19 Mar 2028)</span>
                </div>

                <div className="divide-y divide-[rgba(196,181,253,0.1)]">
                  {pairedRows.map(({ key, firstLeg, returnLeg, derby }) => {
                    const isMarquee = derby?.tier === 'marquee';

                    return (
                      <div
                        key={key}
                        className={`grid grid-cols-1 items-center gap-3 px-5 py-4 md:grid-cols-[1fr_150px_1fr] md:gap-4 md:px-6 ${
                          isMarquee
                            ? 'bg-[linear-gradient(90deg,rgba(232,200,122,0.08),rgba(124,58,237,0.18),rgba(232,200,122,0.08))]'
                            : 'hover:bg-[rgba(139,92,246,0.07)]'
                        }`}
                      >
                        {/* First Leg */}
                        <div className="flex items-center justify-between gap-3 md:justify-start">
                          <div className="flex min-w-0 items-center gap-2">
                            <ClubBadge
                              code={firstLeg.homeCode}
                              team={teamByName[firstLeg.home]}
                              size="sm"
                            />
                            <span
                              className={`truncate font-[var(--font-display)] text-[13.5px] ${
                                isMarquee ? 'font-extrabold text-[#fff7e0]' : 'font-semibold text-[#f6f2ff]'
                              }`}
                            >
                              {firstLeg.home}
                            </span>
                            <span className="text-[11px] font-bold text-[#9a8bb8]">–</span>
                            <span
                              className={`truncate font-[var(--font-display)] text-[13.5px] ${
                                isMarquee ? 'font-extrabold text-[#fff7e0]' : 'font-semibold text-[#f6f2ff]'
                              }`}
                            >
                              {firstLeg.away}
                            </span>
                            <ClubBadge
                              code={firstLeg.awayCode}
                              team={teamByName[firstLeg.away]}
                              size="sm"
                            />
                          </div>
                          <span className="whitespace-nowrap font-[var(--font-num)] text-[12.5px] text-[#cbbde4] md:hidden">
                            {shortDate(firstLeg.date)} · {firstLeg.kickoff}
                          </span>
                        </div>

                        {/* Center Label */}
                        <div className="hidden flex-col items-center text-center md:flex">
                          <span
                            className={`text-[10px] font-bold uppercase tracking-[0.12em] ${
                              isMarquee ? 'text-[#f5dfa2]' : derby ? 'text-[#d8c8ff]' : 'text-[#9a8bb8]'
                            }`}
                          >
                            {isMarquee ? '★ ' : ''}
                            {derby?.label ?? 'League Match'}
                          </span>
                          <span className="mt-0.5 text-[10.5px] text-[#9a8bb8]">
                            {shortDate(firstLeg.date)} ⇄ {returnLeg ? shortDate(returnLeg.date) : '—'}
                          </span>
                        </div>

                        {/* Return Leg */}
                        {returnLeg && (
                          <div className="flex items-center justify-between gap-3 md:justify-end">
                            <span className="whitespace-nowrap font-[var(--font-num)] text-[12.5px] text-[#9a8bb8] md:hidden">
                              Return: {shortDate(returnLeg.date)} · {returnLeg.kickoff}
                            </span>
                            <div className="flex min-w-0 items-center gap-2">
                              <ClubBadge
                                code={returnLeg.homeCode}
                                team={teamByName[returnLeg.home]}
                                size="sm"
                              />
                              <span
                                className={`truncate font-[var(--font-display)] text-[13.5px] ${
                                  isMarquee ? 'font-extrabold text-[#fff7e0]' : 'font-semibold text-[#f6f2ff]'
                                }`}
                              >
                                {returnLeg.home}
                              </span>
                              <span className="text-[11px] font-bold text-[#9a8bb8]">–</span>
                              <span
                                className={`truncate font-[var(--font-display)] text-[13.5px] ${
                                  isMarquee ? 'font-extrabold text-[#fff7e0]' : 'font-semibold text-[#f6f2ff]'
                                }`}
                              >
                                {returnLeg.away}
                              </span>
                              <ClubBadge
                                code={returnLeg.awayCode}
                                team={teamByName[returnLeg.away]}
                                size="sm"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(196,181,253,0.14)] bg-[rgba(9,4,19,0.5)] px-5 py-3.5 text-[12px] sm:px-8">
                  <span className="text-[#b1a3cc]">
                    All 8 Round 25 ties are exact home/away reversals of Round 10.
                  </span>
                  <div className="no-print flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onJumpToRound(10)}
                      className="inline-flex cursor-pointer items-center gap-1 font-bold text-[#f5dfa2] transition hover:text-white"
                    >
                      Open R10 <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onJumpToRound(25)}
                      className="inline-flex cursor-pointer items-center gap-1 font-bold text-[#d8c8ff] transition hover:text-white"
                    >
                      Open R25 <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-[18px] lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.85fr)]">
          {/* Chronological CAF, FIFA & Big Round Timeline */}
          <div className="rounded-[16px] border border-[rgba(178,143,255,0.16)] bg-[rgba(31,18,56,0.72)] p-5 backdrop-blur-md sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-[var(--font-display)] text-[18px] font-bold text-[#f6f2ff]">
                CAF, FIFA &amp; Key Botola Milestones
              </h3>
              <span className="font-[var(--font-num)] text-[15px] tracking-[0.06em] text-[#b1a3cc]">
                {data.cafCalendar.length} windows · 2 Big Rounds
              </span>
            </div>

            <div className="grid gap-2.5">
              {timelineItems.map((entry, idx) => {
                if (entry.kind === 'big-round') {
                  return (
                    <button
                      key={`big-round-${entry.round}`}
                      type="button"
                      onClick={() => onJumpToRound(entry.round)}
                      className="group grid w-full cursor-pointer grid-cols-1 gap-1.5 rounded-xl border border-l-[3px] border-[rgba(232,200,122,0.38)] border-l-[#e8c87a] bg-[linear-gradient(95deg,rgba(24,12,48,0.96),rgba(52,26,92,0.72))] px-4 py-3.5 text-left transition hover:-translate-y-0.5 hover:border-[rgba(245,223,162,0.75)] sm:grid-cols-[118px_1fr_auto] sm:items-center sm:gap-4"
                    >
                      <div className="font-[var(--font-num)] text-[14px] font-bold leading-snug tracking-[0.04em] text-[#f5dfa2]">
                        {shortDate(entry.first)} – {shortDate(entry.last)}
                        <small className="mt-1 block font-[var(--font-body)] text-[10px] font-semibold uppercase tracking-[0.1em] text-[#c4b5fd]">
                          {monthYear(entry.last)}
                        </small>
                      </div>
                      <div className="min-w-0">
                        <h4 className="flex flex-wrap items-center gap-2 font-[var(--font-display)] text-[15px] font-bold text-[#f6f2ff]">
                          <Crown className="h-3.5 w-3.5 shrink-0 text-[#e8c87a]" />
                          <span>Round {entry.round} · The Big Round</span>
                          <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#e8c87a]">
                            {entry.round === 10 ? 'First Leg' : 'Return Leg'}
                          </span>
                        </h4>
                        <p className="mt-1 text-[12px] leading-[1.45] text-[#cbbde4]">
                          {entry.headlineLabel}:{' '}
                          <span className="font-semibold text-[#f5dfa2]">{entry.headlineTeams}</span>{' '}
                          · {entry.derbyCount} derbies
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-semibold text-[#f5dfa2] transition group-hover:translate-x-0.5">
                        View R{entry.round}
                        <ChevronRight className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  );
                }

                const item = entry.event;
                const isFifa = item.category === 'FIFA International Window';
                const isAfcon = item.category === 'AFCON';
                const dateLabel =
                  item.start === item.end
                    ? shortDate(item.start)
                    : `${shortDate(item.start)} – ${shortDate(item.end)}`;

                const borderClass = isFifa
                  ? 'border-l-[#c026d3]'
                  : isAfcon
                    ? 'border-l-[#e8c87a]'
                    : 'border-l-[#8b5cf6]';

                const pillClass = isFifa
                  ? 'border-[rgba(240,171,252,0.28)] bg-[rgba(192,38,211,0.16)] text-[#f5d0fe]'
                  : isAfcon
                    ? 'border-[rgba(232,200,122,0.3)] bg-[rgba(232,200,122,0.14)] text-[#e8c87a]'
                    : 'border-[rgba(167,139,250,0.3)] bg-[rgba(139,92,246,0.18)] text-[#ddd6fe]';

                return (
                  <article
                    key={`${item.event}-${idx}`}
                    className={`grid grid-cols-1 gap-1.5 rounded-xl border border-l-[3px] border-[rgba(178,143,255,0.16)] bg-[rgba(14,8,28,0.45)] px-4 py-3.5 sm:grid-cols-[118px_1fr] sm:gap-4 ${borderClass}`}
                  >
                    <div className="font-[var(--font-num)] text-[14px] font-bold leading-snug tracking-[0.04em] text-[#d8c8ff]">
                      {dateLabel}
                      <small className="mt-1 block font-[var(--font-body)] text-[10px] font-semibold uppercase tracking-[0.1em] text-[#9a8bb8]">
                        {monthYear(item.end)}
                      </small>
                    </div>
                    <div>
                      <h4 className="font-[var(--font-display)] text-[14.5px] font-bold text-[#f6f2ff]">
                        {item.event}
                      </h4>
                      {item.note && (
                        <p className="mt-1 text-[12px] leading-[1.5] text-[#b1a3cc]">{item.note}</p>
                      )}
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.05em] ${pillClass}`}
                        >
                          {item.category}
                        </span>
                        {item.status && (
                          <span className="text-[10.5px] text-[#9a8bb8]">{item.status}</span>
                        )}
                        {item.source && (
                          <a
                            href={item.source}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10.5px] font-medium text-[#a78bfa] transition hover:text-[#e8c87a]"
                          >
                            CAF calendar ↗
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Side Panels */}
          <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-1">
            <div className="rounded-[16px] border border-[rgba(178,143,255,0.16)] bg-[rgba(31,18,56,0.72)] p-5 backdrop-blur-md sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h3 className="font-[var(--font-display)] text-[18px] font-bold text-[#f6f2ff]">
                  Coupe du Trône
                </h3>
                <span className="rounded-full border border-[rgba(178,143,255,0.16)] bg-[rgba(139,92,246,0.12)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.05em] text-[#d8c8ff]">
                  Proposed windows
                </span>
              </div>

              <div className="grid gap-2.5">
                {data.nationalCup.map((c) => (
                  <div
                    key={c.stage}
                    className="flex items-center gap-3.5 rounded-[11px] border border-[rgba(178,143,255,0.16)] bg-[rgba(14,8,28,0.45)] px-3.5 py-3"
                  >
                    <div className="min-w-[74px] font-[var(--font-num)] text-[18px] font-bold leading-none text-[#e8c87a]">
                      {shortDate(c.date)}
                      <small className="mt-1 block font-[var(--font-body)] text-[10px] font-normal text-[#9a8bb8]">
                        {c.day} · {c.kickoff}
                      </small>
                    </div>
                    <div>
                      <strong className="block font-[var(--font-display)] text-[13.5px] font-bold text-[#f6f2ff]">
                        {c.stage}
                      </strong>
                      <span className="text-[11px] text-[#b1a3cc]">{c.note}</span>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 border-t border-[rgba(178,143,255,0.16)] pt-3.5 text-[12px] text-[#9a8bb8]">
                Planning placeholders only — FRMF has not published a 2027/28 draw or official
                dates.
              </p>
            </div>

            <div className="rounded-[16px] border border-[rgba(178,143,255,0.16)] bg-[rgba(31,18,56,0.72)] p-5 backdrop-blur-md sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h3 className="font-[var(--font-display)] text-[18px] font-bold text-[#f6f2ff]">
                  Weekly Kick-off Pattern
                </h3>
              </div>
              <div className="grid gap-2">
                {data.meta.kickoffPattern.map((k) => (
                  <div
                    key={k.day}
                    className="flex items-center justify-between gap-3 rounded-[9px] border border-[rgba(178,143,255,0.16)] bg-[rgba(14,8,28,0.45)] px-3 py-2.5 text-[12.5px]"
                  >
                    <div>
                      <strong className="block font-[var(--font-display)] font-semibold text-[#f6f2ff]">
                        {k.day}
                      </strong>
                      <small className="text-[10.5px] text-[#9a8bb8]">{k.use}</small>
                    </div>
                    <span className="whitespace-nowrap font-[var(--font-num)] text-[16px] font-bold tracking-[0.04em] text-[#e8c87a]">
                      {k.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
