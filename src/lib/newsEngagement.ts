export type StoryReaction = 'like' | 'dislike';

export interface NewsComment {
  id: string;
  authorId: string | null;
  authorName: string;
  authorClubCode?: string;
  text: string;
  createdAt: string;
}

export interface StoryEngagement {
  likes: number;
  dislikes: number;
  shares: number;
  comments: NewsComment[];
  reactionsByActor: Record<string, StoryReaction>;
}

export type NewsEngagementMap = Record<string, StoryEngagement>;

const ENGAGEMENT_KEY = 'botola_news_engagement_v1';

function emptyEngagement(): StoryEngagement {
  return {
    likes: 0,
    dislikes: 0,
    shares: 0,
    comments: [],
    reactionsByActor: {},
  };
}

export function loadNewsEngagement(): NewsEngagementMap {
  try {
    const raw = window.localStorage.getItem(ENGAGEMENT_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as NewsEngagementMap) : {};
  } catch {
    return {};
  }
}

export function saveNewsEngagement(map: NewsEngagementMap): void {
  try {
    window.localStorage.setItem(ENGAGEMENT_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function getStoryEngagement(
  map: NewsEngagementMap,
  storyId: string,
): StoryEngagement {
  return map[storyId] ?? emptyEngagement();
}

export function toggleStoryReaction(
  map: NewsEngagementMap,
  storyId: string,
  actorId: string,
  reaction: StoryReaction,
): NewsEngagementMap {
  const prev = getStoryEngagement(map, storyId);
  const currentReaction = prev.reactionsByActor[actorId];
  const nextReactions = { ...prev.reactionsByActor };
  let likes = prev.likes;
  let dislikes = prev.dislikes;

  if (currentReaction === reaction) {
    // Toggle off
    delete nextReactions[actorId];
    if (reaction === 'like') likes = Math.max(0, likes - 1);
    else dislikes = Math.max(0, dislikes - 1);
  } else {
    // Remove previous opposite reaction if present
    if (currentReaction === 'like') likes = Math.max(0, likes - 1);
    if (currentReaction === 'dislike') dislikes = Math.max(0, dislikes - 1);

    nextReactions[actorId] = reaction;
    if (reaction === 'like') likes += 1;
    else dislikes += 1;
  }

  const next: NewsEngagementMap = {
    ...map,
    [storyId]: {
      ...prev,
      likes,
      dislikes,
      reactionsByActor: nextReactions,
    },
  };
  saveNewsEngagement(next);
  return next;
}

export function incrementStoryShare(
  map: NewsEngagementMap,
  storyId: string,
): NewsEngagementMap {
  const prev = getStoryEngagement(map, storyId);
  const next: NewsEngagementMap = {
    ...map,
    [storyId]: {
      ...prev,
      shares: prev.shares + 1,
    },
  };
  saveNewsEngagement(next);
  return next;
}

export function addStoryComment(
  map: NewsEngagementMap,
  storyId: string,
  comment: Omit<NewsComment, 'id' | 'createdAt'>,
): NewsEngagementMap {
  const prev = getStoryEngagement(map, storyId);
  const entry: NewsComment = {
    ...comment,
    id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  const next: NewsEngagementMap = {
    ...map,
    [storyId]: {
      ...prev,
      comments: [entry, ...prev.comments],
    },
  };
  saveNewsEngagement(next);
  return next;
}

export function deleteStoryComment(
  map: NewsEngagementMap,
  storyId: string,
  commentId: string,
): NewsEngagementMap {
  const prev = getStoryEngagement(map, storyId);
  const next: NewsEngagementMap = {
    ...map,
    [storyId]: {
      ...prev,
      comments: prev.comments.filter((c) => c.id !== commentId),
    },
  };
  saveNewsEngagement(next);
  return next;
}

export function getActorEngagementSummary(
  map: NewsEngagementMap,
  actorId: string,
): { likes: number; dislikes: number; comments: number } {
  let likes = 0;
  let dislikes = 0;
  let comments = 0;
  for (const story of Object.values(map)) {
    const r = story.reactionsByActor[actorId];
    if (r === 'like') likes += 1;
    if (r === 'dislike') dislikes += 1;
    comments += story.comments.filter((c) => c.authorId === actorId).length;
  }
  return { likes, dislikes, comments };
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
