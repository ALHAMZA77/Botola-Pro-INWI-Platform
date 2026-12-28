import React from 'react';
import { CalendarDays, Clock, MapPin, Shield } from 'lucide-react';
import type { Bp2Match } from '../../types/botola2';
import { CLUB_LOGOS, getMonogramStyle, shortClubName } from '../../data/botolaPro2Data';

interface MonogramProps {
  code: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

export const ClubMonogram: React.FC<MonogramProps> = ({ code, size = 'md' }) => {
  const logoSrc = CLUB_LOGOS[code];
  const style = getMonogramStyle(code);
  const dims =
    size === 'xs'
      ? 'h-7 w-7 text-[10px] rounded-lg'
      : size === 'sm'
      ? 'h-9 w-9 text-[11px] rounded-xl'
      : size === 'lg'
      ? 'h-16 w-16 text-lg rounded-2xl'
      : 'h-11 w-11 text-xs rounded-xl';

  if (logoSrc) {
    const pad =
      size === 'xs' ? 'p-0.5' : size === 'sm' ? 'p-1' : size === 'lg' ? 'p-1.5' : 'p-1';
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-[#E5E0F3] bg-white shadow-sm ${dims} ${pad}`}
      >
        <img
          src={logoSrc}
          alt={`${code} logo`}
          className="h-full w-full object-contain"
          loading="lazy"
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center font-display font-extrabold tracking-wide shadow-sm ${dims}`}
      style={{
        backgroundColor: style.bg,
        color: style.text,
        boxShadow: `inset 0 0 0 1px ${style.ring}40`,
      }}
      aria-hidden="true"
    >
      {code}
    </span>
  );
};

interface MatchCardProps {
  match: Bp2Match;
  onSelectClub?: (code: string) => void;
  onSelectRound?: (round: number) => void;
  highlightClubCode?: string;
}

export const MatchCard: React.FC<MatchCardProps> = ({
  match,
  onSelectClub,
  onSelectRound,
  highlightClubCode,
}) => {
  const isHomeHighlight = highlightClubCode === match.homeCode;
  const isAwayHighlight = highlightClubCode === match.awayCode;
  const isFinalRound = match.round === 29 || match.round === 30;

  return (
    <article className="bp-card bp-card-hover flex h-full flex-col rounded-2xl p-4 sm:p-5">
      {/* Top meta row — clean text, no pill clutter */}
      <div className="flex items-center justify-between gap-2 border-b border-bp-border/80 pb-2.5 text-[11px]">
        <div className="flex min-w-0 items-center gap-1.5 font-mono font-semibold text-bp-deep">
          {onSelectRound ? (
            <button
              type="button"
              onClick={() => onSelectRound(match.round)}
              className="hover:text-bp-violet hover:underline"
            >
              ROUND {String(match.round).padStart(2, '0')}
            </button>
          ) : (
            <span>ROUND {String(match.round).padStart(2, '0')}</span>
          )}
          <span className="text-bp-light">·</span>
          <span className="truncate font-medium text-bp-subtle">{match.id}</span>
        </div>
        <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-bp-muted">
          {isFinalRound ? `${match.status} · Sync` : match.status}
        </span>
      </div>

      {/* Teams & Blank live-entry score slot */}
      <div className="my-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <button
          type="button"
          onClick={() => onSelectClub?.(match.homeCode)}
          className={`group flex flex-col items-center gap-2 text-center transition-opacity ${
            highlightClubCode && !isHomeHighlight ? 'opacity-70 hover:opacity-100' : ''
          }`}
        >
          <ClubMonogram code={match.homeCode} size="md" />
          <span
            className={`text-xs font-bold leading-snug text-bp-ink group-hover:text-bp-violet sm:text-[13px] ${
              isHomeHighlight ? 'text-bp-deep' : ''
            }`}
          >
            {shortClubName(match.home)}
          </span>
        </button>

        {/* Blank score / kick-off centrepiece */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-1.5 font-num text-lg font-bold tabular-nums text-[#4C1D95]">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDD6FE] bg-[#F5F0FF] text-sm font-semibold text-[#7A7191]">
              –
            </span>
            <span className="text-[13px] font-bold uppercase tracking-[0.06em] text-[#7C3AED]">
              VS
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDD6FE] bg-[#F5F0FF] text-sm font-semibold text-[#7A7191]">
              –
            </span>
          </div>
          <span className="rounded-md bg-[#EDE9FE] px-2 py-0.5 font-num text-[16px] font-bold leading-none tabular-nums text-[#4C1D95]">
            {match.kickoff}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectClub?.(match.awayCode)}
          className={`group flex flex-col items-center gap-2 text-center transition-opacity ${
            highlightClubCode && !isAwayHighlight ? 'opacity-70 hover:opacity-100' : ''
          }`}
        >
          <ClubMonogram code={match.awayCode} size="md" />
          <span
            className={`text-xs font-bold leading-snug text-bp-ink group-hover:text-bp-violet sm:text-[13px] ${
              isAwayHighlight ? 'text-bp-deep' : ''
            }`}
          >
            {shortClubName(match.away)}
          </span>
        </button>
      </div>

      {/* Match details footer */}
      <div className="mt-auto space-y-1.5 border-t border-bp-border/80 pt-3 text-xs text-bp-muted">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono font-medium tabular-nums text-bp-ink">
            <CalendarDays className="h-3.5 w-3.5 shrink-0 text-bp-violet" />
            {match.date}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-bp-subtle">
            <Clock className="h-3 w-3" />
            {match.day}
          </span>
        </div>
        <div className="flex items-start gap-1.5">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bp-violet" />
          <span className="truncate">
            <span className="font-medium text-bp-ink">{match.stadium}</span>
            <span className="mx-1 text-bp-light">·</span>
            <span>{match.city}</span>
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-bp-subtle">
          <Shield className="h-3.5 w-3.5 shrink-0 text-bp-light" />
          <span className="truncate">Ref: {match.referee}</span>
        </div>
      </div>
    </article>
  );
};
