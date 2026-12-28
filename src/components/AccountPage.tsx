import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Heart,
  HeartCrack,
  LogOut,
  MessageSquare,
  Newspaper,
  Shield,
  Trophy,
  UserPlus,
} from 'lucide-react';
import { BotolaData, Team } from '../types/botola';
import {
  ACCOUNT_CHANGED_EVENT,
  PublicAccount,
  getCurrentAccount,
  registerLocalAccount,
  signInLocalAccount,
  signOutLocalAccount,
  updateLocalAccountProfile,
} from '../lib/localAccount';
import { getActorEngagementSummary, loadNewsEngagement } from '../lib/newsEngagement';
import { ClubBadge } from './BrandAssets';
import { AppPage } from './Header';

interface AccountPageProps {
  data: BotolaData;
  teamByCode: Record<string, Team>;
  onNavigatePage: (page: AppPage) => void;
}

export function AccountPage({ data, teamByCode, onNavigatePage }: AccountPageProps) {
  const [account, setAccount] = useState<PublicAccount | null>(() => getCurrentAccount());
  const [mode, setMode] = useState<'signup' | 'signin'>('signup');
  const [showPassword, setShowPassword] = useState(false);

  // Sign up fields
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [favoriteClubCode, setFavoriteClubCode] = useState('WAC');

  // Sign in fields
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Profile edit fields
  const [editName, setEditName] = useState('');
  const [editClub, setEditClub] = useState('WAC');
  const [savedNotice, setSavedNotice] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const sync = () => setAccount(getCurrentAccount());
    window.addEventListener(ACCOUNT_CHANGED_EVENT, sync);
    return () => window.removeEventListener(ACCOUNT_CHANGED_EVENT, sync);
  }, []);

  useEffect(() => {
    if (account) {
      setEditName(account.displayName);
      setEditClub(account.favoriteClubCode);
    }
  }, [account]);

  const activity = useMemo(() => {
    if (!account) return { likes: 0, dislikes: 0, comments: 0 };
    return getActorEngagementSummary(loadNewsEngagement(), account.id);
  }, [account]);

  const handleSignUp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await registerLocalAccount({
      displayName,
      username,
      email,
      password,
      favoriteClubCode,
    });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setAccount(result.account);
    setDisplayName('');
    setUsername('');
    setEmail('');
    setPassword('');
  };

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await signInLocalAccount({
      identifier,
      password: loginPassword,
    });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setAccount(result.account);
    setIdentifier('');
    setLoginPassword('');
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    const updated = updateLocalAccountProfile({
      displayName: editName,
      favoriteClubCode: editClub,
    });
    if (updated) {
      setAccount(updated);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2400);
    }
  };

  const handleSignOut = () => {
    signOutLocalAccount();
    setAccount(null);
    setError(null);
  };

  const favTeam = account ? teamByCode[account.favoriteClubCode] : undefined;

  return (
    <section className="relative pb-20 pt-8 sm:pt-12">
      <div className="mx-auto w-[min(1120px,calc(100%-24px))] sm:w-[min(1120px,calc(100%-48px))]">
        <button
          type="button"
          onClick={() => onNavigatePage('home')}
          className="mb-6 inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[rgba(196,181,253,0.28)] bg-[rgba(31,18,56,0.72)] px-4 text-[12px] font-semibold text-[#d8c8ff] backdrop-blur-md transition hover:border-[#e8c87a]/60 hover:text-[#e8c87a]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Botola Pro</span>
        </button>

        {!account ? (
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-[0.95fr_1.05fr]">
            {/* Left Intro Panel */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-[rgba(196,181,253,0.28)] bg-[radial-gradient(ellipse_70%_70%_at_90%_10%,rgba(124,58,237,0.34),transparent_62%),linear-gradient(155deg,#1d0f3a_0%,#120923_62%,#0d0718_100%)] p-6 sm:p-8">
              <div className="zellige-pattern pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
              <div className="relative">
                <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#e8c87a]">
                  Botola Pro Supporter Profile
                </div>
                <h1 className="mt-2 font-[var(--font-display)] text-[clamp(30px,4.2vw,48px)] font-extrabold leading-[1.04] text-[#f6f2ff]">
                  Join the{' '}
                  <span className="gradient-hero-text">Botola Pro</span>{' '}
                  Community
                </h1>
                <p className="mt-3 text-[14.5px] leading-[1.7] text-[#cbbde4]">
                  Create your supporter account directly in your browser — no external database or
                  server needed. Pick your favorite club, react to News stories with purple hearts
                  and broken hearts, leave comments, and track your activity.
                </p>

                <ul className="mt-7 space-y-3 text-[13.5px] text-[#e9d5ff]">
                  <li className="flex items-center gap-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[#a855f7]/40 bg-[#7c3aed]/25 text-[#c084fc]">
                      <Heart className="h-4 w-4 fill-[#8b5cf6]" />
                    </span>
                    <span>Like &amp; dislike news articles with purple heart reactions</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[#a855f7]/40 bg-[#7c3aed]/25 text-[#c084fc]">
                      <MessageSquare className="h-4 w-4" />
                    </span>
                    <span>Post comments under your supporter name and club crest</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[#a855f7]/40 bg-[#7c3aed]/25 text-[#c084fc]">
                      <Shield className="h-4 w-4" />
                    </span>
                    <span>Saved locally in your browser via localStorage (no database)</span>
                  </li>
                </ul>
              </div>

              <div className="relative mt-8 rounded-2xl border border-[rgba(196,181,253,0.18)] bg-[rgba(13,7,24,0.6)] p-4 text-[12px] text-[#b8a5de]">
                Your profile, club preference, news reactions, and comments remain stored privately
                inside this browser. Clearing browser site data will remove them.
              </div>
            </div>

            {/* Right Auth Form Card */}
            <div className="rounded-[24px] border border-[rgba(196,181,253,0.28)] bg-[rgba(22,12,44,0.9)] p-6 shadow-[0_24px_60px_rgba(4,1,12,0.5)] sm:p-8">
              <div
                role="tablist"
                aria-label="Account mode"
                className="grid grid-cols-2 gap-1.5 rounded-xl border border-[rgba(196,181,253,0.2)] bg-[rgba(11,5,24,0.85)] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                  }}
                  className={`min-h-[42px] rounded-lg text-[13px] font-bold transition ${
                    mode === 'signup'
                      ? 'bg-gradient-to-r from-[#6d28d9] to-[#9333ea] text-white shadow-sm'
                      : 'text-[#cbbde4] hover:text-white'
                  }`}
                >
                  Create Account
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signin'}
                  onClick={() => {
                    setMode('signin');
                    setError(null);
                  }}
                  className={`min-h-[42px] rounded-lg text-[13px] font-bold transition ${
                    mode === 'signin'
                      ? 'bg-gradient-to-r from-[#6d28d9] to-[#9333ea] text-white shadow-sm'
                      : 'text-[#cbbde4] hover:text-white'
                  }`}
                >
                  Sign In
                </button>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-[12.5px] font-medium text-rose-200"
                >
                  {error}
                </div>
              )}

              {mode === 'signup' ? (
                <form onSubmit={handleSignUp} className="mt-5 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1.5 block text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#cbbde4]">
                        Full Name
                      </span>
                      <input
                        type="text"
                        required
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="e.g. Youssef Amrani"
                        className="min-h-[44px] w-full rounded-xl border border-[rgba(196,181,253,0.24)] bg-[rgba(11,5,24,0.85)] px-3.5 text-sm text-white placeholder-[#8b7aa8] focus:border-[#a855f7] focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#cbbde4]">
                        Username
                      </span>
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="e.g. youssef_casa"
                        className="min-h-[44px] w-full rounded-xl border border-[rgba(196,181,253,0.24)] bg-[rgba(11,5,24,0.85)] px-3.5 text-sm text-white placeholder-[#8b7aa8] focus:border-[#a855f7] focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="mb-1.5 block text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#cbbde4]">
                      Email Address
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="min-h-[44px] w-full rounded-xl border border-[rgba(196,181,253,0.24)] bg-[rgba(11,5,24,0.85)] px-3.5 text-sm text-white placeholder-[#8b7aa8] focus:border-[#a855f7] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#cbbde4]">
                      Password
                    </span>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="min-h-[44px] w-full rounded-xl border border-[rgba(196,181,253,0.24)] bg-[rgba(11,5,24,0.85)] pl-3.5 pr-11 text-sm text-white placeholder-[#8b7aa8] focus:border-[#a855f7] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((p) => !p)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center text-[#b8a5de] hover:text-white"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </label>

                  <div>
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <span className="block text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#cbbde4]">
                        Profile Photo — Select Your Club Logo
                      </span>
                      <span className="text-[11px] font-semibold text-[#c4b5fd]">
                        {teamByCode[favoriteClubCode]?.name ?? favoriteClubCode}
                      </span>
                    </div>

                    {/* Live Profile Photo Preview */}
                    <div className="mb-3 flex items-center gap-3 rounded-xl border border-[rgba(168,85,247,0.34)] bg-[linear-gradient(135deg,rgba(109,40,217,0.22),rgba(17,9,34,0.85))] p-3">
                      <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-[#c084fc]/55 bg-[rgba(13,7,24,0.72)] p-1.5 shadow-[0_6px_18px_rgba(124,58,237,0.28)]">
                        <ClubBadge
                          code={favoriteClubCode}
                          team={teamByCode[favoriteClubCode]}
                          size="md"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate font-[var(--font-display)] text-[14px] font-bold text-white">
                          {displayName.trim() || 'Your Profile'}
                        </div>
                        <div className="truncate text-[11.5px] text-[#c4b5fd]">
                          @{username.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '') || 'username'} · Team logo set as avatar
                        </div>
                      </div>
                    </div>

                    <div className="no-scrollbar grid max-h-[164px] grid-cols-4 gap-2 overflow-y-auto rounded-xl border border-[rgba(196,181,253,0.16)] bg-[rgba(11,5,24,0.65)] p-2">
                      {data.teams.map((t) => {
                        const active = favoriteClubCode === t.code;
                        return (
                          <button
                            key={t.code}
                            type="button"
                            onClick={() => setFavoriteClubCode(t.code)}
                            className={`flex flex-col items-center gap-1 rounded-lg border px-1.5 py-2 text-center transition ${
                              active
                                ? 'border-[#a855f7] bg-[linear-gradient(135deg,rgba(124,58,237,0.38),rgba(168,85,247,0.2))] text-white'
                                : 'border-transparent text-[#b8a5de] hover:border-white/15 hover:text-white'
                            }`}
                          >
                            <ClubBadge code={t.code} team={t} size="sm" />
                            <span className="w-full truncate text-[10px] font-bold">
                              {t.code}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6d28d9] via-[#7c3aed] to-[#a855f7] px-5 text-sm font-bold text-white shadow-[0_12px_28px_-8px_rgba(124,58,237,0.55)] transition hover:brightness-110 disabled:opacity-60"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>{submitting ? 'Creating account…' : 'Create Local Account'}</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleSignIn} className="mt-5 space-y-4">
                  <label className="block">
                    <span className="mb-1.5 block text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#cbbde4]">
                      Email or Username
                    </span>
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="name@example.com or username"
                      className="min-h-[44px] w-full rounded-xl border border-[rgba(196,181,253,0.24)] bg-[rgba(11,5,24,0.85)] px-3.5 text-sm text-white placeholder-[#8b7aa8] focus:border-[#a855f7] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#cbbde4]">
                      Password
                    </span>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="min-h-[44px] w-full rounded-xl border border-[rgba(196,181,253,0.24)] bg-[rgba(11,5,24,0.85)] pl-3.5 pr-11 text-sm text-white placeholder-[#8b7aa8] focus:border-[#a855f7] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((p) => !p)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center text-[#b8a5de] hover:text-white"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6d28d9] via-[#7c3aed] to-[#a855f7] px-5 text-sm font-bold text-white shadow-[0_12px_28px_-8px_rgba(124,58,237,0.55)] transition hover:brightness-110 disabled:opacity-60"
                  >
                    <span>{submitting ? 'Signing in…' : 'Sign In'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          /* Signed-in Account Dashboard */
          <div className="space-y-6">
            <div className="relative overflow-hidden rounded-[24px] border border-[rgba(196,181,253,0.28)] bg-[radial-gradient(ellipse_65%_85%_at_90%_12%,rgba(124,58,237,0.38),transparent_62%),linear-gradient(145deg,#211044_0%,#130924_65%,#0d0718_100%)] p-6 sm:p-8">
              <div className="zellige-pattern pointer-events-none absolute inset-0 opacity-28" aria-hidden="true" />
              <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                  <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl border border-[#c084fc]/60 bg-[linear-gradient(145deg,rgba(124,58,237,0.42),rgba(19,9,36,0.92))] p-2 shadow-[0_12px_30px_rgba(124,58,237,0.35)] sm:h-20 sm:w-20">
                    <ClubBadge code={account.favoriteClubCode} team={favTeam} size="lg" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#e8c87a]">
                      @{account.username}
                    </div>
                    <h1 className="mt-0.5 truncate font-[var(--font-display)] text-2xl font-extrabold text-white sm:text-4xl">
                      {account.displayName}
                    </h1>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[12.5px] text-[#cbbde4]">
                      <span>{account.email}</span>
                      {favTeam && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                            <ClubBadge code={favTeam.code} team={favTeam} size="xs" />
                            {favTeam.name}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex min-h-[42px] w-fit items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 text-[12.5px] font-semibold text-[#ede9fe] transition hover:border-[#a855f7] hover:text-white"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>

              <div className="relative mt-7 grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-[#a855f7]/30 bg-[rgba(13,7,24,0.65)] p-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#d8b4fe]">
                    <Heart className="h-3.5 w-3.5 fill-[#8b5cf6] text-[#c084fc]" />
                    <span>Likes</span>
                  </div>
                  <div className="mt-1 font-[var(--font-num)] text-[34px] font-extrabold leading-none tabular-nums text-white">
                    {activity.likes}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#a855f7]/30 bg-[rgba(13,7,24,0.65)] p-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#d8b4fe]">
                    <HeartCrack className="h-3.5 w-3.5 text-[#c084fc]" />
                    <span>Dislikes</span>
                  </div>
                  <div className="mt-1 font-[var(--font-num)] text-[34px] font-extrabold leading-none tabular-nums text-white">
                    {activity.dislikes}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#a855f7]/30 bg-[rgba(13,7,24,0.65)] p-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#d8b4fe]">
                    <MessageSquare className="h-3.5 w-3.5 text-[#c084fc]" />
                    <span>Comments</span>
                  </div>
                  <div className="mt-1 font-[var(--font-num)] text-[34px] font-extrabold leading-none tabular-nums text-white">
                    {activity.comments}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
              <form
                onSubmit={handleSaveProfile}
                className="space-y-4 rounded-[22px] border border-[rgba(196,181,253,0.22)] bg-[rgba(22,12,44,0.85)] p-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-[var(--font-display)] text-xl font-bold text-white">
                    Profile Settings
                  </h2>
                  {savedNotice && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Saved
                    </span>
                  )}
                </div>

                <label className="block">
                  <span className="mb-1.5 block text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#cbbde4]">
                    Display Name
                  </span>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-[rgba(196,181,253,0.24)] bg-[rgba(11,5,24,0.85)] px-3.5 text-sm text-white focus:border-[#a855f7] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#cbbde4]">
                    Favorite Club (Profile Photo)
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#a855f7]/45 bg-[rgba(11,5,24,0.85)] p-1">
                      <ClubBadge code={editClub} team={teamByCode[editClub]} size="sm" />
                    </div>
                    <select
                      value={editClub}
                      onChange={(e) => setEditClub(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-[rgba(196,181,253,0.24)] bg-[rgba(11,5,24,0.85)] px-3.5 text-sm text-white focus:border-[#a855f7] focus:outline-none"
                    >
                      {data.teams.map((t) => (
                        <option key={t.code} value={t.code}>
                          {t.name} ({t.code})
                        </option>
                      ))}
                    </select>
                  </div>
                </label>

                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#6d28d9] to-[#a855f7] px-5 text-sm font-bold text-white transition hover:brightness-110"
                >
                  Save Changes
                </button>
              </form>

              <div className="space-y-3 rounded-[22px] border border-[rgba(196,181,253,0.22)] bg-[rgba(22,12,44,0.85)] p-6">
                <h2 className="font-[var(--font-display)] text-xl font-bold text-white">
                  Quick Actions
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigatePage('news')}
                  className="flex w-full items-center justify-between rounded-xl border border-white/15 bg-[rgba(11,5,24,0.65)] p-4 text-left transition hover:border-[#a855f7]"
                >
                  <span className="flex items-center gap-3">
                    <Newspaper className="h-5 w-5 text-[#c084fc]" />
                    <span>
                      <strong className="block text-sm font-bold text-white">Botola Pro News</strong>
                      <span className="block text-xs text-[#b8a5de]">
                        Like, dislike, share &amp; comment on stories
                      </span>
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#a78bfa]" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigatePage('legacy')}
                  className="flex w-full items-center justify-between rounded-xl border border-white/15 bg-[rgba(11,5,24,0.65)] p-4 text-left transition hover:border-[#e8c87a]"
                >
                  <span className="flex items-center gap-3">
                    <Trophy className="h-5 w-5 text-[#e8c87a]" />
                    <span>
                      <strong className="block text-sm font-bold text-white">
                        Quiz, Legacy &amp; Fantasy
                      </strong>
                      <span className="block text-xs text-[#b8a5de]">
                        Explore club heritage &amp; build your dream XI
                      </span>
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#a78bfa]" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
