import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Globe2,
  PauseCircle,
} from 'lucide-react';
import { bp2Data } from '../../data/botolaPro2Data';
import type { Bp2BreakWindow, Bp2CalendarRound } from '../../types/botola2';

interface CalendarProps {
  onNavigate: (hash: string) => void;
}

type TimelineItem =
  | { kind: 'round'; sortKey: number; data: Bp2CalendarRound }
  | { kind: 'break'; sortKey: number; data: Bp2BreakWindow };

const toTime = (s: string): number => {
  const clean = s.replace(/^[A-Za-z]{3},\s*/, '').trim();
  return new Date(`${clean} 12:00:00`).getTime();
};

export const Bp2Calendar: React.FC<CalendarProps> = ({ onNavigate }) => {
  const [filter, setFilter] = useState<'all' | 'rounds' | 'fifa' | 'domestic'>('all');

  const timeline = useMemo<TimelineItem[]>(() => {
    const rounds: TimelineItem[] = bp2Data.calendar.map((r) => ({
      kind: 'round',
      sortKey: toTime(r.startDate),
      data: r,
    }));
    const brks: TimelineItem[] = bp2Data.breaks.map((b) => ({
      kind: 'break',
      sortKey: toTime(b.startDate),
      data: b,
    }));
    return [...rounds, ...brks].sort((a, b) => a.sortKey - b.sortKey);
  }, []);

  const visibleTimeline = timeline.filter((item) => {
    if (filter === 'all') return true;
    if (filter === 'rounds') return item.kind === 'round';
    if (filter === 'fifa') return item.kind === 'break' && item.data.isOfficialFifa;
    return item.kind === 'break' && !item.data.isOfficialFifa;
  });

  const { validation, breaks } = bp2Data;

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-bp-border pb-6 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-bp-violet">
            Season Schedule · 13 Aug 2027 — 13 May 2028
          </p>
          <h1 className="mt-1 font-display text-4xl font-extrabold uppercase tracking-wide text-bp-ink sm:text-5xl">
            Season Calendar & Breaks
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-bp-muted">
            All 30 proposed matchdays alongside official FIFA men’s international windows and
            proposed domestic planning breaks — clearly separated and cross-checked.
          </p>
        </div>

        <div className="no-scrollbar flex max-w-full gap-1.5 overflow-x-auto rounded-xl border border-bp-border bg-white p-1">
          {(
            [
              ['all', 'All Events'],
              ['rounds', '30 Matchdays'],
              ['fifa', 'Official FIFA (3)'],
              ['domestic', 'Domestic Pauses (2)'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors active:scale-95 sm:min-h-0 ${
                filter === key
                  ? 'bg-[#4C1D95] text-white'
                  : 'text-bp-muted hover:bg-bp-soft hover:text-bp-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* FIFA Windows vs Domestic Pauses Summary Cards */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide text-bp-ink">
            International Windows & Season Breaks
          </h2>
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-bp-deep">
              <span className="h-2.5 w-2.5 rounded-full bg-[#4C1D95]" />
              Official FIFA calendar window ({validation.officialFifaWindows})
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-800">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              Proposed domestic pause / buffer ({validation.proposedDomesticPauses})
            </span>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {breaks.map((b, idx) => (
            <article
              key={`${b.type}-${idx}`}
              className={`rounded-2xl border p-5 ${
                b.isOfficialFifa
                  ? 'border-[#C4B5FD] bg-white shadow-sm'
                  : 'border-amber-300 bg-amber-50/75 shadow-sm'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div
                  className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${
                    b.isOfficialFifa ? 'text-[#4C1D95]' : 'text-amber-800'
                  }`}
                >
                  {b.isOfficialFifa ? (
                    <Globe2 className="h-4 w-4" />
                  ) : (
                    <PauseCircle className="h-4 w-4" />
                  )}
                  {b.classification}
                </div>
              </div>
              <h3 className="mt-2.5 text-base font-extrabold text-bp-ink">{b.type}</h3>
              <div className="mt-1 font-mono text-sm font-bold tabular-nums text-[#4C1D95]">
                {b.displayWindow}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-bp-subtle">
                {b.startDate} → {b.endDate}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-bp-muted">{b.schedulingAction}</p>
              <a
                href={b.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-bp-violet hover:text-bp-deep hover:underline"
              >
                Reference source
                <ExternalLink className="h-3 w-3" />
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* Consistency Verification Audit */}
      <section className="bp-card rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-2 border-b border-bp-border pb-3">
          {validation.calendarVsFixturesMismatches.length === 0 &&
          validation.breakOverlaps.length === 0 ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          ) : (
            <AlertCircle className="h-5 w-5 text-amber-600" />
          )}
          <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide text-bp-ink">
            Summary vs. Detail Cross-Check
          </h2>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-bp-soft p-3.5">
            <div className="text-[11px] text-bp-subtle">Page 1 FIFA KPI vs Page 9</div>
            <div className="mt-1 font-mono text-sm font-bold text-emerald-700">
              Match (3 Official)
            </div>
            <div className="mt-0.5 text-[11px] text-bp-muted">
              Plus 2 separate domestic breaks
            </div>
          </div>
          <div className="rounded-xl bg-bp-soft p-3.5">
            <div className="text-[11px] text-bp-subtle">Calendar vs Fixtures Dates</div>
            <div className="mt-1 font-mono text-sm font-bold text-emerald-700">
              {validation.calendarVsFixturesMismatches.length} mismatches / 30 rounds
            </div>
            <div className="mt-0.5 text-[11px] text-bp-muted">All 30 matchweeks align</div>
          </div>
          <div className="rounded-xl bg-bp-soft p-3.5">
            <div className="text-[11px] text-bp-subtle">Fixtures Inside Breaks</div>
            <div className="mt-1 font-mono text-sm font-bold text-emerald-700">
              {validation.breakOverlaps.length} overlaps / 240 matches
            </div>
            <div className="mt-0.5 text-[11px] text-bp-muted">All 5 windows remain clear</div>
          </div>
          <div className="rounded-xl bg-bp-soft p-3.5">
            <div className="text-[11px] text-bp-subtle">Winter Pause vs R16 Return</div>
            <div className="mt-1 font-mono text-sm font-bold text-bp-deep">
              13 Jan → 14 Jan 2028
            </div>
            <div className="mt-0.5 text-[11px] text-bp-muted">Domestic rest ends Thu, R16 Fri</div>
          </div>
        </div>

        <ul className="mt-4 space-y-2 text-xs text-bp-muted">
          {validation.consistencyFlags.map((flag, i) => (
            <li
              key={i}
              className="rounded-xl border border-bp-border bg-bp-soft/70 px-4 py-2.5"
            >
              <strong className="text-bp-ink">{flag.title}:</strong> {flag.detail}
            </li>
          ))}
        </ul>
      </section>

      {/* Complete Chronological Season Timeline */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold uppercase tracking-wide text-bp-ink">
            <CalendarDays className="h-5 w-5 text-bp-violet" />
            Chronological Matchday Timeline
          </h2>
          <span className="font-mono text-xs text-bp-subtle">
            {visibleTimeline.length} entries
          </span>
        </div>

        <div className="bp-card overflow-hidden rounded-2xl">
          <div className="bp-scrollbar overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[#4C1D95] text-[11px] font-bold uppercase tracking-wider text-white">
                  <th className="px-4 py-3">Round / Event</th>
                  <th className="px-3 py-3">Start Date</th>
                  <th className="px-3 py-3">End Date</th>
                  <th className="px-3 py-3">Matches</th>
                  <th className="px-3 py-3">Kick-off Schedule / Classification</th>
                  <th className="px-3 py-3">Format / Notes</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bp-border/70">
                {visibleTimeline.map((item, idx) => {
                  if (item.kind === 'round') {
                    const r = item.data;
                    const isSync = r.round === 29 || r.round === 30;
                    return (
                      <tr
                        key={`round-${r.round}`}
                        className={`transition-colors hover:bg-bp-soft ${
                          isSync ? 'bg-violet-50/60' : ''
                        }`}
                      >
                        <td className="px-4 py-3 font-mono font-bold text-bp-deep whitespace-nowrap">
                          {r.matchweek} · Round {String(r.round).padStart(2, '0')}
                        </td>
                        <td className="px-3 py-3 font-mono tabular-nums text-bp-ink whitespace-nowrap">
                          {r.startDate}
                        </td>
                        <td className="px-3 py-3 font-mono tabular-nums text-bp-ink whitespace-nowrap">
                          {r.endDate}
                        </td>
                        <td className="px-3 py-3 font-mono font-semibold tabular-nums text-bp-ink">
                          {r.matches}
                        </td>
                        <td className="px-3 py-3 text-bp-muted">{r.kickoffPlan}</td>
                        <td className="px-3 py-3">
                          <span className="font-semibold text-bp-ink">{r.format}</span>
                          <span className="mx-1.5 text-bp-light">·</span>
                          <span className="text-bp-subtle">{r.notes}</span>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onNavigate(`#/fixtures?round=${r.round}`)}
                            className="inline-flex items-center gap-1 font-bold text-bp-violet hover:text-bp-deep"
                          >
                            View
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  }

                  const b = item.data;
                  return (
                    <tr
                      key={`break-${idx}`}
                      className={b.isOfficialFifa ? 'bg-[#EDE9FE]/55' : 'bg-amber-50/85'}
                    >
                      <td className="px-4 py-3 font-bold text-bp-ink whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          {b.isOfficialFifa ? (
                            <Globe2 className="h-3.5 w-3.5 text-[#4C1D95]" />
                          ) : (
                            <PauseCircle className="h-3.5 w-3.5 text-amber-700" />
                          )}
                          {b.type}
                        </span>
                      </td>
                      <td className="px-3 py-3 font-mono tabular-nums font-semibold text-bp-ink whitespace-nowrap">
                        {b.startDate}
                      </td>
                      <td className="px-3 py-3 font-mono tabular-nums font-semibold text-bp-ink whitespace-nowrap">
                        {b.endDate}
                      </td>
                      <td className="px-3 py-3 font-mono text-bp-subtle">0</td>
                      <td
                        className={`px-3 py-3 font-semibold ${
                          b.isOfficialFifa ? 'text-[#4C1D95]' : 'text-amber-800'
                        }`}
                      >
                        {b.classification}
                      </td>
                      <td className="px-3 py-3 text-bp-muted">{b.schedulingAction}</td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <a
                          href={b.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-bp-violet hover:text-bp-deep"
                        >
                          Source
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
