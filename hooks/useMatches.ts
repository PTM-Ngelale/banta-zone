import { useState, useEffect } from 'react';
import { fetchMatches, ApiMatch } from '@/lib/football';

// ─── Competition mapping ───────────────────────────────────────────────────────

// null = not available on the free football-data.org tier
export const FILTER_TO_CODE: Record<string, string | null> = {
  'WORLD CUP': 'WC',
  'EPL':       'PL',
  'UCL':       'CL',
  'AFCON':     null,
};

// ─── In-memory cache (per competition, TTL 15 min) ────────────────────────────

type CacheEntry = { matches: ApiMatch[]; at: number };
const _cache = new Map<string, CacheEntry>();
const CACHE_TTL = 15 * 60 * 1000;

/** Call before a retry to force a fresh API fetch for the given filter. */
export function clearMatchCache(filter: string) {
  const code = FILTER_TO_CODE[filter] ?? null;
  if (code) _cache.delete(code);
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export type UseMatchesResult = {
  matches: ApiMatch[];
  loading: boolean;
  error: string | null;
  /** true when the selected filter has no API coverage (e.g. AFCON on free tier) */
  unavailable: boolean;
};

/**
 * @param filter   One of the FILTER_TO_CODE keys (e.g. "EPL")
 * @param retryToken  Bump this number to bypass the cache and force a refetch
 */
export function useMatches(filter: string, retryToken = 0): UseMatchesResult {
  const code = FILTER_TO_CODE[filter] ?? null;

  const [matches, setMatches] = useState<ApiMatch[]>([]);
  const [loading, setLoading] = useState(code !== null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!code) {
      setMatches([]);
      setLoading(false);
      setError(null);
      return;
    }

    let active = true;

    // Serve from cache if fresh (retryToken > 0 means cache was already cleared)
    const cached = _cache.get(code);
    if (cached && Date.now() - cached.at < CACHE_TTL) {
      setMatches(cached.matches);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    fetchMatches(code)
      .then((data) => {
        if (!active) return;
        _cache.set(code, { matches: data, at: Date.now() });
        setMatches(data);
      })
      .catch((e: Error) => {
        if (!active) return;
        setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  // retryToken is intentionally in deps — changing it triggers a refetch
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, retryToken]);

  return { matches, loading, error, unavailable: code === null };
}
