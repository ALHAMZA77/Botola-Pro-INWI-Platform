import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Flame,
  Play,
  RotateCcw,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  buildQuizSet,
  getDailyQuizQuestions,
  getQuizRank,
  getTodayKey,
  QUIZ_CATEGORIES,
  QUIZ_DIFFICULTY_META,
  QUIZ_MEDIA,
  QUIZ_QUESTIONS,
  QuizCategoryId,
  QuizDifficulty,
  QuizQuestion,
} from '../data/botolaQuizData';
import { Team } from '../types/botola';
import { ClubBadge } from './BrandAssets';

interface BotolaQuizViewProps {
  teamByCode: Record<string, Team>;
  onSwitchToLegacy: () => void;
}

type QuizPhase = 'setup' | 'playing' | 'results';

interface AnswerRecord {
  questionId: string;
  selectedIndex: number | null; // null = timed out
  correct: boolean;
  timeUsed: number;
  pointsEarned: number;
}

interface SavedQuizSession {
  mode: 'custom' | 'daily';
  dailyKey?: string;
  category: QuizCategoryId | 'all';
  difficulty: QuizDifficulty | 'Mixed';
  length: 10 | 20 | 30;
  questions: QuizQuestion[];
  currentIndex: number;
  answers: AnswerRecord[];
  score: number;
  streak: number;
  bestStreak: number;
}

interface QuizStatsStorage {
  bestPct: number;
  bestScore: number;
  totalQuizzes: number;
  dailyCompleted: Record<string, { score: number; total: number; pct: number }>;
  dailyStreak: number;
  lastDailyDate: string | null;
}

const SESSION_KEY = 'botola_quiz_session_v1';
const STATS_KEY = 'botola_quiz_stats_v1';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function loadStats(): QuizStatsStorage {
  try {
    const raw = window.localStorage.getItem(STATS_KEY);
    if (!raw) {
      return { bestPct: 0, bestScore: 0, totalQuizzes: 0, dailyCompleted: {}, dailyStreak: 0, lastDailyDate: null };
    }
    const parsed = JSON.parse(raw) as Partial<QuizStatsStorage>;
    return {
      bestPct: parsed.bestPct ?? 0,
      bestScore: parsed.bestScore ?? 0,
      totalQuizzes: parsed.totalQuizzes ?? 0,
      dailyCompleted: parsed.dailyCompleted ?? {},
      dailyStreak: parsed.dailyStreak ?? 0,
      lastDailyDate: parsed.lastDailyDate ?? null,
    };
  } catch {
    return { bestPct: 0, bestScore: 0, totalQuizzes: 0, dailyCompleted: {}, dailyStreak: 0, lastDailyDate: null };
  }
}

function loadSession(): SavedQuizSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedQuizSession;
    if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) return null;
    if (parsed.currentIndex >= parsed.questions.length) return null;
    return parsed;
  } catch {
    return null;
  }
}

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function BotolaQuizView({ teamByCode, onSwitchToLegacy }: BotolaQuizViewProps) {
  const todayKey = useMemo(() => getTodayKey(), []);
  const [phase, setPhase] = useState<QuizPhase>('setup');
  const [stats, setStats] = useState<QuizStatsStorage>(loadStats);
  const [savedSession, setSavedSession] = useState<SavedQuizSession | null>(loadSession);

  // Setup configuration
  const [selectedCategory, setSelectedCategory] = useState<QuizCategoryId | 'all'>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<QuizDifficulty | 'Mixed'>('Medium');
  const [selectedLength, setSelectedLength] = useState<10 | 20 | 30>(10);

  // Active quiz state
  const [session, setSession] = useState<SavedQuizSession | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [timeLeft, setTimeLeft] = useState(20);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'correct' | 'incorrect'>('all');
  const [showReview, setShowReview] = useState(false);

  const currentQuestion = session ? session.questions[session.currentIndex] : undefined;
  const currentQuestionTimer = currentQuestion
    ? QUIZ_DIFFICULTY_META[currentQuestion.difficulty].seconds
    : 20;

  const persistSession = useCallback((next: SavedQuizSession | null) => {
    setSavedSession(next);
    try {
      if (next) {
        window.localStorage.setItem(SESSION_KEY, JSON.stringify(next));
      } else {
        window.localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persistStats = useCallback((next: QuizStatsStorage) => {
    setStats(next);
    try {
      window.localStorage.setItem(STATS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, []);

  const startQuiz = useCallback(
    (mode: 'custom' | 'daily') => {
      const questions =
        mode === 'daily'
          ? getDailyQuizQuestions(todayKey)
          : buildQuizSet(selectedCategory, selectedDifficulty, selectedLength);
      const next: SavedQuizSession = {
        mode,
        dailyKey: mode === 'daily' ? todayKey : undefined,
        category: mode === 'daily' ? 'all' : selectedCategory,
        difficulty: mode === 'daily' ? 'Mixed' : selectedDifficulty,
        length: mode === 'daily' ? 10 : (questions.length as 10 | 20 | 30),
        questions,
        currentIndex: 0,
        answers: [],
        score: 0,
        streak: 0,
        bestStreak: 0,
      };
      setSession(next);
      persistSession(next);
      setSelectedOption(null);
      setRevealed(false);
      setTimedOut(false);
      setShowReview(false);
      setReviewFilter('all');
      setTimeLeft(QUIZ_DIFFICULTY_META[questions[0].difficulty].seconds);
      setPhase('playing');
    },
    [persistSession, selectedCategory, selectedDifficulty, selectedLength, todayKey],
  );

  const resumeSavedQuiz = useCallback(() => {
    if (!savedSession) return;
    const q = savedSession.questions[savedSession.currentIndex];
    setSession(savedSession);
    setSelectedOption(null);
    setRevealed(false);
    setTimedOut(false);
    setShowReview(false);
    setTimeLeft(QUIZ_DIFFICULTY_META[q.difficulty].seconds);
    setPhase('playing');
  }, [savedSession]);

  const handleAnswer = useCallback(
    (optionIdx: number | null) => {
      if (!session || !currentQuestion || revealed) return;

      const isTimeout = optionIdx === null;
      const isCorrect = !isTimeout && optionIdx === currentQuestion.correctIndex;
      const basePoints = QUIZ_DIFFICULTY_META[currentQuestion.difficulty].points;
      const speedBonus = isCorrect ? Math.round((timeLeft / currentQuestionTimer) * 50) : 0;
      const streakBonus = isCorrect && session.streak >= 2 ? 25 : 0;
      const pointsEarned = isCorrect ? basePoints + speedBonus + streakBonus : 0;

      const nextStreak = isCorrect ? session.streak + 1 : 0;
      const record: AnswerRecord = {
        questionId: currentQuestion.id,
        selectedIndex: optionIdx,
        correct: isCorrect,
        timeUsed: currentQuestionTimer - timeLeft,
        pointsEarned,
      };

      const updated: SavedQuizSession = {
        ...session,
        answers: [...session.answers, record],
        score: session.score + pointsEarned,
        streak: nextStreak,
        bestStreak: Math.max(session.bestStreak, nextStreak),
      };

      setSelectedOption(optionIdx);
      setTimedOut(isTimeout);
      setRevealed(true);
      setSession(updated);
      persistSession(updated);
    },
    [currentQuestion, currentQuestionTimer, persistSession, revealed, session, timeLeft],
  );

  const handleNext = useCallback(() => {
    if (!session) return;
    const nextIdx = session.currentIndex + 1;
    if (nextIdx >= session.questions.length) {
      // Complete quiz & persist stats
      const correctCount = session.answers.filter((a) => a.correct).length;
      const pct = Math.round((correctCount / session.questions.length) * 100);
      const isDaily = session.mode === 'daily' && session.dailyKey;
      const alreadyCompletedToday = isDaily && Boolean(stats.dailyCompleted[session.dailyKey!]);
      const nextDailyStreak = isDaily && !alreadyCompletedToday
        ? stats.lastDailyDate === getYesterdayKey()
          ? stats.dailyStreak + 1
          : 1
        : stats.dailyStreak;

      const nextStats: QuizStatsStorage = {
        bestPct: Math.max(stats.bestPct, pct),
        bestScore: Math.max(stats.bestScore, session.score),
        totalQuizzes: stats.totalQuizzes + 1,
        dailyCompleted: isDaily
          ? {
              ...stats.dailyCompleted,
              [session.dailyKey!]: {
                score: session.score,
                total: session.questions.length,
                pct,
              },
            }
          : stats.dailyCompleted,
        dailyStreak: nextDailyStreak,
        lastDailyDate: isDaily ? session.dailyKey! : stats.lastDailyDate,
      };
      persistStats(nextStats);
      persistSession(null);
      setPhase('results');
      return;
    }

    const nextSession: SavedQuizSession = {
      ...session,
      currentIndex: nextIdx,
    };
    setSession(nextSession);
    persistSession(nextSession);
    setSelectedOption(null);
    setRevealed(false);
    setTimedOut(false);
    setTimeLeft(QUIZ_DIFFICULTY_META[session.questions[nextIdx].difficulty].seconds);
  }, [persistSession, persistStats, session, stats]);

  // Countdown timer
  useEffect(() => {
    if (phase !== 'playing' || revealed || !currentQuestion) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, revealed, currentQuestion]);

  // Auto-submit when timer hits zero
  useEffect(() => {
    if (phase === 'playing' && !revealed && timeLeft === 0 && currentQuestion) {
      handleAnswer(null);
    }
  }, [phase, revealed, timeLeft, currentQuestion, handleAnswer]);

  // Keyboard shortcuts (A/B/C/D, 1-4, Enter)
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (!revealed) {
        const keyMap: Record<string, number> = { a: 0, b: 1, c: 2, d: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
        const idx = keyMap[e.key.toLowerCase()];
        if (idx !== undefined) {
          e.preventDefault();
          handleAnswer(idx);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, revealed, handleAnswer, handleNext]);

  const dailyDone = stats.dailyCompleted[todayKey];

  const categoryCountMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const q of QUIZ_QUESTIONS) {
      map[q.category] = (map[q.category] ?? 0) + 1;
    }
    return map;
  }, []);

  // ---- PHASE: SETUP / LOBBY ----
  if (phase === 'setup') {
    return (
      <div className="mx-auto w-[min(1240px,calc(100%-24px))] py-8 sm:w-[min(1240px,calc(100%-48px))] sm:py-12">
        {/* Daily Challenge & Resume Banner Row */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(290px,0.75fr)]">
          <article className="relative overflow-hidden rounded-[22px] border border-[rgba(232,200,122,0.34)] bg-[rgba(22,11,44,0.92)] shadow-[0_24px_60px_rgba(4,1,14,0.55)]">
            <img
              src={QUIZ_MEDIA.supporters}
              alt="Moroccan stadium night matchday atmosphere"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#120726]/95 via-[#1d0c3d]/85 to-[#2b1054]/55" />

            <div className="relative flex h-full flex-col justify-between p-6 sm:p-8">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#e8c87a]">
                  <Flame className="h-4 w-4 shrink-0" />
                  <span>Daily Botola Challenge</span>
                  <span aria-hidden="true" className="text-[#a78bfa]">·</span>
                  <span className="font-[var(--font-num)] text-[13px] tracking-[0.06em] text-[#ede9fe]">
                    {todayKey}
                  </span>
                </div>

                <h2 className="mt-3 font-[var(--font-display)] text-[clamp(28px,3.6vw,42px)] font-extrabold leading-[1.06] text-[#f6f2ff]">
                  Ten Verified Questions.<br />One Daily Score.
                </h2>
                <p className="mt-2.5 max-w-[540px] text-[14px] leading-[1.6] text-[#d8c8ff]">
                  Fresh daily selection drawn across Moroccan clubs, CAF glory, stadiums, referees,
                  and historic Botola records. Progress saves automatically on this device.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => startQuiz('daily')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[12px] bg-gradient-to-r from-[#e8c87a] to-[#c99b3b] px-5 py-2.5 text-[13.5px] font-extrabold text-[#160a2e] shadow-[0_10px_28px_rgba(232,200,122,0.3)] transition hover:brightness-105 active:scale-[0.98]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>{dailyDone ? 'Replay Daily Challenge' : 'Start Daily Challenge'}</span>
                </button>

                {dailyDone ? (
                  <div className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#86efac]">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="tabular-nums">
                      Completed today: {dailyDone.pct}% ({dailyDone.score.toLocaleString()} pts)
                    </span>
                  </div>
                ) : (
                  <span className="text-[12px] font-medium text-[#c4b5fd]">
                    10 questions · Mixed difficulty · Streak {stats.dailyStreak}d
                  </span>
                )}
              </div>
            </div>
          </article>

          {/* Local Progress & Resume Card */}
          <aside className="flex flex-col justify-between gap-4 rounded-[22px] border border-[rgba(178,143,255,0.22)] bg-[linear-gradient(155deg,rgba(44,22,82,0.88),rgba(18,9,36,0.94))] p-5 sm:p-6">
            <div>
              <div className="flex items-center justify-between text-[11px] font-bold tracking-[0.12em] text-[#a78bfa]">
                <span>YOUR RECORD</span>
                <Trophy className="h-4 w-4 text-[#e8c87a]" />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <div className="rounded-[12px] border border-[rgba(178,143,255,0.16)] bg-[rgba(12,6,26,0.55)] p-3 text-center">
                  <div className="font-[var(--font-num)] text-[26px] font-extrabold leading-none tabular-nums text-[#e8c87a]">
                    {stats.bestPct}%
                  </div>
                  <div className="mt-1 text-[10.5px] text-[#b8a5de]">Best</div>
                </div>
                <div className="rounded-[12px] border border-[rgba(178,143,255,0.16)] bg-[rgba(12,6,26,0.55)] p-3 text-center">
                  <div className="font-[var(--font-num)] text-[26px] font-extrabold leading-none tabular-nums text-[#f6f2ff]">
                    {stats.totalQuizzes}
                  </div>
                  <div className="mt-1 text-[10.5px] text-[#b8a5de]">Played</div>
                </div>
                <div className="rounded-[12px] border border-[rgba(178,143,255,0.16)] bg-[rgba(12,6,26,0.55)] p-3 text-center">
                  <div className="font-[var(--font-num)] text-[26px] font-extrabold leading-none tabular-nums text-[#c4b5fd]">
                    {stats.dailyStreak}
                  </div>
                  <div className="mt-1 text-[10.5px] text-[#b8a5de]">Streak</div>
                </div>
              </div>
            </div>

            {savedSession ? (
              <div className="rounded-[14px] border border-[rgba(232,200,122,0.34)] bg-[rgba(232,200,122,0.1)] p-3.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-[#e8c87a]">
                  <span>Saved quiz in progress</span>
                  <span className="tabular-nums">
                    Q{savedSession.currentIndex + 1}/{savedSession.questions.length}
                  </span>
                </div>
                <p className="mt-1 text-[12px] text-[#ede9fe]">
                  Score so far: <strong className="tabular-nums">{savedSession.score.toLocaleString()}</strong> pts
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={resumeSavedQuiz}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#7c3aed] px-3 text-[12.5px] font-bold text-white transition hover:bg-[#6d28d9]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Resume
                  </button>
                  <button
                    type="button"
                    onClick={() => persistSession(null)}
                    className="min-h-[40px] rounded-[10px] border border-[rgba(196,181,253,0.28)] px-3 text-[12px] font-semibold text-[#cbbde4] transition hover:text-white"
                  >
                    Discard
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-[14px] border border-[rgba(178,143,255,0.16)] bg-[rgba(12,6,26,0.45)] p-3.5">
                <p className="text-[12px] leading-[1.55] text-[#c4b5fd]">
                  Want to brush up on verified club histories, titles, and timelines first?
                </p>
                <button
                  type="button"
                  onClick={onSwitchToLegacy}
                  className="mt-2 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#e8c87a] transition hover:text-white"
                >
                  <span>Open Botola Legacy Archive</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </aside>
        </div>

        {/* Quiz Configuration Bar */}
        <section className="mt-8 rounded-[18px] border border-[rgba(178,143,255,0.22)] bg-[rgba(22,11,44,0.85)] p-4 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-2 text-[11px] font-bold tracking-[0.1em] text-[#a78bfa]">
                  DIFFICULTY
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
                  {(['Mixed', 'Easy', 'Medium', 'Hard', 'Expert'] as const).map((diff) => {
                    const active = selectedDifficulty === diff;
                    return (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => setSelectedDifficulty(diff)}
                        className={`min-h-[42px] whitespace-nowrap rounded-[10px] border px-2.5 text-[12.5px] font-bold transition ${
                          active
                            ? 'border-[#e8c87a]/70 bg-gradient-to-br from-[#7c3aed] to-[#5b21b6] text-white shadow'
                            : 'border-[rgba(178,143,255,0.18)] bg-[rgba(14,7,30,0.65)] text-[#c4b5fd] hover:border-[#a78bfa] hover:text-white'
                        }`}
                      >
                        {diff}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2 text-[11px] font-bold tracking-[0.1em] text-[#a78bfa]">
                  QUIZ LENGTH
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {([10, 20, 30] as const).map((len) => {
                    const active = selectedLength === len;
                    return (
                      <button
                        key={len}
                        type="button"
                        onClick={() => setSelectedLength(len)}
                        className={`min-h-[42px] whitespace-nowrap rounded-[10px] border px-3 text-[12.5px] font-bold tabular-nums transition ${
                          active
                            ? 'border-[#e8c87a]/70 bg-gradient-to-br from-[#7c3aed] to-[#5b21b6] text-white shadow'
                            : 'border-[rgba(178,143,255,0.18)] bg-[rgba(14,7,30,0.65)] text-[#c4b5fd] hover:border-[#a78bfa] hover:text-white'
                        }`}
                      >
                        {len} Questions
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  startQuiz('custom');
                }}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[12px] border border-[rgba(196,181,253,0.3)] bg-[rgba(139,92,246,0.16)] px-4 text-[13px] font-bold text-[#ede9fe] transition hover:border-[#e8c87a]/60 hover:text-white"
              >
                <Shuffle className="h-4 w-4" />
                <span>Random Mix</span>
              </button>
              <button
                type="button"
                onClick={() => startQuiz('custom')}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-[12px] bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-6 text-[13.5px] font-extrabold text-white shadow-[0_10px_28px_rgba(124,58,237,0.45)] transition hover:brightness-110 active:scale-[0.98] sm:flex-none"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Start Quiz</span>
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#b8a5de]">
            <span>
              Category:{' '}
              <strong className="text-[#f6f2ff]">
                {selectedCategory === 'all'
                  ? 'All 12 Categories'
                  : QUIZ_CATEGORIES.find((c) => c.id === selectedCategory)?.name}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Timer:{' '}
              <strong className="tabular-nums text-[#e8c87a]">
                {selectedDifficulty === 'Mixed'
                  ? '12–25s per question'
                  : `${QUIZ_DIFFICULTY_META[selectedDifficulty].seconds}s per question`}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>Bank: {QUIZ_QUESTIONS.length} verified questions</span>
          </div>
        </section>

        {/* 12 Category Visual Grid */}
        <section className="mt-9">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="font-[var(--font-display)] text-[clamp(24px,3vw,34px)] font-bold text-[#f6f2ff]">
                Choose a Quiz Category
              </h3>
              <p className="mt-1 text-[13.5px] text-[#b8a5de]">
                Select any of the 12 topics below, or play a randomized mix across the full archive.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`min-h-[40px] rounded-[10px] border px-3.5 text-[12.5px] font-bold transition ${
                selectedCategory === 'all'
                  ? 'border-[#e8c87a]/70 bg-[rgba(232,200,122,0.16)] text-[#e8c87a]'
                  : 'border-[rgba(178,143,255,0.2)] bg-[rgba(26,13,52,0.72)] text-[#c4b5fd] hover:text-white'
              }`}
            >
              All 12 Categories ({QUIZ_QUESTIONS.length})
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {QUIZ_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              const qCount = categoryCountMap[cat.id] ?? 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`group relative flex h-full flex-col overflow-hidden rounded-[16px] border text-left transition duration-200 hover:-translate-y-0.5 ${
                    active
                      ? 'border-[#e8c87a] shadow-[0_14px_34px_rgba(232,200,122,0.18)]'
                      : 'border-[rgba(178,143,255,0.2)] hover:border-[rgba(196,181,253,0.45)]'
                  }`}
                >
                  <div className="relative h-28 w-full overflow-hidden bg-[#190c33]">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover opacity-55 transition duration-300 group-hover:scale-105 group-hover:opacity-70"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-t from-[#160a2c] via-[#160a2c]/60 to-transparent`} />
                    <div className={`absolute inset-0 bg-gradient-to-br ${cat.accent} opacity-35`} />

                    <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between">
                      {cat.clubCode ? (
                        <ClubBadge code={cat.clubCode} team={teamByCode[cat.clubCode]} size="md" />
                      ) : (
                        <span className="grid h-9 w-9 place-items-center rounded-[10px] border border-[rgba(232,200,122,0.38)] bg-[rgba(18,9,36,0.75)] text-[#e8c87a]">
                          <Sparkles className="h-4 w-4" />
                        </span>
                      )}
                      {active && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#e8c87a] px-2 py-0.5 text-[10.5px] font-extrabold text-[#160a2e]">
                          <CheckCircle2 className="h-3 w-3" />
                          Selected
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col bg-[rgba(22,11,44,0.9)] p-4">
                    <div className="font-[var(--font-display)] text-[17px] font-bold leading-snug text-[#f6f2ff] group-hover:text-[#e8c87a]">
                      {cat.name}
                    </div>
                    <p className="mt-1.5 flex-1 text-[12px] leading-[1.5] text-[#b8a5de]">
                      {cat.description}
                    </p>
                    <div className="mt-3 flex items-center justify-between border-t border-[rgba(178,143,255,0.14)] pt-2.5 text-[11px] font-semibold text-[#c4b5fd]">
                      <span className="tabular-nums">{qCount} direct questions</span>
                      <span className="text-[#e8c87a]">Select →</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // ---- PHASE: PLAYING ----
  if (phase === 'playing' && session && currentQuestion) {
    const categoryMeta = QUIZ_CATEGORIES.find((c) => c.id === currentQuestion.category);
    const progressPct = ((session.currentIndex + (revealed ? 1 : 0)) / session.questions.length) * 100;
    const timerPct = Math.max(0, (timeLeft / currentQuestionTimer) * 100);
    const timerTone =
      timeLeft <= 4
        ? 'text-[#fda4af]'
        : timeLeft <= 8
          ? 'text-[#fcd34d]'
          : 'text-[#e8c87a]';
    const timerBarTone =
      timeLeft <= 4
        ? 'from-[#f43f5e] to-[#fb7185]'
        : timeLeft <= 8
          ? 'from-[#f59e0b] to-[#fcd34d]'
          : 'from-[#a78bfa] to-[#e8c87a]';

    const lastAnswer = revealed ? session.answers[session.answers.length - 1] : null;

    return (
      <div className="mx-auto w-[min(920px,calc(100%-24px))] py-6 sm:w-[min(920px,calc(100%-48px))] sm:py-10">
        {/* Top HUD Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-[13px] text-[#d8c8ff]">
            <span className="font-[var(--font-num)] text-[18px] font-extrabold tabular-nums text-[#e8c87a]">
              {session.currentIndex + 1} / {session.questions.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#f6f2ff]">
              {session.mode === 'daily' ? 'Daily Challenge' : categoryMeta?.shortName ?? 'Mixed'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#b8a5de]">{currentQuestion.difficulty}</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#f6f2ff]">
              <Award className="h-4 w-4 text-[#e8c87a]" />
              <span className="tabular-nums">{session.score.toLocaleString()} pts</span>
            </div>
            {session.streak >= 2 && (
              <div className="flex items-center gap-1 text-[12px] font-bold text-[#fcd34d]">
                <Flame className="h-3.5 w-3.5" />
                <span className="tabular-nums">{session.streak} streak</span>
              </div>
            )}
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="min-h-[38px] rounded-[9px] border border-[rgba(196,181,253,0.24)] bg-[rgba(26,13,52,0.72)] px-3 text-[12px] font-semibold text-[#cbbde4] transition hover:text-white"
            >
              Save &amp; Exit
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[rgba(139,92,246,0.18)]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] via-[#a78bfa] to-[#e8c87a] transition-transform duration-300"
            style={{ width: '100%', transform: `scaleX(${progressPct / 100})`, transformOrigin: 'left' }}
          />
        </div>

        {/* Main Question Card */}
        <article className="mt-5 overflow-hidden rounded-[22px] border border-[rgba(178,143,255,0.26)] bg-[linear-gradient(160deg,rgba(36,18,70,0.92),rgba(16,8,34,0.96))] shadow-[0_24px_60px_rgba(4,1,14,0.58)]">
          {/* Contextual Photography Header */}
          <div className="relative h-32 w-full overflow-hidden sm:h-40">
            <img
              src={categoryMeta?.image ?? QUIZ_MEDIA.heroStadium}
              alt={categoryMeta?.name ?? 'Botola Pro stadium'}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover opacity-50"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#190c33] via-[#190c33]/55 to-transparent" />

            <div className="absolute bottom-3 left-5 right-5 flex items-end justify-between gap-3">
              <div className="flex items-center gap-3">
                {(currentQuestion.clubCode || categoryMeta?.clubCode) && (
                  <ClubBadge
                    code={currentQuestion.clubCode ?? categoryMeta!.clubCode!}
                    team={teamByCode[currentQuestion.clubCode ?? categoryMeta!.clubCode!]}
                    size="md"
                  />
                )}
                <div className="text-[12px] text-[#e9d5ff]">
                  <div className="font-bold text-[#f6f2ff]">{categoryMeta?.name}</div>
                  <div className="text-[11px] text-[#cbbde4]">{currentQuestion.recordScope}</div>
                </div>
              </div>

              {/* Countdown Timer */}
              <div className="flex items-center gap-2 rounded-[12px] border border-[rgba(196,181,253,0.26)] bg-[rgba(13,7,24,0.82)] px-3 py-1.5 backdrop-blur-md">
                <Clock className={`h-4 w-4 ${timerTone}`} />
                <span className={`font-[var(--font-num)] text-[22px] font-extrabold leading-none tabular-nums ${timerTone}`}>
                  {timeLeft}s
                </span>
              </div>
            </div>
          </div>

          {/* Timer Bar */}
          <div className="h-1 w-full bg-[rgba(255,255,255,0.06)]">
            <div
              className={`h-full bg-gradient-to-r ${timerBarTone} transition-transform duration-1000 ease-linear`}
              style={{ width: '100%', transform: `scaleX(${timerPct / 100})`, transformOrigin: 'left' }}
            />
          </div>

          {/* Question & Options */}
          <div className="p-5 sm:p-8">
            <h2 className="font-[var(--font-display)] text-[clamp(22px,2.8vw,30px)] font-bold leading-[1.22] text-[#f6f2ff]">
              {currentQuestion.question}
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrectOpt = idx === currentQuestion.correctIndex;

                let stateClass =
                  'border-[rgba(178,143,255,0.22)] bg-[rgba(28,14,56,0.72)] text-[#ede9fe] hover:border-[#a78bfa] hover:bg-[rgba(124,58,237,0.22)]';
                let animClass = '';

                if (revealed) {
                  if (isCorrectOpt) {
                    stateClass =
                      'border-[#34d399] bg-[rgba(16,185,129,0.2)] text-[#ecfdf5] shadow-[0_0_24px_rgba(16,185,129,0.2)]';
                    animClass = 'animate-quiz-pop';
                  } else if (isSelected && !isCorrectOpt) {
                    stateClass = 'border-[#fb7185] bg-[rgba(244,63,94,0.2)] text-[#fff1f2]';
                    animClass = 'animate-quiz-shake';
                  } else {
                    stateClass =
                      'border-[rgba(178,143,255,0.12)] bg-[rgba(18,9,36,0.5)] text-[#9a8bb8] opacity-70';
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={revealed}
                    onClick={() => handleAnswer(idx)}
                    className={`flex min-h-[60px] items-center gap-3.5 rounded-[14px] border px-4 py-3 text-left transition duration-150 active:scale-[0.99] disabled:cursor-default ${stateClass} ${animClass}`}
                  >
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-[10px] font-[var(--font-display)] text-[14px] font-extrabold ${
                        revealed && isCorrectOpt
                          ? 'bg-[#10b981] text-[#052e16]'
                          : revealed && isSelected && !isCorrectOpt
                            ? 'bg-[#f43f5e] text-white'
                            : 'bg-[rgba(139,92,246,0.22)] text-[#e8c87a]'
                      }`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="flex-1 text-[14px] font-semibold leading-snug">{opt}</span>
                    {revealed && isCorrectOpt && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#34d399]" aria-label="Correct answer" />
                    )}
                    {revealed && isSelected && !isCorrectOpt && (
                      <XCircle className="h-5 w-5 shrink-0 text-[#fb7185]" aria-label="Incorrect answer" />
                    )}
                  </button>
                );
              })}
            </div>

            {!revealed && (
              <p className="mt-4 text-[11.5px] text-[#9a8bb8]">
                Tip: press A, B, C, or D on your keyboard to answer quickly.
              </p>
            )}

            {/* Explanation Panel */}
            {revealed && (
              <div
                className={`animate-quiz-fade mt-6 rounded-[16px] border p-4 sm:p-5 ${
                  lastAnswer?.correct
                    ? 'border-[rgba(52,211,153,0.45)] bg-[rgba(6,78,59,0.28)]'
                    : 'border-[rgba(251,113,133,0.42)] bg-[rgba(136,19,55,0.24)]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[14px] font-extrabold">
                    {lastAnswer?.correct ? (
                      <>
                        <CheckCircle2 className="h-5 w-5 text-[#34d399]" />
                        <span className="text-[#86efac]">Correct Answer</span>
                      </>
                    ) : timedOut ? (
                      <>
                        <Clock className="h-5 w-5 text-[#fcd34d]" />
                        <span className="text-[#fcd34d]">Time’s Up</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-5 w-5 text-[#fb7185]" />
                        <span className="text-[#fda4af]">Incorrect Answer</span>
                      </>
                    )}
                  </div>
                  {lastAnswer && lastAnswer.pointsEarned > 0 && (
                    <span className="font-[var(--font-num)] text-[17px] font-extrabold tabular-nums text-[#e8c87a]">
                      +{lastAnswer.pointsEarned} pts
                    </span>
                  )}
                </div>

                <p className="mt-2 text-[13.5px] leading-[1.6] text-[#f3eaff]">
                  {currentQuestion.explanation}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(255,255,255,0.1)] pt-3.5">
                  <span className="text-[11.5px] text-[#cbbde4]">
                    Correct option:{' '}
                    <strong className="text-[#f6f2ff]">
                      {OPTION_LETTERS[currentQuestion.correctIndex]}. {currentQuestion.options[currentQuestion.correctIndex]}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-[11px] bg-gradient-to-r from-[#e8c87a] to-[#c99b3b] px-5 text-[13px] font-extrabold text-[#160a2e] transition hover:brightness-105 active:scale-[0.98]"
                  >
                    <span>
                      {session.currentIndex + 1 >= session.questions.length
                        ? 'See Final Results'
                        : 'Next Question'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </article>
      </div>
    );
  }

  // ---- PHASE: RESULTS & REVIEW ----
  if (phase === 'results' && session) {
    const total = session.questions.length;
    const correctCount = session.answers.filter((a) => a.correct).length;
    const pct = Math.round((correctCount / total) * 100);
    const rank = getQuizRank(pct);
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    const strokeOffset = circumference - (pct / 100) * circumference;

    const reviewItems = session.questions
      .map((q, idx) => ({ q, ans: session.answers[idx], idx }))
      .filter((item) => {
        if (reviewFilter === 'correct') return item.ans?.correct;
        if (reviewFilter === 'incorrect') return !item.ans?.correct;
        return true;
      });

    return (
      <div className="mx-auto w-[min(1040px,calc(100%-24px))] py-8 sm:w-[min(1040px,calc(100%-48px))] sm:py-12">
        <section className="relative overflow-hidden rounded-[24px] border border-[rgba(232,200,122,0.38)] bg-[rgba(22,11,44,0.94)] shadow-[0_28px_70px_rgba(4,1,14,0.62)]">
          <img
            src={QUIZ_MEDIA.trophyHall}
            alt="Championship trophy pedestal"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#160a2e]/95 via-[#25114b]/88 to-[#120724]/95" />

          <div className="relative grid grid-cols-1 items-center gap-8 p-6 sm:p-10 md:grid-cols-[auto_1fr]">
            {/* Circular Percentage Gauge */}
            <div className="relative mx-auto grid h-36 w-36 place-items-center">
              <svg className="h-36 w-36 -rotate-90" viewBox="0 0 132 132">
                <circle cx="66" cy="66" r={radius} fill="none" stroke="rgba(196,181,253,0.16)" strokeWidth="10" />
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="url(#quizScoreGrad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                />
                <defs>
                  <linearGradient id="quizScoreGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#a78bfa" />
                    <stop offset="100%" stopColor="#e8c87a" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute text-center">
                <div className="font-[var(--font-num)] text-[40px] font-extrabold leading-none tabular-nums text-[#f6f2ff]">
                  {pct}%
                </div>
                <div className="mt-1 text-[11px] font-semibold text-[#e8c87a] tabular-nums">
                  {correctCount}/{total}
                </div>
              </div>
            </div>

            <div>
              <div className="text-[11px] font-bold tracking-[0.14em] text-[#e8c87a]">
                {session.mode === 'daily' ? 'DAILY CHALLENGE COMPLETE' : 'FINAL RANKING'}
              </div>
              <h2 className={`mt-1.5 bg-gradient-to-r ${rank.accent} bg-clip-text font-[var(--font-display)] text-[clamp(32px,4vw,48px)] font-extrabold leading-none text-transparent`}>
                {rank.title}
              </h2>
              <p className="mt-2 max-w-[540px] text-[14.5px] leading-[1.6] text-[#d8c8ff]">
                {rank.subtitle}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-[12px] border border-[rgba(178,143,255,0.18)] bg-[rgba(12,6,26,0.55)] p-3">
                  <div className="font-[var(--font-num)] text-[24px] font-extrabold tabular-nums text-[#e8c87a]">
                    {session.score.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-[#b8a5de]">Total Points</div>
                </div>
                <div className="rounded-[12px] border border-[rgba(178,143,255,0.18)] bg-[rgba(12,6,26,0.55)] p-3">
                  <div className="font-[var(--font-num)] text-[24px] font-extrabold tabular-nums text-[#86efac]">
                    {correctCount}
                  </div>
                  <div className="text-[11px] text-[#b8a5de]">Correct</div>
                </div>
                <div className="rounded-[12px] border border-[rgba(178,143,255,0.18)] bg-[rgba(12,6,26,0.55)] p-3">
                  <div className="font-[var(--font-num)] text-[24px] font-extrabold tabular-nums text-[#fda4af]">
                    {total - correctCount}
                  </div>
                  <div className="text-[11px] text-[#b8a5de]">Missed</div>
                </div>
                <div className="rounded-[12px] border border-[rgba(178,143,255,0.18)] bg-[rgba(12,6,26,0.55)] p-3">
                  <div className="font-[var(--font-num)] text-[24px] font-extrabold tabular-nums text-[#f6f2ff]">
                    {session.bestStreak}
                  </div>
                  <div className="text-[11px] text-[#b8a5de]">Best Streak</div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => startQuiz(session.mode)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[11px] bg-gradient-to-r from-[#e8c87a] to-[#c99b3b] px-5 text-[13px] font-extrabold text-[#160a2e] transition hover:brightness-105"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Restart Quiz</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowReview((prev) => !prev)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[11px] border border-[rgba(196,181,253,0.34)] bg-[rgba(124,58,237,0.28)] px-5 text-[13px] font-bold text-white transition hover:border-[#e8c87a]/60"
                >
                  <ShieldCheck className="h-4 w-4 text-[#e8c87a]" />
                  <span>{showReview ? 'Hide Answer Review' : 'Review All Answers'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPhase('setup')}
                  className="min-h-[44px] rounded-[11px] border border-[rgba(178,143,255,0.22)] bg-[rgba(18,9,36,0.65)] px-4 text-[13px] font-semibold text-[#d8c8ff] transition hover:text-white"
                >
                  Choose Another Category
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Full Answer Review */}
        {showReview && (
          <section className="mt-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-[var(--font-display)] text-[26px] font-bold text-[#f6f2ff]">
                Answer Review
              </h3>
              <div className="inline-flex rounded-[10px] border border-[rgba(178,143,255,0.22)] bg-[rgba(18,9,36,0.75)] p-1">
                {(['all', 'correct', 'incorrect'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setReviewFilter(f)}
                    className={`min-h-[36px] rounded-[8px] px-3 text-[12px] font-bold capitalize transition ${
                      reviewFilter === f
                        ? 'bg-[#7c3aed] text-white'
                        : 'text-[#cbbde4] hover:text-white'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {reviewItems.map(({ q, ans, idx }) => (
                <article
                  key={q.id}
                  className={`rounded-[15px] border p-4 sm:p-5 ${
                    ans?.correct
                      ? 'border-[rgba(52,211,153,0.34)] bg-[rgba(6,78,59,0.18)]'
                      : 'border-[rgba(251,113,133,0.34)] bg-[rgba(136,19,55,0.16)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#c4b5fd]">
                        <span className="font-[var(--font-num)] text-[13px] font-extrabold text-[#e8c87a]">
                          Q{idx + 1}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{QUIZ_CATEGORIES.find((c) => c.id === q.category)?.shortName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{q.difficulty}</span>
                      </div>
                      <h4 className="mt-1 font-[var(--font-display)] text-[18px] font-bold leading-snug text-[#f6f2ff]">
                        {q.question}
                      </h4>
                    </div>
                    {ans?.correct ? (
                      <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-bold text-[#86efac]">
                        <CheckCircle2 className="h-4 w-4" />
                        Correct
                      </span>
                    ) : (
                      <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-bold text-[#fda4af]">
                        <XCircle className="h-4 w-4" />
                        {ans?.selectedIndex === null ? 'Timed out' : 'Incorrect'}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex flex-col gap-1.5 text-[13px]">
                    {!ans?.correct && ans?.selectedIndex !== null && ans?.selectedIndex !== undefined && (
                      <div className="text-[#fda4af]">
                        Your answer: <strong>{OPTION_LETTERS[ans.selectedIndex]}. {q.options[ans.selectedIndex]}</strong>
                      </div>
                    )}
                    <div className="text-[#86efac]">
                      Correct answer: <strong>{OPTION_LETTERS[q.correctIndex]}. {q.options[q.correctIndex]}</strong>
                    </div>
                  </div>
                  <p className="mt-2.5 border-t border-[rgba(255,255,255,0.08)] pt-2.5 text-[12.5px] leading-[1.58] text-[#d8c8ff]">
                    {q.explanation}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  return null;
}
