import { supabase } from '@/lib/supabase';
import { ApiMatch } from '@/lib/football';

/**
 * Upserts a match row into Supabase so the FK from messages(match_id) is satisfied.
 * Errors are swallowed — callers should check the return value if they need to gate on success.
 */
export async function syncMatch(match: ApiMatch): Promise<boolean> {
  const { error } = await supabase.from('matches').upsert({
    id: String(match.id),
    competition: match.competition.code,
    utc_date: match.utcDate,
    status: match.status,
    home_team_id: match.homeTeam.id,
    home_team: match.homeTeam.shortName || match.homeTeam.name,
    home_crest: match.homeTeam.crest,
    away_team_id: match.awayTeam.id,
    away_team: match.awayTeam.shortName || match.awayTeam.name,
    away_crest: match.awayTeam.crest,
    home_score: match.score.fullTime.home,
    away_score: match.score.fullTime.away,
    stage: match.stage,
    match_group: match.group,
    matchday: match.matchday,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    console.warn('[matchSync] upsert failed:', error.message);
    return false;
  }
  return true;
}

/**
 * Sync a match from raw params (passed via router when navigating from hub).
 */
export async function syncMatchFromParams(p: {
  matchId: string;
  competition: string;
  utcDate: string;
  status: string;
  homeTeamId: string;
  homeTeam: string;
  homeCrest: string;
  awayTeamId: string;
  awayTeam: string;
  awayCrest: string;
  homeScore: string;
  awayScore: string;
  stage: string;
  matchGroup: string;
  matchday: string;
}): Promise<boolean> {
  const { error } = await supabase.from('matches').upsert({
    id: p.matchId,
    competition: p.competition,
    utc_date: p.utcDate,
    status: p.status,
    home_team_id: parseInt(p.homeTeamId, 10),
    home_team: p.homeTeam,
    home_crest: p.homeCrest,
    away_team_id: parseInt(p.awayTeamId, 10),
    away_team: p.awayTeam,
    away_crest: p.awayCrest,
    home_score: p.homeScore ? parseInt(p.homeScore, 10) : null,
    away_score: p.awayScore ? parseInt(p.awayScore, 10) : null,
    stage: p.stage || null,
    match_group: p.matchGroup || null,
    matchday: p.matchday ? parseInt(p.matchday, 10) : null,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    console.warn('[matchSync] param upsert failed:', error.message);
    return false;
  }
  return true;
}
