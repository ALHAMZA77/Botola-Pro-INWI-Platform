import { useMemo, useState } from 'react';
import { LayoutGrid, Users } from 'lucide-react';
import { BotolaData, SquadsData } from '../types/botola';
import { ClubBadge } from './BrandAssets';
import { ClubModalTab } from './ClubSquadModal';

interface ClubsSectionProps {
  data: BotolaData;
  squads: SquadsData | null;
  onSelectClubFixtures: (clubName: string) => void;
  onOpenClubSheet: (clubCode: string, tab?: ClubModalTab) => void;
}

type CompFilter = 'all' | 'CAF Champions League' | 'CAF Confederation Cup' | 'Botola Pro';

const GROUPS: Array<{ key: CompFilter; label: string }> = [
  { key: 'all', label: 'All 16 clubs' },
  { key: 'CAF Champions League', label: 'Champions League' },
  { key: 'CAF Confederation Cup', label: 'Confederation Cup' },
  { key: 'Botola Pro', label: 'Domestic only' },
];

export function ClubsSection({
  data,
  squads,
  onSelectClubFixtures,
  onOpenClubSheet,
}: ClubsSectionProps) {
  const [compFilter, setCompFilter] = useState<CompFilter>('all');

  const visibleTeams = useMemo(() => {
    if (compFilter === 'all') return data.teams;
    return data.teams.filter((t) => t.competition === compFilter);
  }, [data.teams, compFilter]);

  return (
    <section
      id="clubs"
      className="relative py-[58px] sm:py-[82px]"
    >
      <div className="mx-auto w-[min(1240px,calc(100%-32px))] sm:w-[min(1240px,calc(100%-48px))]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-7">
          <div>
            <div className="mb-2.5 flex items-center gap-2 text-[10.5px] font-bold tracking-[0.2em] text-[#a78bfa]">
              <span className="text-[11px] text-[#e8c87a]">✦</span>
              <span>THE 16 CLUBS</span>
            </div>
            <h2 className="font-[var(--font-display)] text-[clamp(30px,3.6vw,44px)] font-bold leading-[1.12] text-[#f6f2ff]">
              Clubs &amp; Home Stadiums
            </h2>
            <p className="mt-2.5 max-w-[680px] text-[14.5px] text-[#b1a3cc]">
              Select any club to open its tactical formation, starting XI, full squad, and head
              coach. Venues are based on 2026/27 references and planning assumptions.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter clubs by competition"
            className="no-print flex flex-wrap items-center gap-2"
          >
            {GROUPS.map((g) => (
              <button
                key={g.key}
                type="button"
                onClick={() => setCompFilter(g.key)}
                className={`cursor-pointer rounded-full border px-3.5 py-2 text-[12px] font-semibold transition ${
                  compFilter === g.key
                    ? 'border-[#d8b4fe] bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-white'
                    : 'border-[rgba(178,143,255,0.16)] bg-[rgba(139,92,246,0.08)] text-[#b1a3cc] hover:border-[#a78bfa] hover:text-[#f6f2ff]'
                }`}
              >
                {g.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => onOpenClubSheet(data.teams[0]?.code ?? 'WAC', 'all')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[rgba(232,200,122,0.42)] bg-[rgba(232,200,122,0.12)] px-3.5 py-2 text-[12px] font-semibold text-[#e8c87a] transition hover:bg-[rgba(232,200,122,0.22)]"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>All formations</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleTeams.map((team) => {
            const isUcl = team.competition === 'CAF Champions League';
            const isCup = team.competition === 'CAF Confederation Cup';
            const topStripe = isUcl
              ? 'bg-gradient-to-r from-transparent via-[rgba(232,200,122,0.85)] to-transparent'
              : isCup
                ? 'bg-gradient-to-r from-transparent via-[rgba(240,171,252,0.8)] to-transparent'
                : 'bg-gradient-to-r from-transparent via-[rgba(167,139,250,0.6)] to-transparent';

            const compColor = isUcl
              ? 'text-[#e8c87a]'
              : isCup
                ? 'text-[#f0abfc]'
                : 'text-[#9a8bb8]';

            const clubSquad = squads?.teams[team.code];
            const coach = clubSquad?.coach;
            const formation = clubSquad?.formation;

            return (
              <article
                key={team.code}
                className="group relative flex flex-col overflow-hidden rounded-[14px] border border-[rgba(178,143,255,0.16)] bg-[rgba(31,18,56,0.72)] p-[18px] transition duration-200 hover:-translate-y-[3px] hover:border-[rgba(196,181,253,0.34)] hover:shadow-[0_24px_60px_rgba(5,2,14,0.45)]"
              >
                <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-[2px] ${topStripe}`} />

                <button
                  type="button"
                  onClick={() => onOpenClubSheet(team.code, 'formation')}
                  className="flex w-full cursor-pointer items-center gap-3 text-left"
                >
                  <ClubBadge code={team.code} team={team} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="font-[var(--font-display)] text-[15.5px] font-bold leading-tight text-[#f6f2ff] transition group-hover:text-[#e8c87a]">
                      {team.name}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#9a8bb8]">{team.city}</div>
                  </div>
                  {formation && (
                    <span className="shrink-0 rounded-[5px] bg-[rgba(124,58,237,0.35)] px-2 py-0.5 font-[var(--font-num)] text-[12px] font-extrabold text-[#e9d5ff] ring-1 ring-[rgba(196,181,253,0.28)]">
                      {formation}
                    </span>
                  )}
                </button>

                <div className="mt-3.5 border-t border-[rgba(178,143,255,0.16)] pt-3 text-[12px]">
                  <span className="mb-1 block text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#9a8bb8]">
                    Planning home stadium
                  </span>
                  <strong className="text-[12.5px] font-semibold text-[#f6f2ff]">
                    {team.stadium}
                  </strong>
                </div>

                {coach && (
                  <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#b1a3cc]">
                    <span className="truncate">
                      <span className="text-[#9a8bb8]">Coach: </span>
                      <span className="font-medium text-[#d8c8ff]">{coach}</span>
                    </span>
                    {clubSquad && (
                      <span className="shrink-0 text-[10px] text-[#9a8bb8]">
                        {clubSquad.playerCount} pl.
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-2 text-[11px] leading-[1.45] text-[#9a8bb8]">{team.note}</div>

                <div className="mt-auto flex flex-col gap-2 pt-3.5">
                  <span className={`text-[10px] font-bold uppercase tracking-[0.05em] ${compColor}`}>
                    {team.competition}
                  </span>

                  <div className="no-print flex items-center justify-between gap-2 border-t border-[rgba(178,143,255,0.12)] pt-2.5">
                    <button
                      type="button"
                      onClick={() => onOpenClubSheet(team.code, 'formation')}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] border border-[rgba(167,139,250,0.3)] bg-[rgba(139,92,246,0.16)] px-2.5 py-1 text-[11px] font-semibold text-[#e9d5ff] transition hover:border-[#e8c87a]/60 hover:bg-[rgba(124,58,237,0.32)] hover:text-[#e8c87a]"
                    >
                      <Users className="h-3 w-3" />
                      <span>Squad &amp; XI</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectClubFixtures(team.name)}
                      className="cursor-pointer py-1 text-[11.5px] font-semibold text-[#a78bfa] transition hover:text-[#e8c87a]"
                    >
                      Fixtures →
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
