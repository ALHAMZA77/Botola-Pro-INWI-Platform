import { ArrowLeftRight, Crown, Shield, Star } from 'lucide-react';
import {
  FantasyChipId,
  FantasyFormation,
  FantasyPlayer,
  TeamScoreBreakdown,
} from '../../types/fantasy';
import { FORMATIONS } from '../../data/fantasyConfig';
import { Team } from '../../types/botola';
import { ClubBadge } from '../BrandAssets';

interface FantasyPitchProps {
  formation: FantasyFormation;
  startingIds: string[];
  benchIds: string[];
  captainId: string;
  viceCaptainId: string;
  activeChip: FantasyChipId;
  playerById: Record<string, FantasyPlayer>;
  teamByCode: Record<string, Team>;
  scoreBreakdown?: TeamScoreBreakdown;
  selectedSlotId?: string | null;
  onSelectPlayer: (player: FantasyPlayer) => void;
  onSwapWithBench?: (starterId: string) => void;
  onSetCaptain?: (playerId: string) => void;
  onSetViceCaptain?: (playerId: string) => void;
}

export function FantasyPitch({
  formation,
  startingIds,
  benchIds,
  captainId,
  viceCaptainId,
  activeChip,
  playerById,
  teamByCode,
  scoreBreakdown,
  selectedSlotId,
  onSelectPlayer,
}: FantasyPitchProps) {
  const starters = startingIds.map((id) => playerById[id]).filter(Boolean);
  const bench = benchIds.map((id) => playerById[id]).filter(Boolean);
  const req = FORMATIONS[formation];

  const rows: Array<{ label: string; players: FantasyPlayer[] }> = [
    { label: 'FWD', players: starters.filter((p) => p.position === 'FWD').slice(0, req.fwd) },
    { label: 'MID', players: starters.filter((p) => p.position === 'MID').slice(0, req.mid) },
    { label: 'DEF', players: starters.filter((p) => p.position === 'DEF').slice(0, req.def) },
    { label: 'GK', players: starters.filter((p) => p.position === 'GK').slice(0, req.gk) },
  ];

  const renderNode = (p: FantasyPlayer, isBench = false) => {
    const isCap = p.id === captainId;
    const isVc = p.id === viceCaptainId;
    const isSelected = selectedSlotId === p.id;
    const ptsObj = scoreBreakdown?.playerPoints[p.id];
    const displayPts = ptsObj ? ptsObj.applied : p.totalPoints;
    const shortName = p.name.split(' ').slice(-1)[0];

    return (
      <button
        key={p.id}
        type="button"
        onClick={() => onSelectPlayer(p)}
        className={`group relative flex w-[68px] flex-col items-center rounded-[12px] p-1 text-center transition duration-150 hover:-translate-y-0.5 active:scale-95 sm:w-[96px] sm:p-1.5 ${
          isSelected
            ? 'ring-2 ring-[#e8c87a] bg-[rgba(232,200,122,0.18)]'
            : 'hover:bg-[rgba(255,255,255,0.08)]'
        }`}
      >
        {/* Armband indicator */}
        {(isCap || isVc) && (
          <span
            title={isCap ? (activeChip === 'triple_captain' ? 'Triple Captain' : 'Captain') : 'Vice-Captain'}
            className={`absolute -top-1 right-0.5 z-10 grid h-5 min-w-[20px] place-items-center rounded-full px-1 font-[var(--font-display)] text-[9.5px] font-extrabold shadow-md sm:right-2 ${
              isCap
                ? 'bg-[#e8c87a] text-[#180a2f]'
                : 'border border-[#e8c87a]/70 bg-[#2e1065] text-[#f5dfa2]'
            }`}
          >
            {isCap ? (activeChip === 'triple_captain' ? 'TC' : 'C') : 'V'}
          </span>
        )}

        {/* Crest */}
        <div
          className={`relative grid place-items-center rounded-[12px] border p-1 shadow-[0_8px_18px_rgba(0,0,0,0.45)] backdrop-blur-sm ${
            isBench
              ? 'border-[rgba(196,181,253,0.3)] bg-[rgba(18,9,36,0.88)]'
              : 'border-[rgba(255,255,255,0.28)] bg-[rgba(16,8,34,0.82)] group-hover:border-[#e8c87a]'
          }`}
        >
          <ClubBadge code={p.clubCode} team={teamByCode[p.clubCode]} size="md" />
        </div>

        {/* Name Bar */}
        <div className="mt-1 w-full truncate rounded-t-[6px] bg-[rgba(13,7,24,0.92)] px-1 py-0.5 text-[10px] font-bold leading-tight text-[#f6f2ff] sm:text-[11px]">
          {shortName}
        </div>
        {/* Price / Points Footer */}
        <div
          className={`flex w-full items-center justify-center gap-1 rounded-b-[6px] px-1 py-0.5 font-[var(--font-num)] text-[11px] font-extrabold leading-none tabular-nums sm:text-[12px] ${
            isBench && activeChip !== 'bench_boost'
              ? 'bg-[rgba(76,29,149,0.75)] text-[#e9d5ff]'
              : isCap
                ? 'bg-gradient-to-r from-[#e8c87a] to-[#c99b3b] text-[#180a2f]'
                : 'bg-[rgba(124,58,237,0.85)] text-white'
          }`}
        >
          <span>{displayPts}</span>
          <span className="text-[9px] opacity-80">pts</span>
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-4">
      {/* Main Pitch Surface */}
      <div className="relative overflow-hidden rounded-[22px] border border-[rgba(196,181,253,0.28)] bg-[linear-gradient(180deg,#0f3524_0%,#14452e_50%,#0e3121_100%)] px-2 py-5 shadow-[0_24px_60px_rgba(4,1,14,0.6)] sm:px-6 sm:py-7">
        {/* Striped turf overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'repeating-linear-gradient(180deg, rgba(255,255,255,0.035) 0 12.5%, transparent 12.5% 25%)',
          }}
        />
        {/* Crisp Pitch Lines SVG */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 680"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
        >
          <g fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="2">
            <rect x="20" y="20" width="560" height="640" rx="8" />
            <line x1="20" y1="340" x2="580" y2="340" />
            <circle cx="300" cy="340" r="68" />
            <rect x="150" y="20" width="300" height="100" />
            <rect x="150" y="560" width="300" height="100" />
            <rect x="225" y="20" width="150" height="38" />
            <rect x="225" y="622" width="150" height="38" />
          </g>
        </svg>

        {/* Subtle Top Header */}
        <div className="relative z-10 mb-4 flex items-center justify-between px-2 text-[11px] font-bold tracking-[0.1em] text-[#dcfce7]">
          <span className="inline-flex items-center gap-1.5">
            <Shield className="h-3.5 w-3.5 text-[#e8c87a]" />
            STARTING XI · {formation}
          </span>
          {activeChip && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#e8c87a] px-2 py-0.5 text-[10.5px] font-extrabold text-[#160a2e]">
              <Star className="h-3 w-3 fill-current" />
              {activeChip.replace('_', ' ').toUpperCase()}
            </span>
          )}
        </div>

        {/* 4 Lines */}
        <div className="relative z-10 flex min-h-[420px] flex-col justify-between gap-5 sm:min-h-[490px] sm:gap-6">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-center gap-1.5 sm:gap-4">
              {row.players.map((p) => renderNode(p, false))}
              {row.players.length === 0 && (
                <div className="rounded-lg border border-dashed border-white/30 px-4 py-2 text-xs text-white/70">
                  Empty {row.label}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Substitutes Bench */}
      <div className="rounded-[18px] border border-[rgba(178,143,255,0.24)] bg-[rgba(22,11,44,0.88)] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold tracking-[0.1em] text-[#c4b5fd]">
          <span className="inline-flex items-center gap-1.5">
            <ArrowLeftRight className="h-3.5 w-3.5 text-[#e8c87a]" />
            BENCH (AUTO-SUB ORDER)
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-[#b8a5de]">
            <Crown className="h-3.5 w-3.5 text-[#e8c87a]" />
            {activeChip === 'bench_boost'
              ? 'Bench Boost Active — All count!'
              : 'Tap any player to inspect, swap, or captain'}
          </span>
        </div>
        <div className="grid grid-cols-4 justify-items-center gap-1.5 sm:gap-3">
          {bench.map((p, idx) => (
            <div key={p.id} className="flex flex-col items-center">
              <span className="mb-1 text-[9.5px] font-bold text-[#9a8bb8]">
                {idx === 0 && p.position === 'GK' ? 'GK SUB' : `SUB ${idx + 1}`}
              </span>
              {renderNode(p, true)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
