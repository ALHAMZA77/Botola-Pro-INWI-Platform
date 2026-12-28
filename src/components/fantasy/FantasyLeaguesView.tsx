import { useMemo, useState } from 'react';
import {
  Copy,
  Crown,
  Flame,
  Globe2,
  Lock,
  Plus,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  FantasyLeagueDoc,
  FantasyPlayer,
  FantasyTeamDoc,
  LeagueMemberDoc,
} from '../../types/fantasy';
import { Team } from '../../types/botola';
import { ClubBadge } from '../BrandAssets';
import {
  createFantasyLeague,
  joinLeagueByCode,
  loadLeagueMembers,
  LocalManager,
} from '../../lib/fantasyService';
import { generateLeagueCode } from '../../utils/fantasyEngine';

type BoardTab = 'global' | 'weekly' | 'popular' | 'leagues';

interface FantasyLeaguesViewProps {
  manager: LocalManager;
  myTeam: Pick<FantasyTeamDoc, 'teamName' | 'favoriteClubCode' | 'totalPoints' | 'lastGwPoints'>;
  leaderboard: FantasyTeamDoc[];
  leagues: FantasyLeagueDoc[];
  players: FantasyPlayer[];
  teamByCode: Record<string, Team>;
  onRefresh: () => Promise<void>;
}

export function FantasyLeaguesView({
  manager,
  myTeam,
  leaderboard,
  leagues,
  players,
  teamByCode,
  onRefresh,
}: FantasyLeaguesViewProps) {
  const [tab, setTab] = useState<BoardTab>('global');
  const [leagueName, setLeagueName] = useState('');
  const [leagueType, setLeagueType] = useState<'private' | 'public'>('private');
  const [joinCode, setJoinCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [activeLeague, setActiveLeague] = useState<FantasyLeagueDoc | null>(null);
  const [members, setMembers] = useState<LeagueMemberDoc[]>([]);

  const weeklySorted = useMemo(
    () => [...leaderboard].sort((a, b) => b.lastGwPoints - a.lastGwPoints || b.totalPoints - a.totalPoints),
    [leaderboard],
  );

  const popularPlayers = useMemo(
    () => [...players].sort((a, b) => b.ownershipPct - a.ownershipPct).slice(0, 15),
    [players],
  );

  const handleCreate = async () => {
    if (!leagueName.trim()) {
      setMsg({ type: 'err', text: 'Enter a name for your league.' });
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      const code = generateLeagueCode();
      const created = await createFantasyLeague(manager, leagueName, code, leagueType, myTeam);
      setLeagueName('');
      await onRefresh();
      setMsg({ type: 'ok', text: `League "${created.name}" created! Invite code: ${created.code}` });
    } catch (e) {
      setMsg({ type: 'err', text: e instanceof Error ? e.message : 'Unable to create league.' });
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = async () => {
    if (!joinCode.trim()) {
      setMsg({ type: 'err', text: 'Enter an invite code to join.' });
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      const joined = await joinLeagueByCode(manager, joinCode, myTeam);
      if (!joined) {
        setMsg({ type: 'err', text: 'No league found matching that code.' });
      } else {
        setJoinCode('');
        await onRefresh();
        setMsg({ type: 'ok', text: `Joined "${joined.name}"!` });
      }
    } catch (e) {
      setMsg({ type: 'err', text: e instanceof Error ? e.message : 'Unable to join league.' });
    } finally {
      setBusy(false);
    }
  };

  const openLeague = async (lg: FantasyLeagueDoc) => {
    setActiveLeague(lg);
    const list = await loadLeagueMembers(lg.id);
    setMembers(list);
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['global', 'Global Ranking', Trophy],
            ['weekly', 'Weekly High Scores', Flame],
            ['popular', 'Most Popular Players', Crown],
            ['leagues', 'Private & Public Leagues', Users],
          ] as Array<[BoardTab, string, typeof Trophy]>
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition ${
              tab === id
                ? 'border-[#e8c87a] bg-[rgba(124,58,237,0.45)] text-white'
                : 'border-[rgba(196,181,253,0.2)] bg-[rgba(18,9,36,0.85)] text-[#c4b5fd] hover:text-white'
            }`}
          >
            <Icon className="h-3.5 w-3.5 text-[#e8c87a]" />
            {label}
          </button>
        ))}
      </div>

      {/* GLOBAL & WEEKLY TABLES */}
      {(tab === 'global' || tab === 'weekly') && (
        <div className="overflow-hidden rounded-[20px] border border-[rgba(178,143,255,0.22)] bg-[rgba(18,9,36,0.9)]">
          <div className="flex items-center justify-between border-b border-[rgba(196,181,253,0.16)] bg-[rgba(31,18,56,0.8)] px-4 py-3">
            <h4 className="font-[var(--font-display)] text-base font-extrabold text-[#f6f2ff]">
              {tab === 'global' ? 'Global Manager Leaderboard' : 'Biggest Weekly Scores'}
            </h4>
            <span className="text-[11px] font-semibold text-[#c4b5fd]">
              {leaderboard.length} active managers
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead>
                <tr className="border-b border-[rgba(196,181,253,0.12)] text-[11px] uppercase tracking-wider text-[#a78bfa]">
                  <th className="py-2.5 pl-4 pr-2">Rank</th>
                  <th className="px-2 py-2.5">Team / Manager</th>
                  <th className="px-2 py-2.5">Club</th>
                  <th className="px-2 py-2.5 text-right">GW Pts</th>
                  <th className="py-2.5 pl-2 pr-4 text-right">Total Pts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(196,181,253,0.08)]">
                {(tab === 'global' ? leaderboard : weeklySorted).map((t, idx) => {
                  const isMe = t.ownerId === manager.uid;
                  return (
                    <tr key={t.ownerId} className={isMe ? 'bg-[rgba(124,58,237,0.2)]' : 'hover:bg-white/5'}>
                      <td className="py-3 pl-4 pr-2 font-[var(--font-num)] text-sm font-extrabold text-[#e8c87a]">
                        #{idx + 1}
                      </td>
                      <td className="px-2">
                        <div className="font-bold text-[#f6f2ff]">
                          {t.teamName} {isMe && <span className="ml-1 text-[10px] text-[#e8c87a]">(YOU)</span>}
                        </div>
                        <div className="text-[10.5px] text-[#9a8bb8]">{t.managerName}</div>
                      </td>
                      <td className="px-2">
                        <ClubBadge
                          code={t.favoriteClubCode}
                          team={teamByCode[t.favoriteClubCode]}
                          size="sm"
                        />
                      </td>
                      <td className="px-2 text-right font-[var(--font-num)] font-bold text-emerald-300">
                        {t.lastGwPoints}
                      </td>
                      <td className="py-3 pl-2 pr-4 text-right font-[var(--font-num)] text-sm font-extrabold text-white">
                        {t.totalPoints}
                      </td>
                    </tr>
                  );
                })}
                {leaderboard.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-sm text-[#a78bfa]">
                      Save your squad to appear on the local leaderboard.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MOST POPULAR PLAYERS */}
      {tab === 'popular' && (
        <div className="overflow-hidden rounded-[20px] border border-[rgba(178,143,255,0.22)] bg-[rgba(18,9,36,0.9)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(196,181,253,0.16)] bg-[rgba(31,18,56,0.8)] px-4 py-3">
            <h4 className="font-[var(--font-display)] text-base font-extrabold text-[#f6f2ff]">
              Most Popular Players
            </h4>
            <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10.5px] font-bold text-amber-200">
              DEMO OWNERSHIP %
            </span>
          </div>
          <div className="grid gap-2.5 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {popularPlayers.map((p, i) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[rgba(196,181,253,0.16)] bg-[rgba(13,7,24,0.75)] p-3"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="w-5 font-[var(--font-num)] text-sm font-extrabold text-[#e8c87a]">
                    {i + 1}
                  </span>
                  <ClubBadge code={p.clubCode} team={teamByCode[p.clubCode]} size="sm" />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-white">{p.name}</div>
                    <div className="text-[10.5px] text-[#9a8bb8]">
                      {p.clubCode} · {p.position} · {p.price.toFixed(1)}M
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-[var(--font-num)] text-sm font-extrabold text-[#c4b5fd]">
                    {p.ownershipPct}%
                  </div>
                  <div className="text-[10px] text-emerald-300">{p.totalPoints} pts</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PRIVATE & PUBLIC LEAGUES */}
      {tab === 'leagues' && (
        <div className="space-y-5">
          {msg && (
            <div
              className={`rounded-xl border px-4 py-2.5 text-sm font-semibold ${
                msg.type === 'ok'
                  ? 'border-emerald-400/40 bg-emerald-950/50 text-emerald-200'
                  : 'border-rose-400/40 bg-rose-950/50 text-rose-200'
              }`}
            >
              {msg.text}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-[18px] border border-[rgba(178,143,255,0.22)] bg-[rgba(18,9,36,0.9)] p-4">
              <h4 className="flex items-center gap-2 font-[var(--font-display)] text-base font-extrabold text-[#f6f2ff]">
                <Plus className="h-4 w-4 text-[#e8c87a]" />
                Create a League
              </h4>
              <div className="mt-3 space-y-2.5">
                <input
                  type="text"
                  value={leagueName}
                  onChange={(e) => setLeagueName(e.target.value)}
                  placeholder="e.g. Casablanca Derby Friends"
                  className="w-full rounded-xl border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-3 py-2 text-sm text-white outline-none focus:border-[#e8c87a]"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setLeagueType('private')}
                    className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold ${
                      leagueType === 'private'
                        ? 'border-[#e8c87a] bg-[rgba(232,200,122,0.16)] text-[#f5dfa2]'
                        : 'border-[rgba(196,181,253,0.2)] text-[#b8a5de]'
                    }`}
                  >
                    <Lock className="h-3.5 w-3.5" />
                    Private
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeagueType('public')}
                    className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-bold ${
                      leagueType === 'public'
                        ? 'border-[#e8c87a] bg-[rgba(232,200,122,0.16)] text-[#f5dfa2]'
                        : 'border-[rgba(196,181,253,0.2)] text-[#b8a5de]'
                    }`}
                  >
                    <Globe2 className="h-3.5 w-3.5" />
                    Public
                  </button>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleCreate}
                  className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] py-2.5 text-xs font-bold text-white hover:brightness-110 disabled:opacity-50"
                >
                  Create League &amp; Generate Code
                </button>
              </div>
            </div>

            <div className="rounded-[18px] border border-[rgba(178,143,255,0.22)] bg-[rgba(18,9,36,0.9)] p-4">
              <h4 className="flex items-center gap-2 font-[var(--font-display)] text-base font-extrabold text-[#f6f2ff]">
                <UserPlus className="h-4 w-4 text-[#e8c87a]" />
                Join League by Invite Code
              </h4>
              <p className="mt-1 text-xs text-[#b8a5de]">
                Enter a 6-character code shared by a friend or rival manager.
              </p>
              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="E.G. BTL28X"
                  maxLength={12}
                  className="flex-1 rounded-xl border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-3 py-2 text-sm font-bold uppercase tracking-widest text-[#e8c87a] outline-none focus:border-[#e8c87a]"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleJoin}
                  className="cursor-pointer rounded-xl bg-[#e8c87a] px-4 py-2 text-xs font-extrabold text-[#160a2e] hover:brightness-105 disabled:opacity-50"
                >
                  Join
                </button>
              </div>
            </div>
          </div>

          {/* Leagues List */}
          <div className="grid gap-3 md:grid-cols-2">
            {leagues.map((lg) => (
              <div
                key={lg.id}
                className="flex items-center justify-between gap-3 rounded-[16px] border border-[rgba(196,181,253,0.2)] bg-[rgba(20,10,40,0.88)] p-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-bold text-white">{lg.name}</span>
                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9.5px] font-bold uppercase text-[#c4b5fd]">
                      {lg.type}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-[11px] text-[#9a8bb8]">
                    <span>{lg.memberCount} members</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(lg.code);
                        setMsg({ type: 'ok', text: `Copied invite code ${lg.code}` });
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 font-bold text-[#e8c87a] hover:underline"
                    >
                      <Copy className="h-3 w-3" />
                      {lg.code}
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openLeague(lg)}
                  className="cursor-pointer rounded-lg border border-[rgba(196,181,253,0.3)] px-3 py-1.5 text-xs font-bold text-[#e9d5ff] hover:border-[#e8c87a]"
                >
                  Standings
                </button>
              </div>
            ))}
            {leagues.length === 0 && (
              <div className="col-span-full rounded-[16px] border border-dashed border-[rgba(196,181,253,0.25)] p-8 text-center text-sm text-[#a78bfa]">
                No leagues created yet. Create a Private or Public league above to compete with friends!
              </div>
            )}
          </div>

          {/* Selected League Standings */}
          {activeLeague && (
            <div className="rounded-[18px] border border-[#e8c87a]/40 bg-[rgba(18,9,36,0.95)] p-4">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h4 className="font-[var(--font-display)] text-base font-extrabold text-[#f6f2ff]">
                    {activeLeague.name} — Standings
                  </h4>
                  <div className="text-xs text-[#e8c87a]">Invite code: {activeLeague.code}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveLeague(null)}
                  className="cursor-pointer rounded-lg border border-white/20 px-3 py-1 text-xs font-bold text-[#d8c8ff]"
                >
                  Close
                </button>
              </div>
              <div className="space-y-1.5 text-xs">
                {members.map((m, idx) => (
                  <div
                    key={m.memberId}
                    className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-[var(--font-num)] font-extrabold text-[#e8c87a]">
                        #{idx + 1}
                      </span>
                      <ClubBadge
                        code={m.favoriteClubCode}
                        team={teamByCode[m.favoriteClubCode]}
                        size="sm"
                      />
                      <div>
                        <div className="font-bold text-white">{m.teamName}</div>
                        <div className="text-[10.5px] text-[#9a8bb8]">{m.managerName}</div>
                      </div>
                    </div>
                    <div className="text-right font-[var(--font-num)] font-extrabold text-white">
                      {m.totalPoints} pts
                    </div>
                  </div>
                ))}
                {members.length === 0 && (
                  <div className="py-4 text-center text-[#9a8bb8]">No members loaded yet.</div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
