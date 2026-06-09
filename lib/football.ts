const BASE = 'https://api.football-data.org/v4';

// ─── Types ────────────────────────────────────────────────────────────────────

export type MatchStatus =
  | 'SCHEDULED'
  | 'TIMED'
  | 'IN_PLAY'
  | 'PAUSED'
  | 'FINISHED'
  | 'SUSPENDED'
  | 'POSTPONED'
  | 'CANCELLED'
  | 'AWARDED';

export type ApiMatch = {
  id: number;
  competition: { id: number; name: string; code: string; emblem: string };
  utcDate: string;
  status: MatchStatus;
  matchday: number | null;
  stage: string;
  group: string | null;
  homeTeam: { id: number; name: string; shortName: string; tla: string; crest: string };
  awayTeam: { id: number; name: string; shortName: string; tla: string; crest: string };
  score: {
    winner: 'HOME_TEAM' | 'AWAY_TEAM' | 'DRAW' | null;
    fullTime: { home: number | null; away: number | null };
    halfTime: { home: number | null; away: number | null };
  };
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isoDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

function friendlyApiError(status: number): string {
  if (status === 401) return 'Invalid API token. Check EXPO_PUBLIC_FOOTBALL_API_TOKEN.';
  if (status === 403) return 'This competition is not included in your API plan.';
  if (status === 429) return 'API rate limit reached. Try again in a minute.';
  return `Unexpected API error (${status}).`;
}

// ─── Fetcher ──────────────────────────────────────────────────────────────────

/**
 * Fetches matches for a given competition code from football-data.org v4.
 * Window: 7 days back → 30 days forward from today (UTC).
 */
export async function fetchMatches(competitionCode: string): Promise<ApiMatch[]> {
  const token = process.env.EXPO_PUBLIC_FOOTBALL_API_TOKEN;
  if (!token) throw new Error('EXPO_PUBLIC_FOOTBALL_API_TOKEN is not set.');

  const now = new Date();
  const from = new Date(now);
  from.setDate(now.getDate() - 7);
  const to = new Date(now);
  to.setDate(now.getDate() + 30);

  const url =
    `${BASE}/competitions/${competitionCode}/matches` +
    `?dateFrom=${isoDate(from)}&dateTo=${isoDate(to)}`;

  const res = await fetch(url, {
    headers: { 'X-Auth-Token': token },
  });

  if (!res.ok) throw new Error(friendlyApiError(res.status));

  const json = await res.json();
  return (json.matches ?? []) as ApiMatch[];
}
