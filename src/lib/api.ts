const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://feed.morf.fyi';

export interface Log {
  id: number;
  created_at: string;
  device_id: string;
  username: string | null;
  level: 'debug' | 'info' | 'warn' | 'error';
  category: string;
  event: string;
  message: string | null;
  context: Record<string, unknown> | null;
}

export interface LogFilters {
  level?: string;
  category?: string;
  device_id?: string;
  limit?: number;
}

export interface MediaItem {
  url: string;
  type: 'image' | 'video';
}

export interface FeedItem {
  id: string;
  type: 'workout' | 'post';
  user_id: string;
  username: string | null;
  profile_picture_url: string | null;
  created_at: string;
  // Post fields
  text?: string;
  media?: MediaItem[];
  // Workout fields
  title?: string;
  duration_seconds?: number;
  exercise_count?: number;
  set_count?: number;
  total_volume?: number;
  exercises?: unknown[];
  // Shared
  feed_data?: {
    likes: unknown[];
    comments: unknown[];
  };
}

export interface Post {
  id: string;
  user_id: string;
  text: string;
  media: MediaItem[];
  feed_data: {
    likes: unknown[];
    comments: unknown[];
  };
  created_at: string;
  username: string | null;
  profile_picture_url: string | null;
}

export interface Workout {
  id: string;
  user_id: string;
  title: string;
  duration_seconds: number;
  exercise_count: number;
  set_count: number;
  total_volume: number;
  exercises: unknown[];
  feed_data: {
    likes: unknown[];
    comments: unknown[];
  };
  created_at: string;
  username: string | null;
  profile_picture_url: string | null;
}

export async function fetchLogs(filters: LogFilters = {}): Promise<Log[]> {
  const params = new URLSearchParams();
  if (filters.level) params.set('level', filters.level);
  if (filters.category) params.set('category', filters.category);
  if (filters.device_id) params.set('device_id', filters.device_id);
  if (filters.limit) params.set('limit', filters.limit.toString());

  const url = `${API_BASE}/api/logs${params.toString() ? `?${params}` : ''}`;
  const res = await fetch(url, { cache: 'no-store' });

  if (!res.ok) {
    throw new Error(`Failed to fetch logs: ${res.status}`);
  }

  return res.json();
}

export async function fetchErrorLogs(limit = 100): Promise<Log[]> {
  const res = await fetch(`${API_BASE}/api/logs/errors?limit=${limit}`, { cache: 'no-store' });

  if (!res.ok) {
    throw new Error(`Failed to fetch error logs: ${res.status}`);
  }

  return res.json();
}

export async function cleanupLogs(): Promise<{ success: boolean; deleted: number }> {
  const res = await fetch(`${API_BASE}/api/logs/cleanup`, { method: 'DELETE' });

  if (!res.ok) {
    throw new Error(`Failed to cleanup logs: ${res.status}`);
  }

  return res.json();
}

// Feed API
export async function fetchFeed(limit = 50, offset = 0): Promise<FeedItem[]> {
  const res = await fetch(`${API_BASE}/api/feed?limit=${limit}&offset=${offset}`, { cache: 'no-store' });

  if (!res.ok) {
    throw new Error(`Failed to fetch feed: ${res.status}`);
  }

  return res.json();
}

export async function fetchPosts(limit = 50, offset = 0): Promise<Post[]> {
  const res = await fetch(`${API_BASE}/api/posts?limit=${limit}&offset=${offset}`, { cache: 'no-store' });

  if (!res.ok) {
    throw new Error(`Failed to fetch posts: ${res.status}`);
  }

  return res.json();
}

export async function fetchWorkouts(limit = 50, offset = 0): Promise<Workout[]> {
  const res = await fetch(`${API_BASE}/api/workouts?limit=${limit}&offset=${offset}`, { cache: 'no-store' });

  if (!res.ok) {
    throw new Error(`Failed to fetch workouts: ${res.status}`);
  }

  return res.json();
}

export function getMediaUrl(path: string): string {
  if (path.startsWith('http')) return path;
  return `${API_BASE}${path}`;
}
