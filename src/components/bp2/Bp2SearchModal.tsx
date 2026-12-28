import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, MapPin, Search, Shield, X } from 'lucide-react';
import { bp2Data, shortClubName } from '../../data/botolaPro2Data';
import { ClubMonogram } from './Bp2Primitives';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (hash: string) => void;
}

export const Bp2SearchModal: React.FC<SearchModalProps> = ({ open, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        clubs: bp2Data.clubs.slice(0, 6),
        rounds: bp2Data.calendar.slice(0, 4),
        matches: [],
      };
    }

    const clubs = bp2Data.clubs.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.stadium.toLowerCase().includes(q),
    );

    const normalizedRound = q.replace(/^round\s*/i, '').replace(/^r/i, '');
    const rounds = bp2Data.calendar.filter(
      (r) =>
        r.matchweek.toLowerCase().includes(q) ||
        `round ${r.round}`.includes(q) ||
        r.startDate.toLowerCase().includes(q) ||
        r.endDate.toLowerCase().includes(q) ||
        (normalizedRound && String(r.round) === normalizedRound),
    );

    const matches = bp2Data.matches
      .filter(
        (m) =>
          m.id.toLowerCase().includes(q) ||
          m.home.toLowerCase().includes(q) ||
          m.away.toLowerCase().includes(q) ||
          m.homeCode.toLowerCase() === q ||
          m.awayCode.toLowerCase() === q ||
          m.stadium.toLowerCase().includes(q) ||
          m.city.toLowerCase().includes(q) ||
          m.date.toLowerCase().includes(q) ||
          m.matchweek.toLowerCase() === q,
      )
      .slice(0, 12);

    return { clubs, rounds, matches };
  }, [query]);

  if (!open) return null;

  const go = (hash: string) => {
    onClose();
    onNavigate(hash);
  };

  return (
    <div
      className="animate-fade-scrim fixed inset-0 z-50 flex items-end justify-center bg-[#2E1065]/55 p-0 backdrop-blur-sm sm:items-start sm:px-4 sm:pt-[10vh]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
    >
      <div
        className="animate-sheet-up pb-safe w-full max-w-2xl overflow-hidden rounded-t-[26px] border border-bp-border bg-white shadow-2xl sm:rounded-2xl sm:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-[#DDD6FE] sm:hidden" />

        {/* Input bar */}
        <div className="flex items-center gap-3 border-b border-bp-border px-4 py-3.5">
          <Search className="h-5 w-5 shrink-0 text-bp-violet" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search club, code, Match ID, stadium or round..."
            className="w-full bg-transparent text-base text-bp-ink outline-none placeholder:text-bp-subtle sm:text-sm"
          />
          <button
            type="button"
            onClick={onClose}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-bp-subtle hover:bg-bp-soft hover:text-bp-ink sm:h-8 sm:w-8 sm:rounded-lg"
            aria-label="Close search"
          >
            <X className="h-4.5 w-4.5 sm:h-4 sm:w-4" />
          </button>
        </div>

        {/* Results */}
        <div className="bp-scrollbar max-h-[65vh] overflow-y-auto p-4 space-y-5">
          {results.clubs.length > 0 && (
            <section>
              <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-bp-subtle">
                <Shield className="h-3.5 w-3.5 text-bp-violet" />
                {query ? `Clubs (${results.clubs.length})` : 'Featured Clubs'}
              </h3>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {results.clubs.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => go(`#/clubs/${c.code}`)}
                    className="flex items-center gap-3 rounded-xl border border-transparent px-3 py-2 text-left transition-colors hover:border-bp-border hover:bg-bp-soft"
                  >
                    <ClubMonogram code={c.code} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-bp-ink">
                        {shortClubName(c.name)}
                      </div>
                      <div className="truncate text-xs text-bp-subtle">
                        {c.code} · {c.city}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {results.rounds.length > 0 && (
            <section>
              <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-bp-subtle">
                <CalendarDays className="h-3.5 w-3.5 text-bp-violet" />
                {query ? `Rounds (${results.rounds.length})` : 'Jump to Round'}
              </h3>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {results.rounds.map((r) => (
                  <button
                    key={r.round}
                    type="button"
                    onClick={() => go(`#/fixtures?round=${r.round}`)}
                    className="flex items-center justify-between gap-2 rounded-xl border border-transparent px-3 py-2 text-left transition-colors hover:border-bp-border hover:bg-bp-soft"
                  >
                    <div>
                      <div className="font-mono text-xs font-bold text-bp-deep">
                        {r.matchweek} · Round {r.round}
                      </div>
                      <div className="text-xs text-bp-subtle">
                        {r.startDate === r.endDate ? r.startDate : `${r.startDate} – ${r.endDate}`}
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-bp-violet">8 matches</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {results.matches.length > 0 && (
            <section>
              <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-bp-subtle">
                <MapPin className="h-3.5 w-3.5 text-bp-violet" />
                Matches ({results.matches.length} shown)
              </h3>
              <div className="divide-y divide-bp-border rounded-xl border border-bp-border">
                {results.matches.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => go(`#/fixtures?round=${m.round}`)}
                    className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-bp-soft"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-bp-ink">
                        {shortClubName(m.home)} <span className="text-bp-subtle">vs</span>{' '}
                        {shortClubName(m.away)}
                      </div>
                      <div className="truncate font-mono text-[11px] text-bp-subtle">
                        {m.id} · {m.stadium} · {m.city}
                      </div>
                    </div>
                    <div className="shrink-0 text-right font-mono text-xs tabular-nums text-bp-deep">
                      <div>{m.date.replace(/^[A-Za-z]{3},\s*/, '')}</div>
                      <div className="text-[11px] text-bp-violet">{m.kickoff}</div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {query &&
            results.clubs.length === 0 &&
            results.rounds.length === 0 &&
            results.matches.length === 0 && (
              <div className="py-10 text-center">
                <p className="text-sm font-semibold text-bp-ink">No results for “{query}”</p>
                <p className="mt-1 text-xs text-bp-subtle">
                  Try searching a club code like OCK, city like Rabat, or a Match ID like B2-2728-R01-M01.
                </p>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};
