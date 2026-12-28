import { ChangeEvent, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Lock,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShieldAlert,
  Trash2,
  Upload,
  Users,
  CalendarDays,
  AlertTriangle,
} from 'lucide-react';
import {
  FantasyPlayer,
  FantasyPosition,
  FantasySettings,
  FantasyTeamDoc,
  MatchStatusOverride,
  ScoringRules,
} from '../../types/fantasy';
import { BotolaData } from '../../types/botola';
import { ClubBadge } from '../BrandAssets';
import {
  adminDeleteTeam,
  adminRecalculateAllTeams,
  adminResetTeamChips,
  adminSetTeamSuspended,
  adminUpdateTeamPoints,
  bulkImportPlayersAndStats,
  saveFantasySettings,
  saveMatchStatusOverride,
  savePlayerOverride,
  savePlayerStat,
  saveScoringRules,
} from '../../lib/fantasyService';
import {
  calculateTeamScore,
  exportPlayersToCsv,
  parsePlayersCsv,
  slugifyPlayerId,
} from '../../utils/fantasyEngine';

type AdminSubTab = 'players' | 'scoring' | 'matches' | 'managers';

interface FantasyAdminPanelProps {
  isAdmin: boolean;
  adminUid: string;
  data: BotolaData;
  players: FantasyPlayer[];
  scoringRules: ScoringRules;
  settings: FantasySettings;
  matchStatuses: Record<string, MatchStatusOverride>;
  allTeams: FantasyTeamDoc[];
  onRefresh: () => Promise<void>;
}

export function FantasyAdminPanel({
  isAdmin,
  adminUid,
  data,
  players,
  scoringRules,
  settings,
  matchStatuses,
  allTeams,
  onRefresh,
}: FantasyAdminPanelProps) {
  const [subTab, setSubTab] = useState<AdminSubTab>('players');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Players state
  const [playerQuery, setPlayerQuery] = useState('');
  const [clubFilter, setClubFilter] = useState('ALL');
  const [editingPlayer, setEditingPlayer] = useState<FantasyPlayer | null>(null);
  const [editPrice, setEditPrice] = useState('5.5');
  const [editPos, setEditPos] = useState<FantasyPosition>('MID');
  const [editShirt, setEditShirt] = useState('');
  const [editGoals, setEditGoals] = useState('0');
  const [editAssists, setEditAssists] = useState('0');
  const [editApps, setEditApps] = useState('0');
  const [editCs, setEditCs] = useState('0');
  const [editSaves, setEditSaves] = useState('0');
  const [editYc, setEditYc] = useState('0');
  const [editRc, setEditRc] = useState('0');
  const [editOg, setEditOg] = useState('0');
  const [editLastGw, setEditLastGw] = useState('0');
  const [editIsDemo, setEditIsDemo] = useState(false);
  const [creatingPlayer, setCreatingPlayer] = useState(false);
  const [newName, setNewName] = useState('');
  const [newClub, setNewClub] = useState(data.teams[0]?.code ?? 'WAC');
  const [newPos, setNewPos] = useState<FantasyPosition>('MID');
  const [newShirt, setNewShirt] = useState('');
  const [newPrice, setNewPrice] = useState('5.5');
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Scoring & settings draft
  const [draftScoring, setDraftScoring] = useState<ScoringRules>(scoringRules);
  const [draftSettings, setDraftSettings] = useState<FantasySettings>(settings);

  // Matches state
  const [matchRound, setMatchRound] = useState<number>(settings.currentGameweek || 1);

  // Manager points draft
  const [ptsDraft, setPtsDraft] = useState<Record<string, { total: string; gw: string }>>({});

  const teamByCode = useMemo(
    () => Object.fromEntries(data.teams.map((t) => [t.code, t])),
    [data.teams],
  );

  const filteredPlayers = useMemo(() => {
    const q = playerQuery.trim().toLowerCase();
    return players
      .filter((p) => {
        if (clubFilter !== 'ALL' && p.clubCode !== clubFilter) return false;
        if (!q) return true;
        return p.name.toLowerCase().includes(q) || p.clubCode.toLowerCase().includes(q);
      })
      .slice(0, 60);
  }, [players, playerQuery, clubFilter]);

  const roundMatches = useMemo(
    () => data.matches.filter((m) => m.round === matchRound),
    [data.matches, matchRound],
  );

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl rounded-[22px] border border-[rgba(196,181,253,0.24)] bg-[rgba(22,11,44,0.9)] p-8 text-center shadow-[0_20px_50px_rgba(4,1,14,0.5)]">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-[#e8c87a]/40 bg-[rgba(232,200,122,0.12)] text-[#e8c87a]">
          <Lock className="h-6 w-6" />
        </div>
        <h3 className="mt-4 font-[var(--font-display)] text-2xl font-extrabold text-[#f6f2ff]">
          Admin Control Panel Locked
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#c4b5fd]">
          Local admin controls are currently disabled.
        </p>
      </div>
    );
  }

  const showOk = (text: string) => setNotice({ type: 'ok', text });
  const showErr = (e: unknown) =>
    setNotice({
      type: 'err',
      text: e instanceof Error ? e.message : 'Action failed. Check admin permissions.',
    });

  const openEditPlayer = (p: FantasyPlayer) => {
    setEditingPlayer(p);
    setEditPrice(p.price.toFixed(1));
    setEditPos(p.position);
    setEditShirt(p.shirtNo);
    setEditApps(String(p.stats.appearances));
    setEditGoals(String(p.stats.goals));
    setEditAssists(String(p.stats.assists));
    setEditCs(String(p.stats.cleanSheets));
    setEditSaves(String(p.stats.saves));
    setEditYc(String(p.stats.yellowCards));
    setEditRc(String(p.stats.redCards));
    setEditOg(String(p.stats.ownGoals));
    setEditLastGw(String(p.lastGwPoints));
    setEditIsDemo(p.stats.isDemo);
  };

  const handleSavePlayer = async () => {
    if (!editingPlayer) return;
    setBusy(true);
    setNotice(null);
    try {
      await savePlayerOverride({
        playerId: editingPlayer.id,
        name: editingPlayer.name,
        clubCode: editingPlayer.clubCode,
        position: editPos,
        shirtNo: editShirt || '—',
        price: Math.max(4, Math.min(15, Number(editPrice) || 5.5)),
        verified: true,
      });
      await savePlayerStat({
        playerId: editingPlayer.id,
        appearances: Math.max(0, Math.round(Number(editApps) || 0)),
        minutes: Math.max(0, Math.round((Number(editApps) || 0) * 75)),
        goals: Math.max(0, Math.round(Number(editGoals) || 0)),
        assists: Math.max(0, Math.round(Number(editAssists) || 0)),
        cleanSheets: Math.max(0, Math.round(Number(editCs) || 0)),
        saves: Math.max(0, Math.round(Number(editSaves) || 0)),
        penSaves: editingPlayer.stats.penSaves,
        yellowCards: Math.max(0, Math.round(Number(editYc) || 0)),
        redCards: Math.max(0, Math.round(Number(editRc) || 0)),
        ownGoals: Math.max(0, Math.round(Number(editOg) || 0)),
        lastGwPoints: Math.round(Number(editLastGw) || 0),
        isDemo: editIsDemo,
      });
      setEditingPlayer(null);
      await onRefresh();
      showOk(`Updated ${editingPlayer.name}.`);
    } catch (e) {
      showErr(e);
    } finally {
      setBusy(false);
    }
  };

  const handleExportCsv = () => {
    const csv = exportPlayersToCsv(players);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `botola-fantasy-players-gw${settings.currentGameweek}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showOk(`Exported ${players.length} players to CSV.`);
  };

  const handleImportCsv = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setNotice(null);
    try {
      const text = await file.text();
      const parsed = parsePlayersCsv(text);
      if (parsed.length === 0) {
        setNotice({ type: 'err', text: 'No valid rows found in CSV file.' });
        return;
      }
      const count = await bulkImportPlayersAndStats(parsed);
      await onRefresh();
      showOk(`Imported ${count} player overrides & stats.`);
    } catch (err) {
      showErr(err);
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleSaveScoring = async () => {
    setBusy(true);
    setNotice(null);
    try {
      await saveScoringRules(draftScoring, adminUid);
      await saveFantasySettings(draftSettings, adminUid);
      await onRefresh();
      showOk('Scoring rules and gameweek settings saved.');
    } catch (e) {
      showErr(e);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveMatch = async (
    matchKey: string,
    round: number,
    status: MatchStatusOverride['status'],
    homeGoals: number,
    awayGoals: number,
  ) => {
    setBusy(true);
    setNotice(null);
    try {
      await saveMatchStatusOverride({ matchKey, round, status, homeGoals, awayGoals });
      await onRefresh();
      showOk(`Match ${matchKey} updated (${status}).`);
    } catch (e) {
      showErr(e);
    } finally {
      setBusy(false);
    }
  };

  const handleSuspend = async (uid: string, suspended: boolean) => {
    setBusy(true);
    setNotice(null);
    try {
      await adminSetTeamSuspended(uid, suspended);
      await onRefresh();
      showOk(suspended ? 'Manager suspended.' : 'Manager restored.');
    } catch (e) {
      showErr(e);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveManagerPts = async (t: FantasyTeamDoc) => {
    const d = ptsDraft[t.ownerId];
    const total = Number(d?.total ?? t.totalPoints);
    const gw = Number(d?.gw ?? t.lastGwPoints);
    setBusy(true);
    setNotice(null);
    try {
      await adminUpdateTeamPoints(t.ownerId, Math.round(total), Math.round(gw));
      await onRefresh();
      showOk(`Updated points for ${t.teamName}.`);
    } catch (e) {
      showErr(e);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteTeam = async (t: FantasyTeamDoc) => {
    setBusy(true);
    setNotice(null);
    try {
      await adminDeleteTeam(t.ownerId);
      await onRefresh();
      showOk(`Deleted team ${t.teamName}.`);
    } catch (e) {
      showErr(e);
    } finally {
      setBusy(false);
    }
  };

  const handleResetChips = async (t: FantasyTeamDoc) => {
    setBusy(true);
    setNotice(null);
    try {
      await adminResetTeamChips(t.ownerId);
      await onRefresh();
      showOk(`Reset chips for ${t.teamName}.`);
    } catch (e) {
      showErr(e);
    } finally {
      setBusy(false);
    }
  };

  const handleRecalculateAll = async () => {
    setBusy(true);
    setNotice(null);
    try {
      const pMap = Object.fromEntries(players.map((p) => [p.id, p]));
      const count = await adminRecalculateAllTeams((t) => {
        const tot = calculateTeamScore(
          t.startingIds,
          t.benchIds,
          t.captainId,
          t.viceCaptainId,
          t.activeChip,
          t.transferPenalty,
          pMap,
          'total',
        );
        const gw = calculateTeamScore(
          t.startingIds,
          t.benchIds,
          t.captainId,
          t.viceCaptainId,
          t.activeChip,
          t.transferPenalty,
          pMap,
          'lastGw',
        );
        return { totalPoints: tot.netTotal, lastGwPoints: gw.netTotal };
      });
      await onRefresh();
      showOk(`Recalculated fantasy points for ${count} team(s).`);
    } catch (e) {
      showErr(e);
    } finally {
      setBusy(false);
    }
  };

  const handleCreatePlayer = async () => {
    if (!newName.trim()) {
      setNotice({ type: 'err', text: 'Enter the player name.' });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const playerId = slugifyPlayerId(newClub, newShirt || '99', newName);
      await savePlayerOverride({
        playerId,
        name: newName.trim(),
        clubCode: newClub,
        position: newPos,
        shirtNo: newShirt.trim() || '—',
        price: Math.max(4, Math.min(15, Number(newPrice) || 5.5)),
        verified: true,
      });
      await savePlayerStat({
        playerId,
        appearances: 0,
        minutes: 0,
        goals: 0,
        assists: 0,
        cleanSheets: 0,
        saves: 0,
        penSaves: 0,
        yellowCards: 0,
        redCards: 0,
        ownGoals: 0,
        lastGwPoints: 0,
        isDemo: false,
      });
      setCreatingPlayer(false);
      setNewName('');
      setNewShirt('');
      await onRefresh();
      showOk(`Added ${newName.trim()} (${newClub}).`);
    } catch (e) {
      showErr(e);
    } finally {
      setBusy(false);
    }
  };

  const tabs: Array<{ id: AdminSubTab; label: string; icon: typeof Settings }> = [
    { id: 'players', label: 'Players & CSV', icon: Upload },
    { id: 'scoring', label: 'Scoring & Rules', icon: Settings },
    { id: 'matches', label: 'Matches & GW', icon: CalendarDays },
    { id: 'managers', label: `Managers (${allTeams.length})`, icon: Users },
  ];

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-[#e8c87a]/35 bg-[rgba(28,15,54,0.92)] p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-[rgba(232,200,122,0.16)] text-[#e8c87a]">
            <ShieldAlert className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-[var(--font-display)] text-lg font-extrabold text-[#f6f2ff]">
              Fantasy Admin Console
            </h3>
            <p className="text-xs text-[#c4b5fd]">
              Manage prices, stats, CSV bulk sync, scoring weights, match statuses &amp; teams.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[rgba(196,181,253,0.3)] bg-[rgba(13,7,24,0.7)] px-3 text-xs font-bold text-[#e9d5ff] hover:border-[#e8c87a]"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#e8c87a] px-3 text-xs font-extrabold text-[#160a2e] hover:brightness-105 disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" />
            Import CSV
          </button>
          <input ref={fileRef} type="file" accept=".csv" onChange={handleImportCsv} className="hidden" />
        </div>
      </div>

      {notice && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold ${
            notice.type === 'ok'
              ? 'border-emerald-400/40 bg-emerald-950/50 text-emerald-200'
              : 'border-rose-400/40 bg-rose-950/50 text-rose-200'
          }`}
        >
          {notice.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition ${
                active
                  ? 'border-[#e8c87a] bg-[rgba(124,58,237,0.45)] text-white'
                  : 'border-[rgba(196,181,253,0.2)] bg-[rgba(18,9,36,0.8)] text-[#c4b5fd] hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* PLAYERS SUBTAB */}
      {subTab === 'players' && (
        <div className="rounded-[18px] border border-[rgba(178,143,255,0.22)] bg-[rgba(18,9,36,0.88)] p-4">
          <div className="mb-4 flex flex-wrap gap-2.5">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a78bfa]" />
              <input
                type="text"
                value={playerQuery}
                onChange={(e) => setPlayerQuery(e.target.value)}
                placeholder="Search player or club..."
                className="w-full rounded-xl border border-[rgba(196,181,253,0.25)] bg-[rgba(13,7,24,0.85)] py-2 pl-9 pr-3 text-sm text-[#f6f2ff] placeholder-[#8f7fb3] outline-none focus:border-[#e8c87a]"
              />
            </div>
            <select
              value={clubFilter}
              onChange={(e) => setClubFilter(e.target.value)}
              className="rounded-xl border border-[rgba(196,181,253,0.25)] bg-[rgba(13,7,24,0.85)] px-3 py-2 text-sm text-[#f6f2ff] outline-none focus:border-[#e8c87a]"
            >
              <option value="ALL">All 16 Clubs</option>
              {data.teams.map((t) => (
                <option key={t.code} value={t.code}>
                  {t.code} — {t.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setCreatingPlayer(true)}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-3.5 text-xs font-bold text-white hover:brightness-110"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Player
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-[rgba(196,181,253,0.16)] text-[11px] uppercase tracking-wider text-[#a78bfa]">
                  <th className="py-2 pr-3">Player</th>
                  <th className="py-2 px-2">Pos</th>
                  <th className="py-2 px-2">Price</th>
                  <th className="py-2 px-2">Apps</th>
                  <th className="py-2 px-2">G / A</th>
                  <th className="py-2 px-2">Pts</th>
                  <th className="py-2 px-2">Flag</th>
                  <th className="py-2 pl-2 text-right">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(196,181,253,0.08)]">
                {filteredPlayers.map((p) => (
                  <tr key={p.id} className="hover:bg-white/5">
                    <td className="py-2 pr-3">
                      <div className="flex items-center gap-2">
                        <ClubBadge code={p.clubCode} team={teamByCode[p.clubCode]} size="sm" />
                        <div>
                          <div className="font-bold text-[#f6f2ff]">{p.name}</div>
                          <div className="text-[10.5px] text-[#9a8bb8]">{p.clubCode} · #{p.shirtNo}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-2 font-bold text-[#d8c8ff]">{p.position}</td>
                    <td className="px-2 font-[var(--font-num)] font-bold text-[#e8c87a]">
                      {p.price.toFixed(1)}M
                    </td>
                    <td className="px-2 tabular-nums text-[#d8c8ff]">{p.stats.appearances}</td>
                    <td className="px-2 tabular-nums text-[#d8c8ff]">
                      {p.stats.goals} / {p.stats.assists}
                    </td>
                    <td className="px-2 font-[var(--font-num)] font-extrabold text-white">
                      {p.totalPoints}
                    </td>
                    <td className="px-2">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          p.stats.isDemo
                            ? 'bg-amber-500/20 text-amber-200'
                            : 'bg-emerald-500/20 text-emerald-200'
                        }`}
                      >
                        {p.stats.isDemo ? 'DEMO' : 'ADMIN'}
                      </span>
                    </td>
                    <td className="pl-2 text-right">
                      <button
                        type="button"
                        onClick={() => openEditPlayer(p)}
                        className="cursor-pointer rounded-lg border border-[rgba(196,181,253,0.28)] px-2.5 py-1 text-[11px] font-bold text-[#e9d5ff] hover:border-[#e8c87a] hover:text-[#e8c87a]"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SCORING & SETTINGS SUBTAB */}
      {subTab === 'scoring' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-[18px] border border-[rgba(178,143,255,0.22)] bg-[rgba(18,9,36,0.88)] p-5">
            <h4 className="font-[var(--font-display)] text-base font-extrabold text-[#f6f2ff]">
              Fantasy Scoring Rules
            </h4>
            <p className="mt-1 text-xs text-[#b8a5de]">
              Changes recalculate player totals immediately across the game.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {(
                [
                  ['appearance', 'Appearance'],
                  ['assist', 'Assist'],
                  ['gkGoal', 'GK Goal'],
                  ['defGoal', 'DEF Goal'],
                  ['midGoal', 'MID Goal'],
                  ['fwdGoal', 'FWD Goal'],
                  ['gkCleanSheet', 'GK Clean Sheet'],
                  ['defCleanSheet', 'DEF Clean Sheet'],
                  ['midCleanSheet', 'MID Clean Sheet'],
                  ['gkSavesPerPoint', 'Saves / 1 pt'],
                  ['gkPenaltySave', 'Pen Save'],
                  ['yellowCard', 'Yellow Card'],
                  ['redCard', 'Red Card'],
                  ['ownGoal', 'Own Goal'],
                ] as Array<[keyof ScoringRules, string]>
              ).map(([key, label]) => (
                <label key={key} className="block">
                  <span className="text-[11px] font-semibold text-[#c4b5fd]">{label}</span>
                  <input
                    type="number"
                    value={draftScoring[key]}
                    onChange={(e) =>
                      setDraftScoring((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                    }
                    className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[rgba(13,7,24,0.9)] px-2.5 py-1.5 text-sm font-bold text-white outline-none focus:border-[#e8c87a]"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-[18px] border border-[rgba(178,143,255,0.22)] bg-[rgba(18,9,36,0.88)] p-5">
            <h4 className="font-[var(--font-display)] text-base font-extrabold text-[#f6f2ff]">
              Gameweek &amp; Transfer Rules
            </h4>
            <p className="mt-1 text-xs text-[#b8a5de]">
              Control active gameweek, deadline timestamp, budget, and chip availability.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[11px] font-semibold text-[#c4b5fd]">Current GW (1–30)</span>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={draftSettings.currentGameweek}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({
                      ...prev,
                      currentGameweek: Math.min(30, Math.max(1, Number(e.target.value) || 1)),
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[rgba(13,7,24,0.9)] px-2.5 py-1.5 text-sm font-bold text-white outline-none focus:border-[#e8c87a]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-[#c4b5fd]">Budget (M)</span>
                <input
                  type="number"
                  min={60}
                  max={200}
                  value={draftSettings.initialBudget}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({
                      ...prev,
                      initialBudget: Number(e.target.value) || 100,
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[rgba(13,7,24,0.9)] px-2.5 py-1.5 text-sm font-bold text-white outline-none focus:border-[#e8c87a]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-[#c4b5fd]">Max Players / Club</span>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={draftSettings.maxPerClub}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({
                      ...prev,
                      maxPerClub: Number(e.target.value) || 3,
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[rgba(13,7,24,0.9)] px-2.5 py-1.5 text-sm font-bold text-white outline-none focus:border-[#e8c87a]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-[#c4b5fd]">Free Transfers / GW</span>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={draftSettings.freeTransfersPerGw}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({
                      ...prev,
                      freeTransfersPerGw: Number(e.target.value) || 1,
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[rgba(13,7,24,0.9)] px-2.5 py-1.5 text-sm font-bold text-white outline-none focus:border-[#e8c87a]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-[#c4b5fd]">Transfer Hit Cost</span>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={draftSettings.transferHitCost}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({
                      ...prev,
                      transferHitCost: Number(e.target.value) || 4,
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[rgba(13,7,24,0.9)] px-2.5 py-1.5 text-sm font-bold text-white outline-none focus:border-[#e8c87a]"
                />
              </label>
              <label className="block col-span-2">
                <span className="text-[11px] font-semibold text-[#c4b5fd]">
                  GW Deadline (ISO UTC)
                </span>
                <input
                  type="text"
                  value={draftSettings.gameweekDeadlineIso}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({ ...prev, gameweekDeadlineIso: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[rgba(13,7,24,0.9)] px-2.5 py-1.5 text-sm font-bold text-white outline-none focus:border-[#e8c87a]"
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#e9d5ff]">
                <input
                  type="checkbox"
                  checked={draftSettings.chipsEnabled}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({ ...prev, chipsEnabled: e.target.checked }))
                  }
                  className="accent-[#7c3aed]"
                />
                Enable Special Chips
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#e9d5ff]">
                <input
                  type="checkbox"
                  checked={draftSettings.demoDataNotice}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({ ...prev, demoDataNotice: e.target.checked }))
                  }
                  className="accent-[#7c3aed]"
                />
                Show Demo Data Banner
              </label>
            </div>
            <button
              type="button"
              onClick={handleSaveScoring}
              disabled={busy}
              className="mt-5 inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-sm font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              Save All Scoring &amp; Gameweek Rules
            </button>
          </div>
        </div>
      )}

      {/* MATCHES SUBTAB */}
      {subTab === 'matches' && (
        <div className="rounded-[18px] border border-[rgba(178,143,255,0.22)] bg-[rgba(18,9,36,0.88)] p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h4 className="font-[var(--font-display)] text-base font-extrabold text-[#f6f2ff]">
              Match Status &amp; Postponements
            </h4>
            <select
              value={matchRound}
              onChange={(e) => setMatchRound(Number(e.target.value))}
              className="rounded-xl border border-[rgba(196,181,253,0.25)] bg-[rgba(13,7,24,0.85)] px-3 py-1.5 text-sm font-bold text-[#e8c87a] outline-none"
            >
              {Array.from({ length: 30 }, (_, i) => i + 1).map((r) => (
                <option key={r} value={r}>
                  Round {r} {r === 10 ? '(THE BIG ROUND)' : ''}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2.5">
            {roundMatches.map((m) => {
              const key = `r${m.round}_${m.homeCode}_${m.awayCode}`.replace(/[^a-zA-Z0-9_-]/g, '_');
              const ov = matchStatuses[key];
              const curStatus = ov?.status ?? 'Scheduled';
              const hg = ov?.homeGoals ?? 0;
              const ag = ov?.awayGoals ?? 0;
              return (
                <div
                  key={key}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[rgba(196,181,253,0.16)] bg-[rgba(13,7,24,0.7)] px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-[200px]">
                    <div className="font-bold text-[#f6f2ff]">
                      {m.home} vs {m.away}
                    </div>
                    <div className="text-[11px] text-[#9a8bb8]">
                      {m.date} · {m.kickoff} · {m.stadium}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      defaultValue={curStatus}
                      id={`st-${key}`}
                      className="rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#160a2e] px-2 py-1 text-xs font-bold text-white"
                    >
                      <option value="Scheduled">Scheduled</option>
                      <option value="Live">Live</option>
                      <option value="Finished">Finished</option>
                      <option value="Postponed">Postponed</option>
                    </select>
                    <input
                      id={`hg-${key}`}
                      type="number"
                      min={0}
                      defaultValue={hg}
                      className="w-12 rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#160a2e] px-1.5 py-1 text-center font-bold text-white"
                    />
                    <span className="text-[#9a8bb8]">-</span>
                    <input
                      id={`ag-${key}`}
                      type="number"
                      min={0}
                      defaultValue={ag}
                      className="w-12 rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#160a2e] px-1.5 py-1 text-center font-bold text-white"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        const st = (document.getElementById(`st-${key}`) as HTMLSelectElement)
                          ?.value as MatchStatusOverride['status'];
                        const h = Number(
                          (document.getElementById(`hg-${key}`) as HTMLInputElement)?.value || 0,
                        );
                        const a = Number(
                          (document.getElementById(`ag-${key}`) as HTMLInputElement)?.value || 0,
                        );
                        void handleSaveMatch(key, m.round, st, h, a);
                      }}
                      className="cursor-pointer rounded-lg bg-[#7c3aed] px-3 py-1 font-bold text-white hover:bg-[#8b5cf6]"
                    >
                      Update
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MANAGERS SUBTAB */}
      {subTab === 'managers' && (
        <div className="rounded-[18px] border border-[rgba(178,143,255,0.22)] bg-[rgba(18,9,36,0.88)] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-[#b8a5de]">
              Manage saved teams, points corrections, chip resets, and account status.
            </div>
            <button
              type="button"
              disabled={busy || allTeams.length === 0}
              onClick={handleRecalculateAll}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#e8c87a] to-[#c99b3b] px-3 text-xs font-extrabold text-[#160a2e] hover:brightness-105 disabled:opacity-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Recalculate All Points
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="border-b border-[rgba(196,181,253,0.16)] text-[11px] uppercase tracking-wider text-[#a78bfa]">
                  <th className="py-2 pr-2">Team / Manager</th>
                  <th className="py-2 px-2">Total Pts</th>
                  <th className="py-2 px-2">GW Pts</th>
                  <th className="py-2 px-2">Status</th>
                  <th className="py-2 pl-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(196,181,253,0.08)]">
                {allTeams.map((t) => {
                  const d = ptsDraft[t.ownerId] ?? {
                    total: String(t.totalPoints),
                    gw: String(t.lastGwPoints),
                  };
                  return (
                    <tr key={t.ownerId}>
                      <td className="py-2.5 pr-2">
                        <div className="font-bold text-[#f6f2ff]">{t.teamName}</div>
                        <div className="text-[10.5px] text-[#9a8bb8]">{t.managerName}</div>
                      </td>
                      <td className="px-2">
                        <input
                          type="number"
                          value={d.total}
                          onChange={(e) =>
                            setPtsDraft((prev) => ({
                              ...prev,
                              [t.ownerId]: { ...d, total: e.target.value },
                            }))
                          }
                          className="w-16 rounded border border-[rgba(196,181,253,0.25)] bg-[#13071f] px-1.5 py-1 text-center font-bold text-white"
                        />
                      </td>
                      <td className="px-2">
                        <input
                          type="number"
                          value={d.gw}
                          onChange={(e) =>
                            setPtsDraft((prev) => ({
                              ...prev,
                              [t.ownerId]: { ...d, gw: e.target.value },
                            }))
                          }
                          className="w-14 rounded border border-[rgba(196,181,253,0.25)] bg-[#13071f] px-1.5 py-1 text-center font-bold text-white"
                        />
                      </td>
                      <td className="px-2">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                            t.suspended
                              ? 'bg-rose-500/20 text-rose-200'
                              : 'bg-emerald-500/20 text-emerald-200'
                          }`}
                        >
                          {t.suspended ? 'SUSPENDED' : 'ACTIVE'}
                        </span>
                      </td>
                      <td className="pl-2 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSaveManagerPts(t)}
                            className="cursor-pointer rounded bg-[#7c3aed] px-2 py-1 font-bold text-white hover:bg-[#8b5cf6]"
                          >
                            Save Pts
                          </button>
                          <button
                            type="button"
                            onClick={() => handleResetChips(t)}
                            className="cursor-pointer rounded border border-[rgba(196,181,253,0.3)] px-2 py-1 font-bold text-[#e9d5ff] hover:border-[#e8c87a]"
                          >
                            Reset Chips
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSuspend(t.ownerId, !t.suspended)}
                            className="cursor-pointer rounded border border-amber-400/40 px-2 py-1 font-bold text-amber-200 hover:bg-amber-500/10"
                          >
                            {t.suspended ? 'Restore' : 'Suspend'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTeam(t)}
                            className="cursor-pointer rounded border border-rose-400/40 p-1 text-rose-300 hover:bg-rose-500/15"
                            title="Delete team"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {allTeams.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#9a8bb8]">
                      No saved manager teams yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Player Edit Modal */}
      {editingPlayer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setEditingPlayer(null)}
        >
          <div
            className="w-full max-w-md rounded-[22px] border border-[rgba(196,181,253,0.3)] bg-[#140a2a] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="font-[var(--font-display)] text-lg font-extrabold text-[#f6f2ff]">
              Edit {editingPlayer.name}
            </h4>
            <p className="text-xs text-[#a78bfa]">{editingPlayer.clubName}</p>
            <div className="mt-4 grid grid-cols-3 gap-2.5 text-xs">
              <label>
                <span className="text-[#c4b5fd]">Position</span>
                <select
                  value={editPos}
                  onChange={(e) => setEditPos(e.target.value as FantasyPosition)}
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-2 py-1.5 font-bold text-white"
                >
                  <option value="GK">GK</option>
                  <option value="DEF">DEF</option>
                  <option value="MID">MID</option>
                  <option value="FWD">FWD</option>
                </select>
              </label>
              <label>
                <span className="text-[#c4b5fd]">Price (M)</span>
                <input
                  type="number"
                  step="0.5"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-2 py-1.5 font-bold text-white"
                />
              </label>
              <label>
                <span className="text-[#c4b5fd]">Shirt #</span>
                <input
                  type="text"
                  value={editShirt}
                  onChange={(e) => setEditShirt(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-2 py-1.5 font-bold text-white"
                />
              </label>
              <label>
                <span className="text-[#c4b5fd]">Apps</span>
                <input
                  type="number"
                  value={editApps}
                  onChange={(e) => setEditApps(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-2 py-1.5 font-bold text-white"
                />
              </label>
              <label>
                <span className="text-[#c4b5fd]">Goals</span>
                <input
                  type="number"
                  value={editGoals}
                  onChange={(e) => setEditGoals(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-2 py-1.5 font-bold text-white"
                />
              </label>
              <label>
                <span className="text-[#c4b5fd]">Assists</span>
                <input
                  type="number"
                  value={editAssists}
                  onChange={(e) => setEditAssists(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-2 py-1.5 font-bold text-white"
                />
              </label>
              <label>
                <span className="text-[#c4b5fd]">Clean Sheets</span>
                <input
                  type="number"
                  value={editCs}
                  onChange={(e) => setEditCs(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-2 py-1.5 font-bold text-white"
                />
              </label>
              <label>
                <span className="text-[#c4b5fd]">Saves</span>
                <input
                  type="number"
                  value={editSaves}
                  onChange={(e) => setEditSaves(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-2 py-1.5 font-bold text-white"
                />
              </label>
              <label>
                <span className="text-[#c4b5fd]">Last GW Pts</span>
                <input
                  type="number"
                  value={editLastGw}
                  onChange={(e) => setEditLastGw(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-2 py-1.5 font-bold text-white"
                />
              </label>
              <label>
                <span className="text-[#c4b5fd]">Yellow Cards</span>
                <input
                  type="number"
                  value={editYc}
                  onChange={(e) => setEditYc(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-2 py-1.5 font-bold text-white"
                />
              </label>
              <label>
                <span className="text-[#c4b5fd]">Red Cards</span>
                <input
                  type="number"
                  value={editRc}
                  onChange={(e) => setEditRc(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-2 py-1.5 font-bold text-white"
                />
              </label>
              <label>
                <span className="text-[#c4b5fd]">Own Goals</span>
                <input
                  type="number"
                  value={editOg}
                  onChange={(e) => setEditOg(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-2 py-1.5 font-bold text-white"
                />
              </label>
            </div>
            <label className="mt-3 flex items-center gap-2 text-xs text-[#d8c8ff]">
              <input
                type="checkbox"
                checked={editIsDemo}
                onChange={(e) => setEditIsDemo(e.target.checked)}
                className="accent-[#7c3aed]"
              />
              Mark stats as DEMO DATA
            </label>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingPlayer(null)}
                className="cursor-pointer rounded-xl border border-[rgba(196,181,253,0.25)] px-4 py-2 text-xs font-bold text-[#c4b5fd]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleSavePlayer}
                className="cursor-pointer rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
              >
                Save Override
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Player Modal */}
      {creatingPlayer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setCreatingPlayer(false)}
        >
          <div
            className="w-full max-w-md rounded-[22px] border border-[rgba(196,181,253,0.3)] bg-[#140a2a] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="font-[var(--font-display)] text-lg font-extrabold text-[#f6f2ff]">
              Add New Player
            </h4>
            <p className="text-xs text-[#a78bfa]">
              Register a new player directly into the Fantasy catalog.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <label className="col-span-2">
                <span className="text-[#c4b5fd]">Full Name</span>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Player full name"
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-3 py-2 font-bold text-white outline-none focus:border-[#e8c87a]"
                />
              </label>
              <label>
                <span className="text-[#c4b5fd]">Club</span>
                <select
                  value={newClub}
                  onChange={(e) => setNewClub(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-2 py-2 font-bold text-white"
                >
                  {data.teams.map((t) => (
                    <option key={t.code} value={t.code}>
                      {t.code}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className="text-[#c4b5fd]">Position</span>
                <select
                  value={newPos}
                  onChange={(e) => setNewPos(e.target.value as FantasyPosition)}
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-2 py-2 font-bold text-white"
                >
                  <option value="GK">GK</option>
                  <option value="DEF">DEF</option>
                  <option value="MID">MID</option>
                  <option value="FWD">FWD</option>
                </select>
              </label>
              <label>
                <span className="text-[#c4b5fd]">Shirt #</span>
                <input
                  type="text"
                  value={newShirt}
                  onChange={(e) => setNewShirt(e.target.value)}
                  placeholder="e.g. 10"
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-2 py-2 font-bold text-white"
                />
              </label>
              <label>
                <span className="text-[#c4b5fd]">Price (M)</span>
                <input
                  type="number"
                  step="0.5"
                  min={4}
                  max={15}
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-2 py-2 font-bold text-white"
                />
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreatingPlayer(false)}
                className="cursor-pointer rounded-xl border border-[rgba(196,181,253,0.25)] px-4 py-2 text-xs font-bold text-[#c4b5fd]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleCreatePlayer}
                className="cursor-pointer rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
              >
                Create Player
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
