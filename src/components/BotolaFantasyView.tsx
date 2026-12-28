import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Crown,
  Flame,
  History,
  LayoutDashboard,
  RefreshCw,
  Save,
  Shield,
  ShieldAlert,
  Sparkles,
  Trophy,
  Users,
  Wallet,
  Wand2,
  X,
} from 'lucide-react';
import { BotolaData, SquadsData, Team } from '../types/botola';
import {
  FantasyChipId,
  FantasyFormation,
  FantasyLeagueDoc,
  FantasyPlayer,
  FantasySettings,
  FantasyTeamDoc,
  GameweekHistoryEntry,
  MatchStatusOverride,
  PlayerOverride,
  PlayerStats,
  ScoringRules,
  TransferLogEntry,
} from '../types/fantasy';
import {
  CHIP_META,
  DEFAULT_FANTASY_SETTINGS,
  DEFAULT_SCORING_RULES,
  FORMATION_LIST,
} from '../data/fantasyConfig';
import { QUIZ_MEDIA } from '../data/botolaQuizData';
import {
  buildFantasyPlayerCatalog,
  calculateTeamScore,
  generateBalancedAutoSquad,
  pickStartingXIForFormation,
  validateSquad,
} from '../utils/fantasyEngine';
import {
  getLocalManager,
  loadFantasyConfig,
  loadLeaderboardTeams,
  loadLeagues,
  loadMyFantasyTeam,
  loadOverridesAndStats,
  LocalManager,
  saveFantasyTeam,
  saveLocalManagerName,
} from '../lib/fantasyService';
import { ClubBadge } from './BrandAssets';
import { FantasyPitch } from './fantasy/FantasyPitch';
import { FantasyMarketView } from './fantasy/FantasyMarketView';
import { FantasyLeaguesView } from './fantasy/FantasyLeaguesView';
import { FantasyAdminPanel } from './fantasy/FantasyAdminPanel';

type FantasyTab = 'dashboard' | 'team' | 'market' | 'gameweeks' | 'leagues' | 'admin';

interface BotolaFantasyViewProps {
  data: BotolaData;
  squads: SquadsData | null;
  teamByCode: Record<string, Team>;
}

export function BotolaFantasyView({ data, squads, teamByCode }: BotolaFantasyViewProps) {
  const [subTab, setSubTab] = useState<FantasyTab>('dashboard');
  const [manager, setManager] = useState<LocalManager>(() => getLocalManager());
  const [hasSavedTeam, setHasSavedTeam] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Remote config & overrides
  const [scoringRules, setScoringRules] = useState<ScoringRules>(DEFAULT_SCORING_RULES);
  const [settings, setSettings] = useState<FantasySettings>(DEFAULT_FANTASY_SETTINGS);
  const [overrides, setOverrides] = useState<Record<string, PlayerOverride>>({});
  const [statsMap, setStatsMap] = useState<Record<string, PlayerStats>>({});
  const [matchStatuses, setMatchStatuses] = useState<Record<string, MatchStatusOverride>>({});
  const [leaderboard, setLeaderboard] = useState<FantasyTeamDoc[]>([]);
  const [allTeamsAdmin, setAllTeamsAdmin] = useState<FantasyTeamDoc[]>([]);
  const [leagues, setLeagues] = useState<FantasyLeagueDoc[]>([]);

  // Local editable squad state
  const [teamName, setTeamName] = useState('Atlas Lions XI');
  const [favoriteClubCode, setFavoriteClubCode] = useState('WAC');
  const [formation, setFormation] = useState<FantasyFormation>('4-3-3');
  const [squadIds, setSquadIds] = useState<string[]>([]);
  const [startingIds, setStartingIds] = useState<string[]>([]);
  const [benchIds, setBenchIds] = useState<string[]>([]);
  const [captainId, setCaptainId] = useState('');
  const [viceCaptainId, setViceCaptainId] = useState('');
  const [freeTransfers, setFreeTransfers] = useState(1);
  const [transferPenalty, setTransferPenalty] = useState(0);
  const [activeChip, setActiveChip] = useState<FantasyChipId>('');
  const [chipsUsed, setChipsUsed] = useState<string[]>([]);
  const [freeHitBackup, setFreeHitBackup] = useState<string[] | undefined>(undefined);
  const [transferHistory, setTransferHistory] = useState<TransferLogEntry[]>([]);
  const [gameweekHistory, setGameweekHistory] = useState<GameweekHistoryEntry[]>([]);

  // Interaction state
  const [selectedPlayer, setSelectedPlayer] = useState<FantasyPlayer | null>(null);
  const [replaceTargetId, setReplaceTargetId] = useState<string | null>(null);
  const [showRulesModal, setShowRulesModal] = useState(false);

  // Local mode enables admin controls for editing this browser's Fantasy data
  const isAdmin = true;

  // Build full 428-player catalog
  const players = useMemo(
    () => buildFantasyPlayerCatalog(data.teams, squads, overrides, statsMap, scoringRules),
    [data.teams, squads, overrides, statsMap, scoringRules],
  );

  const playerById = useMemo(
    () => Object.fromEntries(players.map((p) => [p.id, p])),
    [players],
  );

  const notify = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  // Load local Fantasy data from browser storage
  const loadPublicData = useCallback(async () => {
    const [cfg, ovs, lb, lgs, all] = await Promise.all([
      loadFantasyConfig(),
      loadOverridesAndStats(),
      loadLeaderboardTeams(false),
      loadLeagues(),
      loadLeaderboardTeams(true),
    ]);
    setScoringRules(cfg.scoring);
    setSettings(cfg.settings);
    setOverrides(ovs.overrides);
    setStatsMap(ovs.stats);
    setMatchStatuses(ovs.matchStatuses);
    setLeaderboard(lb);
    setLeagues(lgs);
    setAllTeamsAdmin(all);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const localMgr = getLocalManager();
      setManager(localMgr);
      const savedTeam = await loadMyFantasyTeam(localMgr.uid);
      if (!active) return;
      if (savedTeam) {
        setHasSavedTeam(true);
        setTeamName(savedTeam.teamName);
        setFavoriteClubCode(savedTeam.favoriteClubCode);
        setFormation(savedTeam.formation);
        setSquadIds(savedTeam.squadIds);
        setStartingIds(savedTeam.startingIds);
        setBenchIds(savedTeam.benchIds);
        setCaptainId(savedTeam.captainId);
        setViceCaptainId(savedTeam.viceCaptainId);
        setFreeTransfers(savedTeam.freeTransfers);
        setTransferPenalty(savedTeam.transferPenalty);
        setActiveChip(savedTeam.activeChip || '');
        setChipsUsed(savedTeam.chipsUsed || []);
        setFreeHitBackup(savedTeam.freeHitBackup);
        setTransferHistory(savedTeam.transferHistory || []);
        setGameweekHistory(savedTeam.gameweekHistory || []);
      }
      await loadPublicData();
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [loadPublicData]);

  // Seed balanced default squad once catalog is ready if user has no saved squad yet
  useEffect(() => {
    if (loading || squadIds.length > 0 || players.length < 15) return;
    const starter = generateBalancedAutoSquad(players, settings, '4-3-3');
    setSquadIds(starter.squadIds);
    setStartingIds(starter.startingIds);
    setBenchIds(starter.benchIds);
    setCaptainId(starter.captainId);
    setViceCaptainId(starter.viceCaptainId);
    setFreeTransfers(settings.freeTransfersPerGw);
  }, [loading, squadIds.length, players, settings]);

  // Derived squad validation, finances & scoring breakdown
  const validation = useMemo(
    () => validateSquad(squadIds, playerById, settings),
    [squadIds, playerById, settings],
  );

  const teamValue = validation.totalCost;
  const budgetRemaining = Math.round((settings.initialBudget - teamValue) * 10) / 10;

  const totalBreakdown = useMemo(
    () =>
      calculateTeamScore(
        startingIds,
        benchIds,
        captainId,
        viceCaptainId,
        activeChip,
        transferPenalty,
        playerById,
        'total',
      ),
    [startingIds, benchIds, captainId, viceCaptainId, activeChip, transferPenalty, playerById],
  );

  const lastGwBreakdown = useMemo(
    () =>
      calculateTeamScore(
        startingIds,
        benchIds,
        captainId,
        viceCaptainId,
        activeChip,
        transferPenalty,
        playerById,
        'lastGw',
      ),
    [startingIds, benchIds, captainId, viceCaptainId, activeChip, transferPenalty, playerById],
  );

  const overallRank = useMemo(() => {
    const idx = leaderboard.findIndex((t) => t.ownerId === manager.uid);
    return idx >= 0 ? `#${idx + 1}` : leaderboard.length > 0 ? `#${leaderboard.length + 1}` : '#1';
  }, [leaderboard, manager.uid]);

  const weeklyRank = useMemo(() => {
    const sorted = [...leaderboard].sort((a, b) => b.lastGwPoints - a.lastGwPoints);
    const idx = sorted.findIndex((t) => t.ownerId === manager.uid);
    return idx >= 0 ? `#${idx + 1}` : leaderboard.length > 0 ? `#${leaderboard.length + 1}` : '#1';
  }, [leaderboard, manager.uid]);

  const upcomingMatches = useMemo(
    () => data.matches.filter((m) => m.round === settings.currentGameweek).slice(0, 4),
    [data.matches, settings.currentGameweek],
  );

  const topPerformers = useMemo(
    () => [...players].sort((a, b) => b.lastGwPoints - a.lastGwPoints || b.totalPoints - a.totalPoints).slice(0, 5),
    [players],
  );

  const handleManagerNameChange = (name: string) => {
    const updated = saveLocalManagerName(name);
    setManager(updated);
  };

  // Team builder mutations
  const handleFormationChange = (next: FantasyFormation) => {
    setFormation(next);
    const { startingIds: st, benchIds: bn } = pickStartingXIForFormation(squadIds, next, playerById);
    setStartingIds(st);
    setBenchIds(bn);
    if (!st.includes(captainId)) setCaptainId(st[0] ?? '');
    if (!st.includes(viceCaptainId) || viceCaptainId === captainId) {
      setViceCaptainId(st.find((id) => id !== captainId) ?? '');
    }
  };

  const handleAutoPick = () => {
    const starter = generateBalancedAutoSquad(players, settings, formation);
    setSquadIds(starter.squadIds);
    setStartingIds(starter.startingIds);
    setBenchIds(starter.benchIds);
    setCaptainId(starter.captainId);
    setViceCaptainId(starter.viceCaptainId);
    notify('ok', `Auto-picked a balanced ${formation} squad within ${settings.initialBudget}M.`);
  };

  const handleSwapBenchStarter = (p: FantasyPlayer) => {
    const isStarter = startingIds.includes(p.id);
    if (isStarter) {
      // Find first compatible bench player (same pos for GK, any outfield for outfield)
      const candidate = benchIds.find((bid) => {
        const bp = playerById[bid];
        if (!bp) return false;
        return p.position === 'GK' ? bp.position === 'GK' : bp.position !== 'GK';
      });
      if (!candidate) {
        notify('err', 'No compatible substitute available on the bench.');
        return;
      }
      const nextSt = startingIds.map((id) => (id === p.id ? candidate : id));
      const nextBn = benchIds.map((id) => (id === candidate ? p.id : id));
      setStartingIds(nextSt);
      setBenchIds(nextBn);
      if (captainId === p.id) setCaptainId(candidate);
      if (viceCaptainId === p.id) setViceCaptainId(candidate);
      setSelectedPlayer(null);
      notify('ok', `Swapped ${p.name} ↔ ${playerById[candidate]?.name}.`);
    } else {
      const candidate = startingIds.find((sid) => {
        const sp = playerById[sid];
        if (!sp) return false;
        return p.position === 'GK' ? sp.position === 'GK' : sp.position !== 'GK';
      });
      if (!candidate) {
        notify('err', 'No compatible starter available.');
        return;
      }
      const nextSt = startingIds.map((id) => (id === candidate ? p.id : id));
      const nextBn = benchIds.map((id) => (id === p.id ? candidate : id));
      setStartingIds(nextSt);
      setBenchIds(nextBn);
      setSelectedPlayer(null);
      notify('ok', `Brought in ${p.name} for ${playerById[candidate]?.name}.`);
    }
  };

  const handleBuyOrReplace = (playerIn: FantasyPlayer, playerOutId?: string) => {
    const outId =
      playerOutId ??
      squadIds.find((id) => playerById[id]?.position === playerIn.position && !startingIds.includes(id)) ??
      squadIds.find((id) => playerById[id]?.position === playerIn.position);

    if (!outId) {
      notify('err', `No ${playerIn.position} slot available to replace.`);
      return;
    }

    const nextSquad = squadIds.map((id) => (id === outId ? playerIn.id : id));
    const check = validateSquad(nextSquad, playerById, settings);
    if (!check.valid) {
      notify('err', check.errors[0]);
      return;
    }

    setSquadIds(nextSquad);
    setStartingIds((prev) => prev.map((id) => (id === outId ? playerIn.id : id)));
    setBenchIds((prev) => prev.map((id) => (id === outId ? playerIn.id : id)));
    if (captainId === outId) setCaptainId(playerIn.id);
    if (viceCaptainId === outId) setViceCaptainId(playerIn.id);

    // Apply free transfer or -4 hit (waived during Wildcard / Free Hit)
    let hitCost = 0;
    if (activeChip !== 'wildcard' && activeChip !== 'free_hit') {
      if (freeTransfers > 0) {
        setFreeTransfers((prev) => prev - 1);
      } else {
        hitCost = settings.transferHitCost;
        setTransferPenalty((prev) => prev + settings.transferHitCost);
      }
    }

    const outPlayer = playerById[outId];
    setTransferHistory((prev) => [
      {
        id: `tx_${Date.now()}`,
        gameweek: settings.currentGameweek,
        outId,
        outName: outPlayer?.name ?? outId,
        inId: playerIn.id,
        inName: playerIn.name,
        inPrice: playerIn.price,
        costPts: hitCost,
        at: new Date().toISOString(),
      },
      ...prev.slice(0, 29),
    ]);

    setReplaceTargetId(null);
    notify(
      'ok',
      `Transferred in ${playerIn.name} (${playerIn.price.toFixed(1)}M)${hitCost > 0 ? ` · -${hitCost} pt hit` : ''}. Save to persist!`,
    );
  };

  const handleToggleChip = (chip: Exclude<FantasyChipId, ''>) => {
    if (!settings.chipsEnabled) {
      notify('err', 'Chips are currently disabled by the admin.');
      return;
    }
    if (activeChip === chip) {
      // Deactivate & restore Free Hit backup if needed
      if (chip === 'free_hit' && freeHitBackup && freeHitBackup.length === 15) {
        setSquadIds(freeHitBackup);
        const { startingIds: st, benchIds: bn } = pickStartingXIForFormation(
          freeHitBackup,
          formation,
          playerById,
        );
        setStartingIds(st);
        setBenchIds(bn);
        setFreeHitBackup(undefined);
      }
      setActiveChip('');
      notify('ok', `${CHIP_META[chip].label} deactivated.`);
      return;
    }
    if (chipsUsed.includes(chip)) {
      notify('err', `${CHIP_META[chip].label} has already been used this season.`);
      return;
    }
    if (chip === 'free_hit') {
      setFreeHitBackup([...squadIds]);
    }
    setActiveChip(chip);
    notify('ok', `${CHIP_META[chip].label} activated for Gameweek ${settings.currentGameweek}!`);
  };

  const handleSaveTeam = async () => {
    if (!validation.valid) {
      notify('err', validation.errors[0]);
      return;
    }
    setSaving(true);
    try {
      const nextChipsUsed =
        activeChip && !chipsUsed.includes(activeChip) ? [...chipsUsed, activeChip] : chipsUsed;
      const capName = playerById[captainId]?.name ?? '—';
      const nextHistory: GameweekHistoryEntry[] = [
        {
          gameweek: settings.currentGameweek,
          points: lastGwBreakdown.netTotal,
          chipUsed: activeChip,
          captainName: capName,
          savedAt: new Date().toISOString(),
        },
        ...gameweekHistory.filter((h) => h.gameweek !== settings.currentGameweek),
      ].sort((a, b) => b.gameweek - a.gameweek);

      await saveFantasyTeam(
        manager,
        {
          managerName: manager.displayName || 'Local Manager',
          teamName: teamName.trim() || 'My Botola XI',
          favoriteClubCode,
          formation,
          squadIds,
          startingIds,
          benchIds,
          captainId,
          viceCaptainId,
          budgetRemaining,
          teamValue,
          totalPoints: totalBreakdown.netTotal,
          lastGwPoints: lastGwBreakdown.netTotal,
          freeTransfers,
          transferPenalty,
          activeChip,
          chipsUsed: nextChipsUsed,
          freeHitBackup,
          transferHistory,
          gameweekHistory: nextHistory,
          currentGameweek: settings.currentGameweek,
        },
        !hasSavedTeam,
      );
      setHasSavedTeam(true);
      setChipsUsed(nextChipsUsed);
      setGameweekHistory(nextHistory);
      await loadPublicData();
      notify('ok', `Saved "${teamName}" locally in this browser!`);
    } catch (e) {
      notify('err', e instanceof Error ? e.message : 'Unable to save team right now.');
    } finally {
      setSaving(false);
    }
  };

  const handleRefresh = useCallback(async () => {
    await loadPublicData();
  }, [loadPublicData]);

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[420px] w-[min(1240px,calc(100%-24px))] items-center justify-center text-sm font-semibold text-[#d8c8ff]">
        Loading Botola Fantasy…
      </div>
    );
  }

  const navItems: Array<{ id: FantasyTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'team', label: 'My Team & Pitch', icon: Shield },
    { id: 'market', label: 'Transfers & Market', icon: ArrowLeftRight },
    { id: 'gameweeks', label: 'Gameweeks', icon: CalendarDays },
    { id: 'leagues', label: 'Leagues & Ranks', icon: Trophy },
    { id: 'admin', label: 'Admin', icon: ShieldAlert },
  ];

  return (
    <div className="mx-auto mt-7 w-[min(1240px,calc(100%-24px))] space-y-6 sm:w-[min(1240px,calc(100%-48px))]">
      {/* Fantasy Hero Strip */}
      <div className="relative overflow-hidden rounded-[24px] border border-[rgba(196,181,253,0.28)] bg-[#140a2a] p-5 shadow-[0_24px_60px_rgba(4,1,14,0.55)] sm:p-7">
        <img
          src={QUIZ_MEDIA.stadiumNight}
          alt="Moroccan stadium night floodlights"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-28"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d0718]/95 via-[#180a32]/88 to-[#2e1065]/70" />

        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="max-w-[640px]">
            <div className="inline-flex items-center gap-2 rounded-lg border border-[#e8c87a]/40 bg-[rgba(232,200,122,0.12)] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#f5dfa2]">
              <Sparkles className="h-3.5 w-3.5" />
              Botola Pro 2027/28 · {players.length} Players · 16 Clubs
            </div>
            <h2 className="mt-2.5 font-[var(--font-display)] text-[clamp(28px,4.5vw,44px)] font-extrabold leading-[1.02] tracking-tight text-[#f6f2ff]">
              BOTOLA{' '}
              <span className="bg-gradient-to-r from-[#f5dfa2] via-[#e8c87a] to-[#c4b5fd] bg-clip-text text-transparent">
                FANTASY
              </span>
            </h2>
            <p className="mt-1.5 text-sm font-semibold tracking-[0.06em] text-[#d8c8ff]">
              BUILD YOUR DREAM TEAM. RULE THE BOTOLA.
            </p>
          </div>

          {/* Local Manager & Save Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2.5 rounded-xl border border-[rgba(196,181,253,0.28)] bg-[rgba(13,7,24,0.82)] px-3 py-1.5 text-xs">
              <ClubBadge
                code={favoriteClubCode}
                team={teamByCode[favoriteClubCode]}
                size="sm"
              />
              <div>
                <input
                  type="text"
                  value={manager.displayName}
                  onChange={(e) => handleManagerNameChange(e.target.value)}
                  aria-label="Manager name"
                  className="w-[125px] bg-transparent font-bold text-white outline-none focus:text-[#f5dfa2]"
                />
                <div className="text-[10.5px] text-[#e8c87a]">
                  {hasSavedTeam ? 'Saved in browser' : 'Local draft'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSaveTeam}
              disabled={saving}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#e8c87a] to-[#c99b3b] px-4 text-xs font-extrabold text-[#160a2e] shadow-lg transition hover:brightness-105 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving…' : 'Save Team'}
            </button>
          </div>
        </div>
      </div>

      {/* Demo Data Transparency Notice */}
      {settings.demoDataNotice && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/30 bg-amber-950/35 px-4 py-2.5 text-xs text-amber-100">
          <span>
            <strong className="text-amber-300">DEMO DATA:</strong> Player rosters use the verified
            2026/27 snapshot ({players.length} players). Fantasy prices, ownership %, and sample
            match statistics are fictional until updated by an Admin for 2027/28.
          </span>
          <span className="font-bold text-amber-300">GW {settings.currentGameweek} Active</span>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold shadow-lg ${
            toast.type === 'ok'
              ? 'border-emerald-400/40 bg-emerald-950/75 text-emerald-100'
              : 'border-rose-400/40 bg-rose-950/75 text-rose-100'
          }`}
        >
          {toast.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-300" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Sub-navigation Bar */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = subTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id)}
              className={`inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border px-4 text-xs font-extrabold transition ${
                active
                  ? 'border-[#e8c87a] bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-white shadow-[0_6px_18px_rgba(124,58,237,0.4)]'
                  : 'border-[rgba(196,181,253,0.2)] bg-[rgba(22,11,44,0.85)] text-[#c4b5fd] hover:text-white'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#f5dfa2]' : 'text-[#a78bfa]'}`} />
              {item.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setShowRulesModal(true)}
          className="ml-auto inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#e8c87a]/35 bg-[rgba(232,200,122,0.1)] px-3.5 text-xs font-bold text-[#f5dfa2] hover:bg-[rgba(232,200,122,0.2)]"
        >
          <BookOpen className="h-3.5 w-3.5" />
          Scoring Rules
        </button>
      </div>

      {/* DASHBOARD TAB */}
      {subTab === 'dashboard' && (
        <div className="space-y-6">
          {/* KPI Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Total Points', value: totalBreakdown.netTotal, accent: 'text-[#e8c87a]', icon: Trophy },
              { label: `GW ${settings.currentGameweek} Points`, value: lastGwBreakdown.netTotal, accent: 'text-emerald-300', icon: Flame },
              { label: 'Overall Rank', value: overallRank, accent: 'text-[#f6f2ff]', icon: Crown },
              { label: 'Weekly Rank', value: weeklyRank, accent: 'text-[#c4b5fd]', icon: Users },
              { label: 'Team Value', value: `${teamValue.toFixed(1)}M`, accent: 'text-[#f6f2ff]', icon: Shield },
              { label: 'Budget Left', value: `${budgetRemaining.toFixed(1)}M`, accent: 'text-[#e8c87a]', icon: Wallet },
              {
                label: 'Free Transfers',
                value: activeChip === 'wildcard' || activeChip === 'free_hit' ? '∞' : freeTransfers,
                accent: 'text-emerald-300',
                icon: ArrowLeftRight,
              },
              {
                label: 'Current GW',
                value: `GW ${settings.currentGameweek}`,
                accent: 'text-[#c4b5fd]',
                icon: CalendarDays,
              },
            ].map((k) => {
              const Icon = k.icon;
              return (
                <div
                  key={k.label}
                  className="rounded-[18px] border border-[rgba(178,143,255,0.2)] bg-[rgba(22,11,44,0.88)] p-4"
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#a78bfa]">
                    <span>{k.label}</span>
                    <Icon className="h-3.5 w-3.5 text-[#e8c87a]" />
                  </div>
                  <div className={`mt-1.5 font-[var(--font-num)] text-2xl font-extrabold tabular-nums ${k.accent}`}>
                    {k.value}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Special Chips */}
          <div className="rounded-[20px] border border-[rgba(196,181,253,0.24)] bg-[rgba(20,10,40,0.9)] p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-[var(--font-display)] text-lg font-extrabold text-[#f6f2ff]">
                Special Fantasy Chips (1× / Season)
              </h3>
              <span className="text-xs text-[#a78bfa]">
                Deadline: {settings.gameweekDeadlineIso.replace('T', ' ').slice(0, 16)} UTC
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {(['wildcard', 'triple_captain', 'bench_boost', 'free_hit'] as const).map((chip) => {
                const meta = CHIP_META[chip];
                const isActive = activeChip === chip;
                const isUsed = chipsUsed.includes(chip) && !isActive;
                return (
                  <button
                    key={chip}
                    type="button"
                    disabled={isUsed}
                    onClick={() => handleToggleChip(chip)}
                    className={`cursor-pointer rounded-2xl border p-3.5 text-left transition ${
                      isActive
                        ? 'border-[#e8c87a] bg-[linear-gradient(135deg,rgba(124,58,237,0.45),rgba(232,200,122,0.18))] shadow-lg'
                        : isUsed
                          ? 'cursor-not-allowed border-white/10 bg-black/30 opacity-50'
                          : 'border-[rgba(196,181,253,0.22)] bg-[rgba(13,7,24,0.8)] hover:border-[#e8c87a]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-[var(--font-display)] text-sm font-extrabold text-white">
                        {meta.label}
                      </span>
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${
                          isActive
                            ? 'bg-[#e8c87a] text-[#160a2e]'
                            : isUsed
                              ? 'bg-white/10 text-white/60'
                              : 'bg-violet-600/40 text-violet-100'
                        }`}
                      >
                        {isActive ? 'ACTIVE' : isUsed ? 'USED' : meta.short}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[#b8a5de]">
                      {meta.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Upcoming Matches & Top Performers */}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-[20px] border border-[rgba(178,143,255,0.22)] bg-[rgba(20,10,40,0.9)] p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-[var(--font-display)] text-lg font-extrabold text-[#f6f2ff]">
                  Upcoming · GW {settings.currentGameweek}
                </h3>
                <button
                  type="button"
                  onClick={() => setSubTab('gameweeks')}
                  className="cursor-pointer text-xs font-bold text-[#e8c87a] hover:underline"
                >
                  All 30 rounds →
                </button>
              </div>
              <div className="space-y-2.5">
                {upcomingMatches.map((m) => {
                  const homeTeam = data.teams.find((t) => t.name === m.home);
                  const awayTeam = data.teams.find((t) => t.name === m.away);
                  const matchKey = `r${m.round}_${m.homeCode}_${m.awayCode}`.replace(/[^a-zA-Z0-9_-]/g, '_');
                  return (
                    <div
                      key={matchKey}
                      className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-xl border border-[rgba(196,181,253,0.14)] bg-[rgba(13,7,24,0.75)] px-3 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <ClubBadge code={homeTeam?.code ?? m.home} team={homeTeam} size="sm" />
                        <span className="truncate font-bold text-white">{m.home}</span>
                      </div>
                      <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-bold text-[#e8c87a]">
                        {m.kickoff}
                      </span>
                      <div className="flex items-center justify-end gap-2 min-w-0">
                        <span className="truncate font-bold text-white">{m.away}</span>
                        <ClubBadge code={awayTeam?.code ?? m.away} team={awayTeam} size="sm" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-[20px] border border-[rgba(178,143,255,0.22)] bg-[rgba(20,10,40,0.9)] p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-[var(--font-display)] text-lg font-extrabold text-[#f6f2ff]">
                  Top Performers (Sample GW)
                </h3>
                <button
                  type="button"
                  onClick={() => setSubTab('market')}
                  className="cursor-pointer text-xs font-bold text-[#e8c87a] hover:underline"
                >
                  Open market →
                </button>
              </div>
              <div className="space-y-2">
                {topPerformers.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-xl border border-[rgba(196,181,253,0.14)] bg-[rgba(13,7,24,0.75)] px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ClubBadge code={p.clubCode} team={teamByCode[p.clubCode]} size="sm" />
                      <div className="min-w-0">
                        <div className="truncate font-bold text-white">{p.name}</div>
                        <div className="text-[10.5px] text-[#9a8bb8]">
                          {p.clubCode} · {p.position} · {p.price.toFixed(1)}M
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-[var(--font-num)] text-sm font-extrabold text-emerald-300">
                        +{p.lastGwPoints} pts
                      </div>
                      <div className="text-[10px] text-[#9a8bb8]">{p.totalPoints} total</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Latest Gameweek Results & Season History */}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-[20px] border border-[rgba(178,143,255,0.22)] bg-[rgba(20,10,40,0.9)] p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-[var(--font-display)] text-lg font-extrabold text-[#f6f2ff]">
                  Latest Gameweek Results
                </h3>
                <button
                  type="button"
                  onClick={() => setSubTab('gameweeks')}
                  className="cursor-pointer text-xs font-bold text-[#e8c87a] hover:underline"
                >
                  Open Fixtures →
                </button>
              </div>
              {(() => {
                const completed = Object.values(matchStatuses)
                  .filter((ms) => ms.status === 'Finished' || ms.status === 'Live')
                  .slice(0, 4);
                if (completed.length === 0) {
                  return (
                    <div className="rounded-xl border border-dashed border-[rgba(196,181,253,0.22)] p-5 text-center text-xs text-[#b8a5de]">
                      No matches marked Live or Finished yet. Update match scores inside{' '}
                      <button
                        type="button"
                        onClick={() => setSubTab('admin')}
                        className="cursor-pointer font-bold text-[#e8c87a] underline"
                      >
                        Admin → Matches &amp; GW
                      </button>{' '}
                      to display live results here.
                    </div>
                  );
                }
                return (
                  <div className="space-y-2">
                    {completed.map((ms) => {
                      const match = data.matches.find(
                        (m) =>
                          `r${m.round}_${m.homeCode}_${m.awayCode}`.replace(
                            /[^a-zA-Z0-9_-]/g,
                            '_',
                          ) === ms.matchKey,
                      );
                      return (
                        <div
                          key={ms.matchKey}
                          className="flex items-center justify-between rounded-xl border border-[rgba(196,181,253,0.14)] bg-[rgba(13,7,24,0.75)] px-3 py-2 text-xs"
                        >
                          <span className="truncate font-bold text-white">
                            {match ? `${match.home} vs ${match.away}` : ms.matchKey}
                          </span>
                          <span className="shrink-0 font-[var(--font-num)] text-sm font-extrabold text-[#e8c87a]">
                            {ms.homeGoals ?? 0} - {ms.awayGoals ?? 0} · {ms.status.toUpperCase()}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            <div className="rounded-[20px] border border-[rgba(178,143,255,0.22)] bg-[rgba(20,10,40,0.9)] p-5">
              <div className="mb-3 flex items-center gap-2">
                <History className="h-4 w-4 text-[#e8c87a]" />
                <h3 className="font-[var(--font-display)] text-lg font-extrabold text-[#f6f2ff]">
                  Season History
                </h3>
              </div>
              {gameweekHistory.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[rgba(196,181,253,0.22)] p-5 text-center text-xs text-[#b8a5de]">
                  Save your squad to record your Gameweek {settings.currentGameweek} snapshot and
                  build your season history.
                </div>
              ) : (
                <div className="space-y-2 text-xs">
                  {gameweekHistory.slice(0, 5).map((h) => (
                    <div
                      key={h.gameweek}
                      className="flex items-center justify-between rounded-xl border border-[rgba(196,181,253,0.14)] bg-[rgba(13,7,24,0.75)] px-3 py-2"
                    >
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-violet-500/25 px-2 py-0.5 text-[10px] font-bold text-[#d8c8ff]">
                          GW {h.gameweek}
                        </span>
                        <span className="text-[#c4b5fd]">C: {h.captainName}</span>
                        {h.chipUsed && (
                          <span className="rounded bg-[#e8c87a]/20 px-1.5 py-0.5 text-[9.5px] font-bold text-[#f5dfa2]">
                            {h.chipUsed.replace('_', ' ').toUpperCase()}
                          </span>
                        )}
                      </div>
                      <span className="font-[var(--font-num)] text-sm font-extrabold text-emerald-300">
                        {h.points} pts
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MY TEAM & PITCH TAB */}
      {subTab === 'team' && (
        <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
          <div className="space-y-4">
            {/* Team Name, Favorite Club & Formation Toolbar */}
            <div className="flex flex-wrap items-end gap-3 rounded-[18px] border border-[rgba(196,181,253,0.24)] bg-[rgba(22,11,44,0.9)] p-4">
              <label className="min-w-[180px] flex-1">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#a78bfa]">
                  Team Name
                </span>
                <input
                  type="text"
                  value={teamName}
                  maxLength={60}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-3 py-2 text-sm font-bold text-white outline-none focus:border-[#e8c87a]"
                />
              </label>
              <label className="min-w-[130px]">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#a78bfa]">
                  Club Crest
                </span>
                <select
                  value={favoriteClubCode}
                  onChange={(e) => setFavoriteClubCode(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-2.5 py-2 text-xs font-bold text-white outline-none"
                >
                  {data.teams.map((t) => (
                    <option key={t.code} value={t.code}>
                      {t.code}
                    </option>
                  ))}
                </select>
              </label>
              <label className="min-w-[110px]">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#a78bfa]">
                  Formation
                </span>
                <select
                  value={formation}
                  onChange={(e) => handleFormationChange(e.target.value as FantasyFormation)}
                  className="mt-1 w-full rounded-xl border border-[rgba(196,181,253,0.25)] bg-[#0d0718] px-2.5 py-2 text-xs font-bold text-[#e8c87a] outline-none"
                >
                  {FORMATION_LIST.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={handleAutoPick}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[rgba(196,181,253,0.3)] bg-[rgba(124,58,237,0.28)] px-3.5 text-xs font-bold text-white hover:border-[#e8c87a]"
              >
                <Wand2 className="h-3.5 w-3.5 text-[#e8c87a]" />
                Auto-Pick
              </button>
            </div>

            {/* Position Quotas Bar */}
            <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
              {(
                [
                  ['GK', validation.counts.GK, 2],
                  ['DEF', validation.counts.DEF, 5],
                  ['MID', validation.counts.MID, 5],
                  ['FWD', validation.counts.FWD, 3],
                ] as const
              ).map(([pos, have, need]) => {
                const ok = have === need;
                return (
                  <div
                    key={pos}
                    className={`rounded-xl border py-2 font-bold ${
                      ok
                        ? 'border-emerald-400/35 bg-emerald-950/35 text-emerald-200'
                        : 'border-rose-400/35 bg-rose-950/35 text-rose-200'
                    }`}
                  >
                    {pos}: {have}/{need}
                  </div>
                );
              })}
            </div>

            {!validation.valid && (
              <div className="rounded-xl border border-rose-400/40 bg-rose-950/45 p-3 text-xs text-rose-100">
                <div className="font-bold text-rose-300">Squad Validation Issues:</div>
                <ul className="mt-1 list-disc pl-5 space-y-0.5">
                  {validation.errors.map((err) => (
                    <li key={err}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            <FantasyPitch
              formation={formation}
              startingIds={startingIds}
              benchIds={benchIds}
              captainId={captainId}
              viceCaptainId={viceCaptainId}
              activeChip={activeChip}
              playerById={playerById}
              teamByCode={teamByCode}
              scoreBreakdown={totalBreakdown}
              selectedSlotId={selectedPlayer?.id}
              onSelectPlayer={(p) => setSelectedPlayer(p)}
            />
          </div>

          {/* Right Sidebar: Selected Player Inspector + Score Breakdown */}
          <div className="space-y-4">
            {selectedPlayer ? (
              <div className="rounded-[20px] border border-[#e8c87a]/45 bg-[rgba(22,11,44,0.94)] p-4 shadow-xl">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <ClubBadge
                      code={selectedPlayer.clubCode}
                      team={teamByCode[selectedPlayer.clubCode]}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="truncate font-[var(--font-display)] text-base font-extrabold text-white">
                        {selectedPlayer.name}
                      </div>
                      <div className="text-xs text-[#c4b5fd]">
                        {selectedPlayer.clubName} · {selectedPlayer.position} ·{' '}
                        {selectedPlayer.price.toFixed(1)}M
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedPlayer(null)}
                    className="cursor-pointer rounded-lg p-1 text-[#a78bfa] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-4 gap-1.5 text-center text-[11px]">
                  {[
                    ['PTS', selectedPlayer.totalPoints],
                    ['G', selectedPlayer.stats.goals],
                    ['A', selectedPlayer.stats.assists],
                    ['CS', selectedPlayer.stats.cleanSheets],
                  ].map(([lbl, v]) => (
                    <div key={String(lbl)} className="rounded-lg bg-white/5 py-2">
                      <div className="text-[9.5px] font-bold text-[#a78bfa]">{lbl}</div>
                      <div className="font-[var(--font-num)] text-base font-extrabold text-[#e8c87a]">
                        {v}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 grid gap-2">
                  {startingIds.includes(selectedPlayer.id) && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          if (viceCaptainId === selectedPlayer.id) setViceCaptainId(captainId);
                          setCaptainId(selectedPlayer.id);
                          notify('ok', `${selectedPlayer.name} is now your Captain!`);
                        }}
                        className="cursor-pointer rounded-xl bg-[#e8c87a] py-2 text-xs font-extrabold text-[#160a2e] hover:brightness-105"
                      >
                        Make Captain ({activeChip === 'triple_captain' ? '3×' : '2×'})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (captainId === selectedPlayer.id) setCaptainId(viceCaptainId);
                          setViceCaptainId(selectedPlayer.id);
                          notify('ok', `${selectedPlayer.name} is now your Vice-Captain.`);
                        }}
                        className="cursor-pointer rounded-xl border border-[#e8c87a]/45 py-2 text-xs font-bold text-[#f5dfa2] hover:bg-[#e8c87a]/10"
                      >
                        Make Vice-Captain
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSwapBenchStarter(selectedPlayer)}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[rgba(196,181,253,0.3)] bg-[rgba(124,58,237,0.35)] py-2 text-xs font-bold text-white hover:bg-[#7c3aed]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {startingIds.includes(selectedPlayer.id) ? 'Send to Bench' : 'Move to Starting XI'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReplaceTargetId(selectedPlayer.id);
                      setSubTab('market');
                    }}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    Replace in Transfer Market
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-[20px] border border-dashed border-[rgba(196,181,253,0.28)] bg-[rgba(22,11,44,0.65)] p-5 text-center text-xs text-[#b8a5de]">
                Tap any player badge on the pitch or bench to assign Captain, Vice-Captain, swap
                with a substitute, or transfer in a replacement.
              </div>
            )}

            {/* Live Points Breakdown */}
            <div className="rounded-[20px] border border-[rgba(178,143,255,0.22)] bg-[rgba(20,10,40,0.9)] p-4 text-xs">
              <h4 className="font-[var(--font-display)] text-base font-extrabold text-[#f6f2ff]">
                Score Breakdown
              </h4>
              <div className="mt-3 space-y-2 text-[#d8c8ff]">
                <div className="flex justify-between">
                  <span>Starting XI</span>
                  <span className="font-bold text-white">{totalBreakdown.startingTotal} pts</span>
                </div>
                <div className="flex justify-between">
                  <span>Captain Bonus {totalBreakdown.viceCaptainActivated ? '(VC Fallback)' : ''}</span>
                  <span className="font-bold text-[#e8c87a]">+{totalBreakdown.captainBonus} pts</span>
                </div>
                <div className="flex justify-between">
                  <span>Bench Boost</span>
                  <span className="font-bold text-emerald-300">
                    {totalBreakdown.benchBoostActive ? `+${totalBreakdown.benchTotal} pts` : 'Off'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Transfer Hits</span>
                  <span className="font-bold text-rose-300">
                    -{totalBreakdown.transferPenalty} pts
                  </span>
                </div>
                <div className="border-t border-white/10 pt-2 flex justify-between text-sm font-extrabold">
                  <span className="text-white">Net Total</span>
                  <span className="text-[#e8c87a]">{totalBreakdown.netTotal} pts</span>
                </div>
              </div>
              {totalBreakdown.autoSubs.length > 0 && (
                <div className="mt-3 rounded-lg bg-white/5 p-2.5 text-[11px] text-[#c4b5fd]">
                  <div className="font-bold text-emerald-300">Auto-Subs Applied:</div>
                  {totalBreakdown.autoSubs.map((s) => (
                    <div key={s.outId}>
                      {s.outName} → {s.inName}
                    </div>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={handleSaveTeam}
                disabled={saving}
                className="mt-4 flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] text-xs font-extrabold text-white shadow-lg hover:brightness-110 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Saving…' : 'Save Squad Locally'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MARKET & GAMEWEEKS */}
      {(subTab === 'market' || subTab === 'gameweeks') && (
        <FantasyMarketView
          mode={subTab}
          data={data}
          teamByCode={teamByCode}
          players={players}
          squadIds={squadIds}
          budgetRemaining={budgetRemaining}
          freeTransfers={freeTransfers}
          activeChip={activeChip}
          settings={settings}
          matchStatuses={matchStatuses}
          replaceTargetId={replaceTargetId}
          transferHistory={transferHistory}
          onClearReplaceTarget={() => setReplaceTargetId(null)}
          onStartReplace={(id) => {
            setReplaceTargetId(id);
            setSubTab('market');
          }}
          onBuyOrReplace={handleBuyOrReplace}
        />
      )}

      {/* LEAGUES & LEADERBOARDS */}
      {subTab === 'leagues' && (
        <FantasyLeaguesView
          manager={manager}
          myTeam={{
            teamName,
            favoriteClubCode,
            totalPoints: totalBreakdown.netTotal,
            lastGwPoints: lastGwBreakdown.netTotal,
          }}
          leaderboard={leaderboard}
          leagues={leagues}
          players={players}
          teamByCode={teamByCode}
          onRefresh={handleRefresh}
        />
      )}

      {/* ADMIN CONTROL PANEL */}
      {subTab === 'admin' && (
        <FantasyAdminPanel
          isAdmin={isAdmin}
          adminUid={manager.uid}
          data={data}
          players={players}
          scoringRules={scoringRules}
          settings={settings}
          matchStatuses={matchStatuses}
          allTeams={allTeamsAdmin}
          onRefresh={handleRefresh}
        />
      )}

      {/* Scoring Rules Modal */}
      {showRulesModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowRulesModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-[24px] border border-[rgba(196,181,253,0.35)] bg-[#140a2a] p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="font-[var(--font-display)] text-xl font-extrabold text-[#f6f2ff]">
                  Fantasy Scoring Rules
                </h4>
                <p className="mt-0.5 text-xs text-[#b8a5de]">
                  Proposed game rules (not official FRMF regulations). Editable inside Admin.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRulesModal(false)}
                className="cursor-pointer rounded-xl border border-white/15 p-1.5 text-[#c4b5fd] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              {[
                ['Appearance', `+${scoringRules.appearance}`],
                ['Assist', `+${scoringRules.assist}`],
                ['GK Goal', `+${scoringRules.gkGoal}`],
                ['DEF Goal', `+${scoringRules.defGoal}`],
                ['MID Goal', `+${scoringRules.midGoal}`],
                ['FWD Goal', `+${scoringRules.fwdGoal}`],
                ['GK Clean Sheet', `+${scoringRules.gkCleanSheet}`],
                ['DEF Clean Sheet', `+${scoringRules.defCleanSheet}`],
                ['MID Clean Sheet', `+${scoringRules.midCleanSheet}`],
                [`Every ${scoringRules.gkSavesPerPoint} GK Saves`, '+1'],
                ['Penalty Save (GK)', `+${scoringRules.gkPenaltySave}`],
                ['Yellow Card', `${scoringRules.yellowCard}`],
                ['Red Card', `${scoringRules.redCard}`],
                ['Own Goal', `${scoringRules.ownGoal}`],
              ].map(([label, pts]) => (
                <div
                  key={label}
                  className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2"
                >
                  <span className="text-[#d8c8ff]">{label}</span>
                  <span
                    className={`font-[var(--font-num)] font-extrabold ${
                      pts.startsWith('-') ? 'text-rose-300' : 'text-emerald-300'
                    }`}
                  >
                    {pts}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-4 rounded-xl border border-[#e8c87a]/25 bg-[rgba(232,200,122,0.08)] p-3 text-[11.5px] leading-relaxed text-[#f5dfa2]">
              Captain scores <strong>2×</strong> (or <strong>3×</strong> with Triple Captain). If
              the Captain does not play, the Vice-Captain automatically takes the armband. Auto-subs
              replace non-playing starters while preserving valid formation minimums (3 DEF, 2 MID,
              1 FWD).
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
