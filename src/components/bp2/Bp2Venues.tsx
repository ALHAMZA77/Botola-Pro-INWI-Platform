import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronRight,
  ExternalLink,
  MapPin,
  Search,
} from 'lucide-react';
import { bp2Data, shortClubName, uniqueCities } from '../../data/botolaPro2Data';
import { ClubMonogram } from './Bp2Primitives';

interface VenuesProps {
  onNavigate: (hash: string) => void;
}

export const Bp2Venues: React.FC<VenuesProps> = ({ onNavigate }) => {
  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('ALL');

  const venues = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bp2Data.clubs.filter((c) => {
      if (cityFilter !== 'ALL' && c.city !== cityFilter) return false;
      if (!q) return true;
      return (
        c.stadium.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.venueNotes.toLowerCase().includes(q)
      );
    });
  }, [query, cityFilter]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-bp-border pb-6 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-bp-violet">
            Provisional Infrastructure Directory
          </p>
          <h1 className="mt-1 font-display text-4xl font-extrabold uppercase tracking-wide text-bp-ink sm:text-5xl">
            Venues & Stadiums
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-bp-muted">
            All 16 proposed home venues extracted directly from the PDF Club Directory. Every venue
            retains its provisional verification status pending 2027/28 FRMF homologation.
          </p>
        </div>
        <div className="font-mono text-xs font-semibold text-bp-deep">
          {venues.length} of {bp2Data.clubs.length} venues · {uniqueCities.length} city listings
        </div>
      </div>

      {/* Filters */}
      <div className="bp-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bp-subtle" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search stadium, city, home club, or verification note..."
            className="w-full rounded-xl border border-bp-border bg-bp-soft py-2.5 pl-10 pr-4 text-sm text-bp-ink outline-none focus:border-bp-violet focus:bg-white"
          />
        </div>
        <select
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          className="rounded-xl border border-bp-border bg-bp-soft px-3.5 py-2.5 text-sm font-medium text-bp-ink outline-none focus:border-bp-violet focus:bg-white sm:w-56"
          aria-label="Filter venues by city"
        >
          <option value="ALL">All cities ({uniqueCities.length})</option>
          {uniqueCities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </div>

      {/* Stadium Cards */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {venues.map((club) => {
          const homeMatchCount = bp2Data.matches.filter(
            (m) => m.stadium === club.stadium,
          ).length;

          return (
            <article
              key={club.code}
              className="bp-card bp-card-hover flex h-full flex-col rounded-2xl p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bp-tint text-bp-deep">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-extrabold leading-snug text-bp-ink">
                      {club.stadium}
                    </h2>
                    <div className="mt-0.5 text-xs font-semibold text-bp-violet">{club.city}</div>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-xs font-bold tabular-nums text-bp-subtle">
                  {homeMatchCount} M
                </span>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-xl bg-bp-soft px-3 py-2.5">
                <ClubMonogram code={club.code} size="xs" />
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold text-bp-ink">
                    {shortClubName(club.name)}
                  </div>
                  <div className="font-mono text-[10px] text-bp-subtle">{club.code} · Home Club</div>
                </div>
              </div>

              <div className="mt-3.5 flex items-start gap-2 text-xs font-semibold text-amber-800">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                <span>{club.verification}</span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-bp-muted">{club.venueNotes}</p>

              <div className="mt-auto flex items-center justify-between border-t border-bp-border/80 pt-3.5 text-xs">
                <a
                  href={club.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-bp-subtle hover:text-bp-violet hover:underline"
                >
                  Source
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(`#/fixtures?stadium=${encodeURIComponent(club.stadium)}`)
                  }
                  className="inline-flex items-center gap-1 font-bold text-bp-deep hover:text-bp-violet"
                >
                  View fixtures
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
