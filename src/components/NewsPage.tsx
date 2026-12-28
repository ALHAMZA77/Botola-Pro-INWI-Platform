import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  Clock,
  Crown,
  ExternalLink,
  FileText,
  Flame,
  Heart,
  HeartCrack,
  MapPin,
  MessageSquare,
  Newspaper,
  Search,
  Send,
  Share2,
  ShieldCheck,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { BotolaData, SquadsData, Team } from '../types/botola';
import { shortDate } from '../utils/format';
import {
  ACCOUNT_CHANGED_EVENT,
  PublicAccount,
  getCurrentAccount,
  getInitials,
} from '../lib/localAccount';
import {
  NewsEngagementMap,
  StoryReaction,
  addStoryComment,
  deleteStoryComment,
  formatRelativeTime,
  getStoryEngagement,
  incrementStoryShare,
  loadNewsEngagement,
  toggleStoryReaction,
} from '../lib/newsEngagement';
import { BotolaCrest, ClubBadge } from './BrandAssets';
import { AppPage } from './Header';

type NewsCategory = 'all' | 'programme' | 'big-round' | 'continental' | 'venues' | 'legacy';

interface NewsStory {
  id: string;
  category: Exclude<NewsCategory, 'all'>;
  categoryLabel: string;
  tag: string;
  dateLabel: string;
  readTime: string;
  title: string;
  excerpt: string;
  body: string[];
  keyFacts: Array<{ label: string; value: string }>;
  clubCodes: string[];
  sourceLabel: string;
  sourceUrl?: string;
  targetPage: AppPage;
  targetLabel: string;
  jumpRound?: number;
  featured?: boolean;
  tone: 'gold' | 'violet' | 'fuchsia' | 'emerald';
}

interface NewsPageProps {
  data: BotolaData;
  squads: SquadsData | null;
  teamByCode: Record<string, Team>;
  onNavigatePage: (page: AppPage) => void;
  onJumpToRound: (round: number) => void;
  onOpenClubSheet: (code: string) => void;
}

const CATEGORIES: Array<{ id: NewsCategory; label: string }> = [
  { id: 'all', label: 'All Stories' },
  { id: 'big-round', label: 'The Big Round' },
  { id: 'programme', label: '2027/28 Programme' },
  { id: 'continental', label: 'CAF & FIFA' },
  { id: 'venues', label: 'Clubs & Venues' },
  { id: 'legacy', label: 'History & Legacy' },
];

const TONE_STYLES: Record<
  NewsStory['tone'],
  { accent: string; badge: string; glow: string; line: string }
> = {
  gold: {
    accent: 'text-[#f5dfa2]',
    badge: 'border-[rgba(232,200,122,0.42)] bg-[rgba(232,200,122,0.12)] text-[#f5dfa2]',
    glow: 'from-[#3a205c] via-[#1c0e34] to-[#2e1c14]',
    line: 'from-[#f5dfa2] via-[#e8c87a] to-transparent',
  },
  violet: {
    accent: 'text-[#c4b5fd]',
    badge: 'border-[rgba(196,181,253,0.34)] bg-[rgba(139,92,246,0.18)] text-[#e9d5ff]',
    glow: 'from-[#321a60] via-[#1b0e36] to-[#130a24]',
    line: 'from-[#a78bfa] via-[#7c3aed] to-transparent',
  },
  fuchsia: {
    accent: 'text-[#f5d0fe]',
    badge: 'border-[rgba(240,171,252,0.32)] bg-[rgba(192,38,211,0.16)] text-[#f5d0fe]',
    glow: 'from-[#45175c] via-[#1e0e36] to-[#140a24]',
    line: 'from-[#f0abfc] via-[#a855f7] to-transparent',
  },
  emerald: {
    accent: 'text-[#d8c8ff]',
    badge: 'border-[rgba(167,139,250,0.34)] bg-[rgba(91,33,182,0.22)] text-[#ede9fe]',
    glow: 'from-[#28154e] via-[#170c2e] to-[#0f071f]',
    line: 'from-[#c4b5fd] via-[#e8c87a] to-transparent',
  },
};

export function NewsPage({
  data,
  squads,
  teamByCode,
  onNavigatePage,
  onJumpToRound,
  onOpenClubSheet,
}: NewsPageProps) {
  const [category, setCategory] = useState<NewsCategory>('all');
  const [query, setQuery] = useState('');
  const [activeStory, setActiveStory] = useState<NewsStory | null>(null);
  const [engagement, setEngagement] = useState<NewsEngagementMap>(() => loadNewsEngagement());
  const [account, setAccount] = useState<PublicAccount | null>(() => getCurrentAccount());
  const [copiedStoryId, setCopiedStoryId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [guestName, setGuestName] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [scrollToComments, setScrollToComments] = useState(false);
  const commentsSectionRef = useRef<HTMLDivElement | null>(null);

  const actorId = account?.id ?? 'local_guest';

  useEffect(() => {
    const syncAccount = () => setAccount(getCurrentAccount());
    window.addEventListener(ACCOUNT_CHANGED_EVENT, syncAccount);
    return () => window.removeEventListener(ACCOUNT_CHANGED_EVENT, syncAccount);
  }, []);

  useEffect(() => {
    if (activeStory && scrollToComments) {
      const t = window.setTimeout(() => {
        commentsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setScrollToComments(false);
      }, 60);
      return () => window.clearTimeout(t);
    }
  }, [activeStory, scrollToComments]);

  const handleToggleReaction = (storyId: string, reaction: StoryReaction) => {
    setEngagement((prev) => toggleStoryReaction(prev, storyId, actorId, reaction));
  };

  const handleShareStory = async (story: NewsStory) => {
    const url = `${window.location.origin}${window.location.pathname}#/news`;
    const shareText = `${story.title} — Botola Pro Inwi 2027/28`;
    let sharedOk = false;
    try {
      if (navigator.share) {
        await navigator.share({ title: story.title, text: shareText, url });
        sharedOk = true;
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(`${shareText}\n${url}`);
        sharedOk = true;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(`${shareText}\n${url}`);
          sharedOk = true;
        }
      } catch {
        // ignore clipboard denial
      }
    }
    if (!sharedOk) return;
    setEngagement((prev) => incrementStoryShare(prev, story.id));
    setCopiedStoryId(story.id);
    window.setTimeout(() => {
      setCopiedStoryId((curr) => (curr === story.id ? null : curr));
    }, 2000);
  };

  const openStoryComments = (story: NewsStory) => {
    setActiveStory(story);
    setScrollToComments(true);
  };

  const handleAddComment = (e: FormEvent, storyId: string) => {
    e.preventDefault();
    const text = commentText.trim();
    const resolvedName = account ? account.displayName : guestName.trim();
    if (!account && resolvedName.length < 2) {
      setCommentError('Enter your name or sign in to post a comment.');
      return;
    }
    if (text.length < 2) {
      setCommentError('Please write a short comment before posting.');
      return;
    }
    setCommentError(null);
    setEngagement((prev) =>
      addStoryComment(prev, storyId, {
        authorId: account ? account.id : 'local_guest',
        authorName: resolvedName,
        authorClubCode: account?.favoriteClubCode,
        text,
      }),
    );
    setCommentText('');
  };

  const handleDeleteComment = (storyId: string, commentId: string) => {
    setEngagement((prev) => deleteStoryComment(prev, storyId, commentId));
  };

  const renderEngagementBar = (story: NewsStory, compact = false) => {
    const stats = getStoryEngagement(engagement, story.id);
    const myReaction = stats.reactionsByActor[actorId];
    const liked = myReaction === 'like';
    const disliked = myReaction === 'dislike';
    const shared = copiedStoryId === story.id;
    const btnPad = compact ? 'px-2.5 py-1.5 text-[11.5px]' : 'px-3 py-1.5 text-[12px]';
    const iconSize = compact ? 'h-3.5 w-3.5' : 'h-4 w-4';

    return (
      <div
        className="flex flex-wrap items-center gap-1.5"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        {/* Like — Heart in Purple & Violet */}
        <button
          type="button"
          onClick={() => handleToggleReaction(story.id, 'like')}
          aria-pressed={liked}
          aria-label={`Like story (${stats.likes})`}
          title="Like"
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border font-semibold transition active:scale-95 ${btnPad} ${
            liked
              ? 'border-[#a855f7] bg-gradient-to-r from-[#7c3aed]/40 to-[#a855f7]/35 text-[#f3e8ff] shadow-[0_0_14px_rgba(139,92,246,0.38)]'
              : 'border-[rgba(168,85,247,0.28)] bg-[rgba(124,58,237,0.12)] text-[#c084fc] hover:border-[#a855f7] hover:bg-[rgba(139,92,246,0.24)] hover:text-[#f3e8ff]'
          }`}
        >
          <Heart
            className={`${iconSize} transition-transform ${
              liked ? 'scale-110 fill-[#a855f7] text-[#e9d5ff]' : 'text-[#c084fc]'
            }`}
          />
          <span className="font-[var(--font-num)] text-[12.5px] leading-none">{stats.likes}</span>
        </button>

        {/* Dislike — Broken Heart in exact same Purple & Violet palette */}
        <button
          type="button"
          onClick={() => handleToggleReaction(story.id, 'dislike')}
          aria-pressed={disliked}
          aria-label={`Dislike story (${stats.dislikes})`}
          title="Dislike"
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border font-semibold transition active:scale-95 ${btnPad} ${
            disliked
              ? 'border-[#a855f7] bg-gradient-to-r from-[#7c3aed]/40 to-[#a855f7]/35 text-[#f3e8ff] shadow-[0_0_14px_rgba(139,92,246,0.38)]'
              : 'border-[rgba(168,85,247,0.28)] bg-[rgba(124,58,237,0.12)] text-[#c084fc] hover:border-[#a855f7] hover:bg-[rgba(139,92,246,0.24)] hover:text-[#f3e8ff]'
          }`}
        >
          <HeartCrack
            className={`${iconSize} transition-transform ${
              disliked ? 'scale-110 fill-[#a855f7]/35 text-[#e9d5ff]' : 'text-[#c084fc]'
            }`}
          />
          <span className="font-[var(--font-num)] text-[12.5px] leading-none">{stats.dislikes}</span>
        </button>

        {/* Comment */}
        <button
          type="button"
          onClick={() => openStoryComments(story)}
          aria-label={`Comments (${stats.comments.length})`}
          title="Comments"
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[rgba(196,181,253,0.22)] bg-[rgba(28,15,52,0.58)] font-semibold text-[#cbbde4] transition hover:border-[#a855f7]/70 hover:bg-[rgba(139,92,246,0.2)] hover:text-[#f3e8ff] active:scale-95 ${btnPad}`}
        >
          <MessageSquare className={`${iconSize} text-[#a78bfa]`} />
          <span className="font-[var(--font-num)] text-[12.5px] leading-none">
            {stats.comments.length}
          </span>
        </button>

        {/* Share */}
        <button
          type="button"
          onClick={() => handleShareStory(story)}
          aria-label={`Share story (${stats.shares})`}
          title="Share"
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border font-semibold transition active:scale-95 ${btnPad} ${
            shared
              ? 'border-[#c084fc] bg-[rgba(139,92,246,0.3)] text-[#f3e8ff]'
              : 'border-[rgba(196,181,253,0.22)] bg-[rgba(28,15,52,0.58)] text-[#cbbde4] hover:border-[#a855f7]/70 hover:bg-[rgba(139,92,246,0.2)] hover:text-[#f3e8ff]'
          }`}
        >
          {shared ? (
            <Check className={`${iconSize} text-[#e9d5ff]`} />
          ) : (
            <Share2 className={`${iconSize} text-[#a78bfa]`} />
          )}
          <span className="font-[var(--font-num)] text-[12.5px] leading-none">
            {shared ? 'Copied!' : stats.shares}
          </span>
        </button>
      </div>
    );
  };

  const stories = useMemo<NewsStory[]>(() => {
    const opener = data.matches[0];
    const r10Count = data.matches.filter((m) => m.round === 10).length;
    const r25Count = data.matches.filter((m) => m.round === 25).length;
    const fifaCount = data.cafCalendar.filter((c) => c.category === 'FIFA International Window').length;
    const cafCount = data.cafCalendar.filter((c) => c.category === 'CAF Interclubs').length;
    const clubCount = data.teams.length;
    const squadPlayers = squads?.meta.players ?? 0;

    return [
      {
        id: 'big-round-spotlight',
        category: 'big-round',
        categoryLabel: 'The Big Round',
        tag: 'Lead Feature',
        dateLabel: '05–07 Nov 2027 · 17–19 Mar 2028',
        readTime: '3 min read',
        title: 'The Big Round: All headline Moroccan derbies staged across Rounds 10 and 25',
        excerpt:
          'The updated 2027/28 fixture planner concentrates the Casablanca Derby, Rabat Derby, Derby du Nord, Fès–Meknès Derby, and Doukkala Derby into two marquee weekends.',
        body: [
          'The updated Botola Pro 2027/28 Fixture Planner introduces a signature marquee calendar concept titled “The Big Round” in Round 10 (05–07 November 2027), paired with exact reverse home-and-away return fixtures in Round 25 (17–19 March 2028).',
          'Saturday afternoon headlines both weekends with the Casablanca Derby between Raja CA and Wydad AC at Complexe Sportif Mohammed V (16:00). Friday night opens with IR Tanger vs MA Tétouan in the Derby du Nord alongside Union Touarga Sportif vs RS Berkane, while Sunday features AS FAR vs FUS Rabat in the Rabat Derby.',
          'Both marquee rounds fall immediately ahead of official FIFA international windows (08–16 November 2027 and 20–28 March 2028), giving the league clean narrative peaks going into each break. As noted in the Match Centre, individual fixtures remain proposed planning simulations until confirmed by FRMF and LNFP.',
        ],
        keyFacts: [
          { label: 'First Leg', value: `Round 10 · ${r10Count} fixtures (05–07 Nov 2027)` },
          { label: 'Return Leg', value: `Round 25 · ${r25Count} fixtures (17–19 Mar 2028)` },
          { label: 'Headline Tie', value: 'Raja CA vs Wydad AC · Sat 16:00' },
          { label: 'Post-Round Window', value: 'FIFA international breaks follow both rounds' },
        ],
        clubCodes: ['RCA', 'WAC', 'AS FAR', 'FUS', 'IRT', 'MAT'],
        sourceLabel: 'Botola Pro 2027/28 Fixture Planner (PDF)',
        sourceUrl: '/assets/aistudio/Botola_Pro_2027_2028_Fixture_Planner_a2af93fb.pdf',
        targetPage: 'calendar',
        targetLabel: 'Open Big Round Calendar',
        jumpRound: 10,
        featured: true,
        tone: 'gold',
      },
      {
        id: 'season-opener-r1',
        category: 'programme',
        categoryLabel: '2027/28 Programme',
        tag: 'Round 01',
        dateLabel: '13 Aug 2027',
        readTime: '2 min read',
        title: `${opener?.home ?? 'AS FAR'} vs ${opener?.away ?? 'Wydad AC'} opens the 2027/28 fixture plan`,
        excerpt:
          'A heavyweight opening night in Rabat kicks off a 30-round, 240-match double round-robin campaign running through 13 May 2028.',
        body: [
          `In the proposed 2027/28 schedule, Round 1 launches on Friday 13 August 2027 at 20:00 with ${opener?.home ?? 'AS FAR'} hosting ${opener?.away ?? 'Wydad AC'} at ${opener?.stadium ?? 'Stade Prince Moulay Abdellah'} in ${opener?.city ?? 'Rabat'}, running alongside COD Meknès vs Widad Témara.`,
          'Across the weekend, Saturday hosts four matches split between 16:00 and 20:00 kick-offs, before KAC Marrakech vs Raja CA and MA Tétouan vs Maghreb de Fès close the opening round on Sunday.',
          'The full 240-fixture planner follows a predictable weekly rhythm: Friday 20:00, Saturday 16:00 and 20:00, and Sunday 16:00 and 20:00 — culminating in simultaneous Saturday 18:00 kick-offs across Rounds 29 and 30.',
        ],
        keyFacts: [
          { label: 'Opening Date', value: 'Friday 13 August 2027 · 20:00' },
          { label: 'Venue', value: opener ? `${opener.stadium}, ${opener.city}` : 'Rabat' },
          { label: 'Final Round', value: 'Saturday 13 May 2028 · 18:00 (all 8 ties)' },
          { label: 'Proposed Ref', value: opener?.referee ?? 'Mohamed El Baroudi' },
        ],
        clubCodes: ['AS FAR', 'WAC', 'CODM', 'WST'],
        sourceLabel: 'Botola Pro 2027/28 Fixture Planner (PDF)',
        sourceUrl: '/assets/aistudio/Botola_Pro_2027_2028_Fixture_Planner_a2af93fb.pdf',
        targetPage: 'schedule',
        targetLabel: 'View Round 1 Fixtures',
        jumpRound: 1,
        tone: 'violet',
      },
      {
        id: 'caf-fifa-windows',
        category: 'continental',
        categoryLabel: 'CAF & FIFA',
        tag: 'Continental',
        dateLabel: 'Sep 2027 – May 2028',
        readTime: '3 min read',
        title: 'Four Moroccan clubs mapped around CAF interclub rounds and FIFA breaks',
        excerpt:
          'Wydad AC and Raja CA hold Champions League planning slots while AS FAR and RS Berkane anchor the Confederation Cup track with ≥5-day recovery buffers.',
        body: [
          'The 2027/28 calendar aligns domestic matchdays directly against the published CAF 2027–2030 competition calendar. Preliminary rounds begin in early September and mid-October, followed by six group-stage weekends stretching from December 2027 to February 2028.',
          'For every CAF interclub weekend, the planning model ensures participating Moroccan sides (Wydad AC, Raja CA, AS FAR, and RS Berkane) receive at least 5 calendar days before their next scheduled Botola match — exceeding the minimum 3-day guideline.',
          'Botola pauses cleanly during the FIFA international windows intersecting the season: 20 Sep–05 Oct 2027, 08–16 Nov 2027, and 20–28 Mar 2028. CAF finals are scheduled after the planned Round 30 finale (14–28 May 2028).',
        ],
        keyFacts: [
          { label: 'CAF Champions League', value: 'Wydad AC · Raja CA (assumed)' },
          { label: 'CAF Confederation Cup', value: 'AS FAR · RS Berkane (assumed)' },
          { label: 'Windows Tracked', value: `${cafCount} CAF · ${fifaCount} FIFA blocks` },
          { label: 'Recovery Rule', value: '≥5 days modeled (≥3-day minimum)' },
        ],
        clubCodes: ['WAC', 'RCA', 'AS FAR', 'RSB'],
        sourceLabel: 'CAF Competition Calendar 2027–2030 (PDF)',
        sourceUrl: 'https://www.cafonline.com/media/oxecf5hy/caf-competition-calendar-2027-2030.pdf',
        targetPage: 'calendar',
        targetLabel: 'Explore Season Calendar',
        tone: 'fuchsia',
      },
      {
        id: 'wydad-22-titles-legacy',
        category: 'legacy',
        categoryLabel: 'History & Legacy',
        tag: 'All-Time Record',
        dateLabel: 'Botola Legacy Archive',
        readTime: '2 min read',
        title: 'Wydad AC leads Botola history with 22 championship titles',
        excerpt:
          'Highlighted inside the Botola Legacy archive, Wydad AC stands as the greatest club in Moroccan league history alongside major dynasties from AS FAR and Raja CA.',
        body: [
          'The Botola Legacy archive traces the evolution of Morocco’s national championship across 70 completed post-independence seasons from 1956/57 through 2025/26, alongside the competition’s deeper roots stretching back to 1915/16.',
          'Standing atop the all-time honours roll is Wydad AC with 22 Botola titles — the benchmark record in Moroccan football history — ahead of AS FAR and Raja CA (13 titles each), MAS Fès (5), and KAC Kénitra (4).',
          'Visit the standalone Botola Legacy page to explore every champion season by season, era milestones, club founding timelines, and Moroccan football icons including Larbi Benbarek, Ahmed Faras, Badou Zaki, Mohamed Timoumi, Abdelmajid Dolmy, Mustapha Hadji, Aziz Bouderbala, and Walid Regragui.',
        ],
        keyFacts: [
          { label: 'Record Holder', value: 'Wydad AC · 22 Botola titles' },
          { label: 'Joint Second', value: 'AS FAR & Raja CA · 13 titles each' },
          { label: 'Latest Champion', value: 'MAS Fès · 2025/26 (59 points)' },
          { label: 'Archive Scope', value: '70 completed seasons (1956/57–2025/26)' },
        ],
        clubCodes: ['WAC', 'AS FAR', 'RCA', 'MAS'],
        sourceLabel: 'Botola Legacy Archive (PDF)',
        sourceUrl: '/assets/aistudio/Botola_Legacy_Moroccan_Football_1957-2026_e279b479.pdf',
        targetPage: 'legacy',
        targetLabel: 'Open Botola Legacy',
        tone: 'gold',
      },
      {
        id: 'coupe-du-trone-placeholders',
        category: 'continental',
        categoryLabel: 'CAF & FIFA',
        tag: 'National Cup',
        dateLabel: 'Oct 2027 – May 2028',
        readTime: '2 min read',
        title: 'Coupe du Trône 2027/28 calendar placeholders mapped around league play',
        excerpt:
          'Four proposed cup dates slot between Botola rounds, with the final penciled in for Saturday 6 May 2028 on a free league weekend.',
        body: [
          'Although FRMF has not yet released the official 2027/28 Coupe du Trône draw or match dates, the season planner reserves four placeholder dates so league weekends remain free of direct conflicts.',
          'The Round of 16 is placed on Thursday 28 October 2027 (20:00), followed by midweek Quarter-finals on Tuesday 22 February 2028 after the CAF group stage concludes. Semi-finals sit on Wednesday 26 April 2028.',
          'The showpiece Final is provisionally penciled in for Saturday 6 May 2028 (20:00), one week before Botola Pro’s simultaneous Round 30 finale on 13 May 2028.',
        ],
        keyFacts: [
          { label: 'Round of 16', value: 'Thu 28 Oct 2027 · 20:00' },
          { label: 'Quarter-finals', value: 'Tue 22 Feb 2028 · 20:00' },
          { label: 'Semi-finals', value: 'Wed 26 Apr 2028 · 20:00' },
          { label: 'Final', value: 'Sat 06 May 2028 · 20:00' },
        ],
        clubCodes: ['RSB', 'RCA', 'WAC', 'AS FAR'],
        sourceLabel: 'Morocco World News — Throne Cup timing',
        sourceUrl:
          'https://www.moroccoworldnews.com/2026/12/350527/belkchour-throne-cup-to-return-in-ramadan-botola-pro-first-half-ends-january-30/',
        targetPage: 'calendar',
        targetLabel: 'Check Cup Dates',
        tone: 'violet',
      },
      {
        id: 'venues-homologation-watch',
        category: 'venues',
        categoryLabel: 'Clubs & Venues',
        tag: 'Stadium Watch',
        dateLabel: '2027/28 Venue Notes',
        readTime: '2 min read',
        title: 'Home stadium notes: 16 clubs tracked with four venues flagged for reconfirmation',
        excerpt:
          'Stade El Bachir, Stade Yacoub El Mansour, Stade Al Medina, and Grand Stade de Marrakech carry homologation reminders before official publication.',
        body: [
          'The fixture planner uses the 2026/27 Botola stadium listings as its starting baseline across all 16 clubs. Raja CA and Wydad AC share Complexe Sportif Mohammed V in Casablanca, while FUS Rabat plays at Stade Moulay Hassan and AS FAR is slated for Stade Prince Moulay Abdellah.',
          'Four venues carry explicit pre-season confirmation notes: US Amal Tiznit uses Stade El Bachir in Mohammedia as a temporary home ground; Widad Témara is listed at Stade Yacoub El Mansour; Union Touarga Sportif is assigned Stade Al Medina; and KAC Marrakech lists Grand Stade de Marrakech with El Harti also noted.',
          'Every club card in the Clubs page links directly to its projected formation, starting XI, squad roster, and coaching staff snapshot.',
        ],
        keyFacts: [
          { label: 'Clubs Listed', value: `${clubCount} Botola Pro clubs` },
          { label: 'Squad Snapshot', value: squadPlayers > 0 ? `${squadPlayers} players tracked` : 'All 16 squads loaded' },
          { label: 'Shared Venue', value: 'Complexe Mohammed V (RCA & WAC)' },
          { label: 'Watch List', value: 'UTS · USAT · WST · KACM' },
        ],
        clubCodes: ['USAT', 'WST', 'UTS', 'KACM'],
        sourceLabel: 'OStadium — Botola Pro 1 Venue List',
        sourceUrl: 'https://www.ostadium.com/competition/botola-pro-1/2515/saison-2026-2027',
        targetPage: 'clubs',
        targetLabel: 'Open Clubs & Squads',
        tone: 'emerald',
      },
      {
        id: 'simultaneous-finale-r29-r30',
        category: 'programme',
        categoryLabel: '2027/28 Programme',
        tag: 'Season Finale',
        dateLabel: '22 Apr & 13 May 2028',
        readTime: '2 min read',
        title: 'Rounds 29 and 30 locked for simultaneous Saturday 18:00 kick-offs',
        excerpt:
          'To protect competitive fairness down the stretch, all 16 fixtures across the final two matchdays kick off together on Saturday evenings.',
        body: [
          'Following standard top-flight sporting integrity practice, the final two rounds of the 2027/28 fixture model abandon the staggered Friday-to-Sunday broadcast pattern.',
          'All eight Round 29 matches kick off simultaneously on Saturday 22 April 2028 at 18:00, highlighted by Hassania Agadir vs Wydad AC, Raja CA vs RCA Zemamra, AS FAR vs DHJ, and MAS Fès vs RS Berkane.',
          'The season concludes three weeks later on Saturday 13 May 2028 at 18:00 with COD Meknès vs AS FAR, Wydad AC vs DHJ, RS Berkane vs KAC Marrakech, and Raja CA vs MAS Fès among the eight simultaneous finales.',
        ],
        keyFacts: [
          { label: 'Round 29', value: 'Sat 22 Apr 2028 · All 8 at 18:00' },
          { label: 'Round 30', value: 'Sat 13 May 2028 · All 8 at 18:00' },
          { label: 'Gap Between', value: '3 weeks (Coupe du Trône Final window)' },
          { label: 'Format', value: 'Synchronized kick-off for fairness' },
        ],
        clubCodes: ['RCA', 'MAS', 'CODM', 'AS FAR', 'HUSA', 'WAC'],
        sourceLabel: 'Botola Pro 2027/28 Fixture Planner (PDF)',
        sourceUrl: '/assets/aistudio/Botola_Pro_2027_2028_Fixture_Planner_a2af93fb.pdf',
        targetPage: 'schedule',
        targetLabel: 'Jump to Round 30',
        jumpRound: 30,
        tone: 'fuchsia',
      },
      {
        id: 'moroccan-referee-pool-2027',
        category: 'venues',
        categoryLabel: 'Clubs & Venues',
        tag: 'Officials',
        dateLabel: '2027 FIFA List',
        readTime: '2 min read',
        title: '11 Moroccan FIFA-accredited referees assigned across the proposed season',
        excerpt:
          'Names are drawn directly from Morocco’s published 2027 international referee list; individual match designations remain planning proposals.',
        body: [
          'The officiating roster distributes all 240 matches evenly across 11 real Moroccan officials drawn from the published 2027 FIFA international list: Jalal Jayed, Hamza El Farek, Mustapha Kachaf, Mohamed El Baroudi, Hicham Temsamani, Azzedine Boulfayed, Amine El Maataoui, Zakia El Grini, Zoulikha Harmass, Sabah Sedir, and Nouhaila Belkhokh.',
          'Jalal Jayed is provisionally scheduled to take charge of both legs of the Casablanca Derby in Round 10 and Round 25, while every round blends officials across Friday, Saturday, and Sunday kick-off slots.',
          'Official weekly appointments are issued exclusively by FRMF prior to each matchday.',
        ],
        keyFacts: [
          { label: 'Referee Pool', value: `${data.referees.length} FIFA-accredited officials` },
          { label: 'Coverage', value: '240 fixtures across 30 rounds' },
          { label: 'Casablanca Derby', value: 'Jalal Jayed (proposed R10 & R25)' },
          { label: 'Status', value: 'Proposed planning assignments' },
        ],
        clubCodes: [],
        sourceLabel: 'Le360 Sport — 2027 FIFA Referee List',
        sourceUrl:
          'https://sport.le360.ma/football/frmf-40-arbitres-marocains-accredites-par-la-fifa-pour-2027_I6KIBCLXDFEYTJUN75YBMKT65Y/',
        targetPage: 'officials',
        targetLabel: 'Open Officials Page',
        tone: 'violet',
      },
      {
        id: 'mas-fes-2025-26-champion',
        category: 'legacy',
        categoryLabel: 'History & Legacy',
        tag: 'Latest Champion',
        dateLabel: '5 July 2026',
        readTime: '2 min read',
        title: 'MAS Fès enters the archive as 2025/26 champion with 59 points',
        excerpt:
          'The historic Fès club secured its fifth national championship title on 5 July 2026, following RS Berkane’s maiden triumph in 2024/25.',
        body: [
          'The most recent completed Botola Pro 1 season concluded on 5 July 2026 with Maghreb de Fès (MAS) finishing first on 59 points after a 2–0 victory over Olympique Dcheira — sealing the club’s fifth national championship.',
          'The triumph extended a vibrant modern stretch for Moroccan football following RS Berkane’s first-ever national title in 2024/25, Raja CA’s 2023/24 crown, and AS FAR’s 2022/23 championship.',
          'All completed season records through 2025/26 are archived in full inside the Botola Legacy page.',
        ],
        keyFacts: [
          { label: '2025/26 Champion', value: 'MAS Fès (5th title)' },
          { label: 'Points Total', value: '59 points' },
          { label: 'Decided', value: '5 July 2026 (officially announced 6 July)' },
          { label: 'Prior Winner', value: 'RS Berkane (2024/25 · 1st title)' },
        ],
        clubCodes: ['MAS', 'RSB', 'RCA', 'AS FAR'],
        sourceLabel: 'Botola Legacy Archive (PDF)',
        sourceUrl: '/assets/aistudio/Botola_Legacy_Moroccan_Football_1957-2026_e279b479.pdf',
        targetPage: 'legacy',
        targetLabel: 'See Champions Roll',
        tone: 'emerald',
      },
    ];
  }, [data, squads]);

  const filteredStories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stories.filter((s) => {
      if (category !== 'all' && s.category !== category) return false;
      if (!q) return true;
      const hay = `${s.title} ${s.excerpt} ${s.categoryLabel} ${s.tag} ${s.clubCodes.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [stories, category, query]);

  const leadStory = useMemo(() => {
    if (category === 'all' && !query.trim()) {
      return stories.find((s) => s.featured) ?? filteredStories[0] ?? null;
    }
    return filteredStories[0] ?? null;
  }, [stories, filteredStories, category, query]);

  const gridStories = useMemo(() => {
    if (!leadStory) return filteredStories;
    return filteredStories.filter((s) => s.id !== leadStory.id);
  }, [filteredStories, leadStory]);

  const upcomingWire = useMemo(() => {
    return [
      { label: 'Round 01 Opener', date: '13 Aug 2027', sub: 'AS FAR vs Wydad AC', round: 1 },
      { label: 'CAF Prelim R1', date: '03–05 Sep 2027', sub: 'First leg window', round: undefined },
      { label: 'Coupe du Trône R16', date: '28 Oct 2027', sub: 'Proposed placeholder', round: undefined },
      { label: 'THE BIG ROUND · R10', date: '05–07 Nov 2027', sub: 'Casablanca Derby & more', round: 10 },
      { label: 'THE BIG ROUND · R25', date: '17–19 Mar 2028', sub: 'Return derby weekend', round: 25 },
      { label: 'Round 30 Finale', date: '13 May 2028', sub: 'All 8 ties at 18:00', round: 30 },
    ];
  }, []);

  const officialSources = useMemo(
    () => [
      {
        label: 'Botola Pro 2027/28 Fixture Planner PDF',
        url: '/assets/aistudio/Botola_Pro_2027_2028_Fixture_Planner_a2af93fb.pdf',
      },
      {
        label: 'Botola Legacy Archive PDF (1956–2026)',
        url: '/assets/aistudio/Botola_Legacy_Moroccan_Football_1957-2026_e279b479.pdf',
      },
      {
        label: 'CAF Competition Calendar 2027–2030',
        url: 'https://www.cafonline.com/media/oxecf5hy/caf-competition-calendar-2027-2030.pdf',
      },
      {
        label: '2027 Moroccan FIFA Referee List',
        url: 'https://sport.le360.ma/football/frmf-40-arbitres-marocains-accredites-par-la-fifa-pour-2027_I6KIBCLXDFEYTJUN75YBMKT65Y/',
      },
    ],
    []
  );

  const handleStoryAction = (story: NewsStory) => {
    setActiveStory(null);
    if (story.jumpRound) {
      onJumpToRound(story.jumpRound);
    } else {
      onNavigatePage(story.targetPage);
    }
  };

  return (
    <section className="relative py-[48px] sm:py-[72px]">
      <div className="mx-auto w-[min(1240px,calc(100%-32px))] sm:w-[min(1240px,calc(100%-48px))]">
        {/* Premium Magazine Masthead */}
        <header className="mb-8 flex flex-wrap items-end justify-between gap-6 border-b border-[rgba(196,181,253,0.18)] pb-7">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#e8c87a]">
              <Newspaper className="h-3.5 w-3.5" />
              <span>Official Editorial Desk · 2027/28 Edition</span>
            </div>
            <div className="flex flex-col items-start">
              <span className="font-[var(--font-display)] text-[clamp(36px,5vw,60px)] font-extrabold leading-[0.9] tracking-[-0.03em] text-[#f6f2ff]">
                BOTOLA PRO
              </span>
              <span className="bg-gradient-to-r from-[#f5dfa2] via-[#e8c87a] to-[#c4b5fd] bg-clip-text font-[var(--font-display)] text-[clamp(36px,5vw,60px)] font-extrabold leading-[0.98] tracking-[-0.03em] text-transparent">
                NEWS
              </span>
            </div>
            <p className="mt-3 max-w-[640px] text-[14.5px] leading-relaxed text-[#b1a3cc]">
              Verified dispatches, marquee derby previews, calendar briefings, venue notes, and
              historical features built directly from the 2027/28 season planner and Botola Legacy
              archive.
            </p>
          </div>

          <div className="flex flex-col items-start gap-2.5 sm:items-end">
            <span className="inline-flex items-center gap-2 font-[var(--font-num)] text-[20px] font-bold tracking-[0.06em] text-[#f5dfa2]">
              <BotolaCrest className="h-7 w-6" />
              SEASON 2027 / 28
            </span>
            <div className="relative w-full sm:w-[270px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9a8bb8]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search news, clubs, derbies…"
                aria-label="Search Botola Pro News"
                className="h-[40px] w-full rounded-xl border border-[rgba(196,181,253,0.22)] bg-[rgba(14,8,28,0.78)] pl-9 pr-3 text-[13px] text-[#f6f2ff] outline-none transition placeholder:text-[#9a8bb8] focus:border-[#e8c87a]/70 focus:shadow-[0_0_0_3px_rgba(232,200,122,0.14)]"
              />
            </div>
          </div>
        </header>

        {/* Category Filter Rail */}
        <div
          role="tablist"
          aria-label="News categories"
          className="thin-scrollbar mb-8 flex items-center gap-2 overflow-x-auto pb-1"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat.id)}
                className={`shrink-0 cursor-pointer rounded-xl border px-4 py-2 text-[12.5px] font-semibold transition ${
                  active
                    ? 'border-[#f5dfa2] bg-[linear-gradient(135deg,#f5dfa2,#d4aa52)] text-[#160a28] shadow-[0_6px_18px_rgba(232,200,122,0.25)]'
                    : 'border-[rgba(196,181,253,0.2)] bg-[rgba(28,15,52,0.65)] text-[#cbbde4] hover:border-[rgba(232,200,122,0.45)] hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {filteredStories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[rgba(196,181,253,0.3)] px-6 py-16 text-center">
            <h2 className="font-[var(--font-display)] text-[22px] font-bold text-[#f6f2ff]">
              No stories match your filter
            </h2>
            <p className="mt-2 text-[14px] text-[#b1a3cc]">
              Try another keyword or reset to view all Botola Pro dispatches.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setQuery('');
              }}
              className="mt-5 cursor-pointer rounded-xl border border-[#e8c87a]/60 bg-[rgba(232,200,122,0.12)] px-4 py-2 text-[12.5px] font-bold text-[#f5dfa2] transition hover:bg-[rgba(232,200,122,0.22)]"
            >
              Show all stories
            </button>
          </div>
        ) : (
          <>
            {/* Lead Cover Story + Key Dates Wire */}
            {leadStory && (
              <div className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.48fr)_340px]">
                <article
                  onClick={() => setActiveStory(leadStory)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveStory(leadStory);
                    }
                  }}
                  className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-[22px] border border-[rgba(232,200,122,0.44)] bg-gradient-to-br p-6 shadow-[0_28px_72px_rgba(4,1,12,0.68),inset_0_1px_0_rgba(245,223,162,0.24)] transition hover:-translate-y-0.5 hover:border-[#f5dfa2] sm:p-8 ${TONE_STYLES[leadStory.tone].glow}`}
                >
                  <div
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${TONE_STYLES[leadStory.tone].line}`}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(232,200,122,0.18),transparent_68%)]"
                  />

                  <div className="relative">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-[var(--font-num)] text-[11px] font-extrabold uppercase tracking-[0.12em] ${TONE_STYLES[leadStory.tone].badge}`}
                        >
                          {leadStory.category === 'big-round' && <Crown className="h-3 w-3" />}
                          {leadStory.tag}
                        </span>
                        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#cbbde4]">
                          {leadStory.categoryLabel}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[#b1a3cc]">
                        <Clock className="h-3.5 w-3.5" />
                        {leadStory.readTime}
                      </span>
                    </div>

                    {/* Featured Club Crest Strip */}
                    {leadStory.clubCodes.length > 0 && (
                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        {leadStory.clubCodes.slice(0, 6).map((code) => (
                          <div
                            key={code}
                            className="rounded-xl border border-[rgba(245,223,162,0.22)] bg-[rgba(14,8,28,0.52)] p-1.5"
                          >
                            <ClubBadge code={code} team={teamByCode[code]} size="md" />
                          </div>
                        ))}
                      </div>
                    )}

                    <h2 className="mt-6 max-w-[720px] font-[var(--font-display)] text-[clamp(26px,3.6vw,42px)] font-extrabold leading-[1.06] tracking-[-0.02em] text-[#f6f2ff] transition group-hover:text-[#fff6dc]">
                      {leadStory.title}
                    </h2>
                    <p className="mt-4 max-w-[650px] text-[15px] leading-[1.68] text-[#d2c5ea]">
                      {leadStory.excerpt}
                    </p>
                  </div>

                  <div className="relative mt-7 flex flex-col gap-4 border-t border-[rgba(196,181,253,0.16)] pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#cbbde4]">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#f5dfa2]">
                          <CalendarDays className="h-3.5 w-3.5" />
                          {leadStory.dateLabel}
                        </span>
                        <span className="text-[#9a8bb8]">Source: {leadStory.sourceLabel}</span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#f5dfa2] transition group-hover:translate-x-0.5">
                        Read full brief
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      {renderEngagementBar(leadStory)}
                      {!account && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onNavigatePage('account');
                          }}
                          className="inline-flex cursor-pointer items-center gap-1.5 text-[11.5px] font-semibold text-[#c4b5fd] transition hover:text-[#f3e8ff]"
                        >
                          <User className="h-3.5 w-3.5" />
                          Sign in to comment with your profile
                        </button>
                      )}
                    </div>
                  </div>
                </article>

                {/* Key Season Dates Wire */}
                <aside className="flex flex-col justify-between rounded-[22px] border border-[rgba(196,181,253,0.2)] bg-[rgba(22,12,42,0.82)] p-5 backdrop-blur-md sm:p-6">
                  <div>
                    <div className="mb-4 flex items-center justify-between border-b border-[rgba(196,181,253,0.14)] pb-3">
                      <h3 className="flex items-center gap-2 font-[var(--font-display)] text-[17px] font-bold text-[#f6f2ff]">
                        <Flame className="h-4 w-4 text-[#e8c87a]" />
                        Season Key Dates
                      </h3>
                      <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#a78bfa]">
                        2027/28
                      </span>
                    </div>

                    <div className="divide-y divide-[rgba(196,181,253,0.1)]">
                      {upcomingWire.map((item) => {
                        const isBig = item.round === 10 || item.round === 25;
                        return (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() =>
                              item.round ? onJumpToRound(item.round) : onNavigatePage('calendar')
                            }
                            className="group flex w-full cursor-pointer items-center justify-between gap-3 py-3 text-left transition first:pt-1 last:pb-1"
                          >
                            <div className="min-w-0">
                              <strong
                                className={`block truncate font-[var(--font-display)] text-[14px] font-bold transition ${
                                  isBig
                                    ? 'text-[#f5dfa2] group-hover:text-white'
                                    : 'text-[#f6f2ff] group-hover:text-[#d8b4fe]'
                                }`}
                              >
                                {isBig && <Crown className="mr-1 inline h-3 w-3" />}
                                {item.label}
                              </strong>
                              <span className="block truncate text-[11.5px] text-[#9a8bb8]">
                                {item.sub}
                              </span>
                            </div>
                            <span className="shrink-0 whitespace-nowrap font-[var(--font-num)] text-[13px] font-bold tracking-[0.04em] text-[#d8c8ff]">
                              {item.date}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigatePage('calendar')}
                    className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[rgba(232,200,122,0.34)] bg-[rgba(232,200,122,0.09)] px-4 py-2.5 text-[12px] font-bold text-[#f5dfa2] transition hover:border-[#f5dfa2] hover:bg-[rgba(232,200,122,0.18)]"
                  >
                    Open Full Season Calendar
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </aside>
              </div>
            )}

            {/* Editorial Story Grid */}
            {gridStories.length > 0 && (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {gridStories.map((story) => {
                  const tone = TONE_STYLES[story.tone];
                  return (
                    <article
                      key={story.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setActiveStory(story)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveStory(story);
                        }
                      }}
                      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-[18px] border border-[rgba(196,181,253,0.18)] bg-[linear-gradient(165deg,rgba(36,19,66,0.82),rgba(18,10,34,0.92))] transition duration-200 hover:-translate-y-0.5 hover:border-[rgba(232,200,122,0.52)] hover:shadow-[0_18px_44px_rgba(4,1,12,0.55)]"
                    >
                      <span
                        aria-hidden="true"
                        className={`h-[2px] w-full bg-gradient-to-r ${tone.line}`}
                      />

                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded border px-2 py-0.5 font-[var(--font-num)] text-[10.5px] font-bold uppercase tracking-[0.1em] ${tone.badge}`}
                          >
                            {story.tag}
                          </span>
                          <span className="text-[11px] text-[#9a8bb8]">{story.readTime}</span>
                        </div>

                        {story.clubCodes.length > 0 && (
                          <div className="mt-4 flex items-center gap-2">
                            {story.clubCodes.slice(0, 4).map((code) => (
                              <ClubBadge key={code} code={code} team={teamByCode[code]} size="sm" />
                            ))}
                          </div>
                        )}

                        <h3 className="mt-4 font-[var(--font-display)] text-[19px] font-bold leading-[1.2] text-[#f6f2ff] transition group-hover:text-[#f5dfa2]">
                          {story.title}
                        </h3>
                        <p className="mt-2.5 flex-1 text-[13px] leading-[1.6] text-[#b1a3cc]">
                          {story.excerpt}
                        </p>

                        <div className="mt-5 flex flex-col gap-3 border-t border-[rgba(196,181,253,0.12)] pt-3.5 text-[11.5px]">
                          {renderEngagementBar(story, true)}
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#cbbde4]">{story.dateLabel}</span>
                            <span className="inline-flex items-center gap-1 font-bold text-[#f5dfa2] transition group-hover:translate-x-0.5">
                              Read
                              <ArrowRight className="h-3.5 w-3.5" />
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Official Sources & Documentation Strip */}
        <section className="mt-12 rounded-[20px] border border-[rgba(196,181,253,0.18)] bg-[rgba(22,12,42,0.72)] p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <FileText className="h-4 w-4 text-[#e8c87a]" />
              <h2 className="font-[var(--font-display)] text-[18px] font-bold text-[#f6f2ff]">
                Verified Reference Sources
              </h2>
            </div>
            <span className="text-[11.5px] text-[#9a8bb8]">
              2027/28 fixture items reflect the planning model — not official FRMF announcements.
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {officialSources.map((src) => (
              <a
                key={src.label}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-2 rounded-xl border border-[rgba(196,181,253,0.16)] bg-[rgba(14,8,28,0.6)] px-3.5 py-3 text-[12px] font-semibold text-[#d8c8ff] transition hover:border-[#e8c87a]/55 hover:text-[#f5dfa2]"
              >
                <span className="line-clamp-2">{src.label}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#a78bfa] group-hover:text-[#f5dfa2]" />
              </a>
            ))}
          </div>
        </section>

        {/* Next CAF Windows Mini Strip */}
        <section className="mt-6 rounded-[20px] border border-[rgba(196,181,253,0.14)] bg-[rgba(18,10,36,0.58)] p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#cbbde4]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#a78bfa]" />
              Upcoming Calendar Briefings
            </span>
            <button
              type="button"
              onClick={() => onNavigatePage('calendar')}
              className="cursor-pointer text-[11.5px] font-semibold text-[#f5dfa2] hover:text-white"
            >
              See all →
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {data.cafCalendar.slice(0, 4).map((ev) => (
              <div
                key={ev.event}
                className="rounded-xl border border-[rgba(196,181,253,0.12)] bg-[rgba(14,8,28,0.5)] px-3.5 py-3"
              >
                <span className="font-[var(--font-num)] text-[13px] font-bold text-[#e8c87a]">
                  {shortDate(ev.start)} – {shortDate(ev.end)}
                </span>
                <strong className="mt-1 block font-[var(--font-display)] text-[13.5px] font-bold text-[#f6f2ff]">
                  {ev.event}
                </strong>
                <span className="mt-0.5 block text-[11px] text-[#9a8bb8]">{ev.category}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Article Reader Modal */}
      {activeStory && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[rgba(6,2,16,0.82)] p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-modal-title"
          onClick={() => setActiveStory(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="thin-scrollbar relative max-h-[88vh] w-full max-w-[780px] overflow-y-auto rounded-[22px] border border-[rgba(232,200,122,0.42)] bg-[#140a26] shadow-[0_32px_90px_rgba(0,0,0,0.75)]"
          >
            <div
              aria-hidden="true"
              className={`h-[3px] w-full bg-gradient-to-r ${TONE_STYLES[activeStory.tone].line}`}
            />

            <button
              type="button"
              onClick={() => setActiveStory(null)}
              aria-label="Close article"
              className="absolute right-4 top-4 grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[rgba(196,181,253,0.24)] bg-[rgba(14,8,28,0.8)] text-[#d8c8ff] transition hover:border-[#f5dfa2] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 pr-10">
                <span
                  className={`rounded border px-2 py-0.5 font-[var(--font-num)] text-[11px] font-bold uppercase tracking-[0.1em] ${TONE_STYLES[activeStory.tone].badge}`}
                >
                  {activeStory.tag}
                </span>
                <span className="text-[11.5px] font-semibold text-[#cbbde4]">
                  {activeStory.categoryLabel}
                </span>
                <span className="text-[11.5px] text-[#9a8bb8]">· {activeStory.dateLabel}</span>
                <span className="inline-flex items-center gap-1 text-[11.5px] text-[#9a8bb8]">
                  · <BookOpen className="h-3 w-3" /> {activeStory.readTime}
                </span>
              </div>

              <h2
                id="news-modal-title"
                className="mt-4 font-[var(--font-display)] text-[clamp(24px,3.2vw,34px)] font-extrabold leading-[1.12] text-[#f6f2ff]"
              >
                {activeStory.title}
              </h2>

              <p className="mt-3 text-[15px] font-medium leading-[1.6] text-[#e2d6f5]">
                {activeStory.excerpt}
              </p>

              {/* Key Facts Grid */}
              <div className="mt-6 grid grid-cols-1 gap-2.5 rounded-2xl border border-[rgba(196,181,253,0.16)] bg-[rgba(28,15,52,0.55)] p-4 sm:grid-cols-2">
                {activeStory.keyFacts.map((kf) => (
                  <div key={kf.label}>
                    <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#a78bfa]">
                      {kf.label}
                    </span>
                    <strong className="mt-0.5 block text-[13px] font-semibold text-[#f5dfa2]">
                      {kf.value}
                    </strong>
                  </div>
                ))}
              </div>

              {/* Body Copy */}
              <div className="mt-6 space-y-4 text-[14.5px] leading-[1.78] text-[#cbbde4]">
                {activeStory.body.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              {/* Related Clubs */}
              {activeStory.clubCodes.length > 0 && (
                <div className="mt-7 border-t border-[rgba(196,181,253,0.14)] pt-5">
                  <span className="mb-3 block text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#a78bfa]">
                    Related Clubs — Inspect Formation &amp; Squad
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {activeStory.clubCodes.map((code) => {
                      const club = teamByCode[code];
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => {
                            setActiveStory(null);
                            onOpenClubSheet(code);
                          }}
                          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[rgba(196,181,253,0.2)] bg-[rgba(28,15,52,0.65)] px-3 py-1.5 text-[12px] font-semibold text-[#f6f2ff] transition hover:border-[#e8c87a]/60 hover:text-[#f5dfa2]"
                        >
                          <ClubBadge code={code} team={club} size="xs" />
                          <span>{club?.name ?? code}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(196,181,253,0.14)] pt-5">
                <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#9a8bb8]">
                  <MapPin className="h-3.5 w-3.5 text-[#a78bfa]" />
                  {activeStory.sourceUrl ? (
                    <a
                      href={activeStory.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#d8c8ff] hover:text-[#f5dfa2]"
                    >
                      {activeStory.sourceLabel}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <span>{activeStory.sourceLabel}</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleStoryAction(activeStory)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#f5dfa2] to-[#d4aa52] px-4 py-2.5 text-[12.5px] font-extrabold text-[#160a28] transition hover:brightness-105"
                >
                  {activeStory.targetLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Reactions & Comments Section */}
              <div
                ref={commentsSectionRef}
                className="mt-7 rounded-2xl border border-[rgba(168,85,247,0.28)] bg-[linear-gradient(160deg,rgba(46,16,84,0.45),rgba(18,10,34,0.85))] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(196,181,253,0.14)] pb-4">
                  <div>
                    <h3 className="flex items-center gap-2 font-[var(--font-display)] text-[17px] font-bold text-[#f6f2ff]">
                      <MessageSquare className="h-4 w-4 text-[#c084fc]" />
                      Supporter Reactions &amp; Comments
                    </h3>
                    <p className="mt-0.5 text-[11.5px] text-[#9a8bb8]">
                      Saved locally in this browser — no database required.
                    </p>
                  </div>
                  {renderEngagementBar(activeStory)}
                </div>

                {/* Comment Composer */}
                <form
                  onSubmit={(e) => handleAddComment(e, activeStory.id)}
                  className="mt-4 space-y-3"
                >
                  {account ? (
                    <div className="flex items-center gap-2.5 text-[12.5px] text-[#e9d5ff]">
                      <span className="inline-grid h-8 w-8 place-items-center overflow-hidden rounded-lg border border-[#a855f7]/45 bg-[rgba(109,40,217,0.28)] p-0.5">
                        <ClubBadge
                          code={account.favoriteClubCode}
                          team={teamByCode[account.favoriteClubCode]}
                          size="xs"
                        />
                      </span>
                      <span>
                        Commenting as <strong className="text-white">{account.displayName}</strong>
                        <span className="ml-1.5 text-[#a78bfa]">@{account.username}</span>
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <input
                        type="text"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Your name (guest)"
                        maxLength={40}
                        aria-label="Your name"
                        className="h-[38px] w-full rounded-xl border border-[rgba(196,181,253,0.24)] bg-[rgba(12,7,26,0.8)] px-3 text-[13px] text-[#f6f2ff] outline-none transition placeholder:text-[#8b7aa8] focus:border-[#a855f7] sm:max-w-[240px]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setActiveStory(null);
                          onNavigatePage('account');
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[rgba(168,85,247,0.4)] bg-[rgba(124,58,237,0.16)] px-3 py-1.5 text-[11.5px] font-semibold text-[#e9d5ff] transition hover:border-[#c084fc] hover:bg-[rgba(139,92,246,0.3)]"
                      >
                        <User className="h-3.5 w-3.5" />
                        Create Account / Sign In
                      </button>
                    </div>
                  )}

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Share your thoughts on this story…"
                      rows={2}
                      maxLength={500}
                      aria-label="Write a comment"
                      className="flex-1 resize-none rounded-xl border border-[rgba(196,181,253,0.24)] bg-[rgba(12,7,26,0.82)] px-3.5 py-2.5 text-[13px] text-[#f6f2ff] outline-none transition placeholder:text-[#8b7aa8] focus:border-[#a855f7] focus:shadow-[0_0_0_3px_rgba(168,85,247,0.18)]"
                    />
                    <button
                      type="submit"
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 self-end rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#a855f7] px-4 py-2.5 text-[12.5px] font-bold text-white shadow-[0_8px_22px_rgba(124,58,237,0.38)] transition hover:brightness-110 active:scale-95 sm:h-[42px]"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Post
                    </button>
                  </div>

                  {commentError && (
                    <p className="text-[12px] font-medium text-[#d8b4fe]">{commentError}</p>
                  )}
                </form>

                {/* Comment List */}
                {(() => {
                  const list = getStoryEngagement(engagement, activeStory.id).comments;
                  if (list.length === 0) {
                    return (
                      <div className="mt-5 rounded-xl border border-dashed border-[rgba(196,181,253,0.2)] px-4 py-6 text-center text-[12.5px] text-[#9a8bb8]">
                        No comments yet. Be the first supporter to weigh in.
                      </div>
                    );
                  }
                  return (
                    <ul className="mt-5 space-y-2.5">
                      {list.map((c) => {
                        const canDelete = c.authorId === actorId;
                        const club = c.authorClubCode ? teamByCode[c.authorClubCode] : undefined;
                        return (
                          <li
                            key={c.id}
                            className="rounded-xl border border-[rgba(196,181,253,0.16)] bg-[rgba(14,8,28,0.68)] p-3.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2">
                                {club ? (
                                  <ClubBadge code={club.code} team={club} size="xs" />
                                ) : (
                                  <span className="inline-grid h-6 w-6 place-items-center rounded-md bg-[rgba(139,92,246,0.28)] font-[var(--font-display)] text-[10px] font-extrabold text-[#e9d5ff]">
                                    {getInitials(c.authorName)}
                                  </span>
                                )}
                                <strong className="text-[13px] font-bold text-[#f6f2ff]">
                                  {c.authorName}
                                </strong>
                                <span className="text-[11px] text-[#9a8bb8]">
                                  · {formatRelativeTime(c.createdAt)}
                                </span>
                              </div>
                              {canDelete && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteComment(activeStory.id, c.id)}
                                  aria-label="Delete comment"
                                  title="Delete comment"
                                  className="cursor-pointer rounded-md p-1 text-[#9a8bb8] transition hover:bg-[rgba(168,85,247,0.18)] hover:text-[#e9d5ff]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                            <p className="mt-2 whitespace-pre-wrap text-[13px] leading-[1.58] text-[#d2c5ea]">
                              {c.text}
                            </p>
                          </li>
                        );
                      })}
                    </ul>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
