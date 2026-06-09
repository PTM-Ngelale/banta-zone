import { View, Text, ScrollView, Pressable, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MotiView, useReducedMotion } from '@/components/moti-compat';
import { TopBar } from '@/components/ui/TopBar';
import { BottomNav } from '@/components/ui/BottomNav';
import { colors, spacing, shadow, STAGGER_DELAY, DURATION_ENTER } from '@/constants/tokens';
import { useMatches, clearMatchCache, FILTER_TO_CODE } from '@/hooks/useMatches';
import { ApiMatch, MatchStatus } from '@/lib/football';
import { useState } from 'react';

// ─── Constants ────────────────────────────────────────────────────────────────

const FILTERS = Object.keys(FILTER_TO_CODE) as string[];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatMatchTime(utcDate: string): string {
  const match = new Date(utcDate);
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const matchStart = new Date(match.getFullYear(), match.getMonth(), match.getDate());
  const diffDays = Math.round(
    (matchStart.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24)
  );

  const hh = match.getUTCHours().toString().padStart(2, '0');
  const mm = match.getUTCMinutes().toString().padStart(2, '0');
  const time = `${hh}:${mm}`;

  if (diffDays === 0) return `Today • ${time}`;
  if (diffDays === 1) return `Tomorrow • ${time}`;
  if (diffDays === -1) return `Yesterday • ${time}`;

  const day = match.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  return `${day} • ${time}`;
}

function formatStageLabel(match: ApiMatch): string | null {
  const { stage, group, matchday } = match;
  if (group) return `Group ${group.replace('GROUP_', '')}`;
  if (stage === 'REGULAR_SEASON' && matchday) return `GW ${matchday}`;
  if (stage === 'ROUND_OF_16') return 'Round of 16';
  if (stage === 'QUARTER_FINALS') return 'Quarter Final';
  if (stage === 'SEMI_FINALS') return 'Semi Final';
  if (stage === 'FINAL') return 'Final';
  return null;
}

function isLive(status: MatchStatus) {
  return status === 'IN_PLAY' || status === 'PAUSED';
}

function isSoon(utcDate: string): boolean {
  const diff = new Date(utcDate).getTime() - Date.now();
  return diff > 0 && diff < 3 * 24 * 60 * 60 * 1000; // within 3 days
}

// ─── Fixture Card ─────────────────────────────────────────────────────────────

function FixtureCard({ match, index }: { match: ApiMatch; index: number }) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const live = isLive(match.status);
  const finished = match.status === 'FINISHED';
  const soon = isSoon(match.utcDate);
  const stageLabel = formatStageLabel(match);

  const homeScore = match.score.fullTime.home;
  const awayScore = match.score.fullTime.away;

  return (
    <MotiView
      from={reduced ? { opacity: 0 } : { opacity: 0, translateY: 24 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: 'timing', duration: DURATION_ENTER, delay: index * STAGGER_DELAY }}
      className="bg-surface-container border border-outline-variant rounded-xl p-md"
    >
      {/* Top row: time + live pill */}
      <View className="flex-row items-center justify-between mb-md">
        <View className="flex-row items-center gap-sm">
          {live && <View className="w-2 h-2 rounded-full bg-primary" />}
          <Text className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">
            {live ? 'Live Now' : formatMatchTime(match.utcDate)}
          </Text>
        </View>
        {stageLabel && (
          <View className="px-sm py-xs bg-surface-container-highest rounded">
            <Text className="text-[10px] font-bold text-on-surface uppercase tracking-wider">
              {stageLabel}
            </Text>
          </View>
        )}
      </View>

      {/* Teams row */}
      <View className="flex-row items-center justify-between gap-md mb-lg">
        {/* Home */}
        <View className="flex-1 items-center">
          <View className="w-16 h-16 mb-sm bg-surface-container-high rounded-full border border-outline-variant items-center justify-center overflow-hidden">
            {match.homeTeam.crest ? (
              <Image
                source={{ uri: match.homeTeam.crest }}
                accessibilityLabel={`${match.homeTeam.shortName} crest`}
                style={{ width: 44, height: 44 }}
                resizeMode="contain"
              />
            ) : (
              <Text className="text-outline-variant text-[28px]">⚽</Text>
            )}
          </View>
          <Text
            className="font-headline-md text-[13px] text-on-surface text-center uppercase tracking-tighter"
            numberOfLines={2}
          >
            {match.homeTeam.shortName || match.homeTeam.name}
          </Text>
        </View>

        {/* Score / VS */}
        <View className="items-center">
          {finished && homeScore !== null && awayScore !== null ? (
            <Text className="font-display text-[28px] text-on-surface tracking-widest">
              {homeScore} – {awayScore}
            </Text>
          ) : live && homeScore !== null && awayScore !== null ? (
            <View className="items-center">
              <Text className="font-display text-[28px] text-primary tracking-widest">
                {homeScore} – {awayScore}
              </Text>
              <Text className="font-label-sm text-label-sm text-primary uppercase tracking-widest">
                Live
              </Text>
            </View>
          ) : (
            <Text className="font-display text-headline-lg text-primary tracking-widest">VS</Text>
          )}
        </View>

        {/* Away */}
        <View className="flex-1 items-center">
          <View className="w-16 h-16 mb-sm bg-surface-container-high rounded-full border border-outline-variant items-center justify-center overflow-hidden">
            {match.awayTeam.crest ? (
              <Image
                source={{ uri: match.awayTeam.crest }}
                accessibilityLabel={`${match.awayTeam.shortName} crest`}
                style={{ width: 44, height: 44 }}
                resizeMode="contain"
              />
            ) : (
              <Text className="text-outline-variant text-[28px]">⚽</Text>
            )}
          </View>
          <Text
            className="font-headline-md text-[13px] text-on-surface text-center uppercase tracking-tighter"
            numberOfLines={2}
          >
            {match.awayTeam.shortName || match.awayTeam.name}
          </Text>
        </View>
      </View>

      {/* CTA */}
      {live ? (
        <Pressable
          onPress={() => router.push({ pathname: '/banter/[matchId]', params: {
              matchId:    String(match.id),
              competition: match.competition.code,
              utcDate:    match.utcDate,
              status:     match.status,
              homeTeam:   match.homeTeam.shortName || match.homeTeam.name,
              homeTla:    match.homeTeam.tla,
              homeCrest:  match.homeTeam.crest ?? '',
              homeTeamId: String(match.homeTeam.id),
              awayTeam:   match.awayTeam.shortName || match.awayTeam.name,
              awayTla:    match.awayTeam.tla,
              awayCrest:  match.awayTeam.crest ?? '',
              awayTeamId: String(match.awayTeam.id),
              homeScore:  match.score.fullTime.home !== null ? String(match.score.fullTime.home) : '',
              awayScore:  match.score.fullTime.away !== null ? String(match.score.fullTime.away) : '',
              stage:      match.stage ?? '',
              matchGroup: match.group ?? '',
              matchday:   match.matchday !== null ? String(match.matchday) : '',
            } })}
          accessibilityRole="button"
          accessibilityLabel={`Join live banter for ${match.homeTeam.shortName} vs ${match.awayTeam.shortName}`}
          className="w-full bg-primary py-md rounded-lg flex-row items-center justify-center gap-sm"
          style={shadow.cta}
        >
          <View className="w-2 h-2 rounded-full bg-on-primary" />
          <Text className="font-headline-md text-on-primary">LIVE BANTER</Text>
        </Pressable>
      ) : finished || soon ? (
        <Pressable
          onPress={() => router.push({ pathname: '/banter/[matchId]', params: {
              matchId:    String(match.id),
              competition: match.competition.code,
              utcDate:    match.utcDate,
              status:     match.status,
              homeTeam:   match.homeTeam.shortName || match.homeTeam.name,
              homeTla:    match.homeTeam.tla,
              homeCrest:  match.homeTeam.crest ?? '',
              homeTeamId: String(match.homeTeam.id),
              awayTeam:   match.awayTeam.shortName || match.awayTeam.name,
              awayTla:    match.awayTeam.tla,
              awayCrest:  match.awayTeam.crest ?? '',
              awayTeamId: String(match.awayTeam.id),
              homeScore:  match.score.fullTime.home !== null ? String(match.score.fullTime.home) : '',
              awayScore:  match.score.fullTime.away !== null ? String(match.score.fullTime.away) : '',
              stage:      match.stage ?? '',
              matchGroup: match.group ?? '',
              matchday:   match.matchday !== null ? String(match.matchday) : '',
            } })}
          accessibilityRole="button"
          accessibilityLabel={`Join banter for ${match.homeTeam.shortName} vs ${match.awayTeam.shortName}`}
          className="w-full bg-primary py-md rounded-lg flex-row items-center justify-center gap-sm"
          style={shadow.cta}
        >
          <Text className="text-on-primary text-[18px]">💬</Text>
          <Text className="font-headline-md text-on-primary">
            {finished ? 'VIEW BANTER' : 'JOIN BANTER'}
          </Text>
        </Pressable>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Get notified for ${match.homeTeam.shortName} vs ${match.awayTeam.shortName}`}
          className="w-full border-2 border-primary py-md rounded-lg flex-row items-center justify-center gap-sm"
        >
          <Text className="text-primary text-[18px]">🔔</Text>
          <Text className="font-headline-md text-primary">NOTIFY ME</Text>
        </Pressable>
      )}
    </MotiView>
  );
}

// ─── Empty / Error / Unavailable states ──────────────────────────────────────

function EmptyState({ filter }: { filter: string }) {
  return (
    <View className="items-center py-xl px-container-margin">
      <Text className="text-[48px] mb-md">📅</Text>
      <Text className="font-headline-md text-on-surface text-center uppercase mb-sm">
        No Fixtures Right Now
      </Text>
      <Text className="font-body-md text-body-md text-on-surface-variant text-center">
        No {filter} matches in the next 30 days. Check back soon.
      </Text>
    </View>
  );
}

function UnavailableState({ filter }: { filter: string }) {
  return (
    <View className="items-center py-xl px-container-margin">
      <Text className="text-[48px] mb-md">🌍</Text>
      <Text className="font-headline-md text-on-surface text-center uppercase mb-sm">
        {filter} Coming Soon
      </Text>
      <Text className="font-body-md text-body-md text-on-surface-variant text-center">
        {filter} data will be available once we upgrade the fixtures plan. Stay tuned.
      </Text>
    </View>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {

  return (
    <View className="items-center py-xl px-container-margin">
      <Text className="text-[48px] mb-md">⚠️</Text>
      <Text className="font-headline-md text-on-surface text-center uppercase mb-sm">
        Couldn't Load Fixtures
      </Text>
      <Text className="font-body-md text-body-md text-on-surface-variant text-center mb-lg">
        {message}
      </Text>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        accessibilityLabel="Try again"
        className="bg-primary rounded-xl px-xl py-sm"
      >
        <Text className="font-headline-md text-on-primary uppercase">Try Again</Text>
      </Pressable>
    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function MatchHub() {
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState<string>('WORLD CUP');
  const [retryKey, setRetryKey] = useState(0);

  const TOP_OFFSET = 64 + insets.top;
  const BOTTOM_OFFSET = 64 + insets.bottom;

  const { matches, loading, error, unavailable } = useMatches(activeFilter, retryKey);

  const liveMatch = matches.find((m) => isLive(m.status));

  return (
    <View className="flex-1 bg-background">
      <TopBar
        showLogo
        right={
          <View className="flex-row gap-sm">
            <Pressable accessibilityRole="button" accessibilityLabel="Notifications" className="p-1">
              <Text className="text-primary text-[22px]">🔥</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Search" className="p-1">
              <Text className="text-on-surface-variant text-[22px]">🔍</Text>
            </Pressable>
          </View>
        }
      />

      <ScrollView
        contentContainerStyle={{
          paddingTop: TOP_OFFSET + spacing.md,
          paddingBottom: BOTTOM_OFFSET + spacing.md,
          paddingHorizontal: spacing.containerMargin,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Live alert — only shown when there's actually a live match */}
        {liveMatch && (
          <MotiView
            from={reduced ? { opacity: 0 } : { opacity: 0, translateY: 16 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: DURATION_ENTER }}
            className="border border-primary-container/30 rounded-xl px-md py-sm mb-lg flex-row items-center justify-between"
            style={{ backgroundColor: `${colors.primaryContainer}1a` }}
          >
            <View className="flex-row items-center gap-sm">
              <View className="w-2 h-2 rounded-full bg-primary" />
              <Text className="font-label-lg text-label-lg text-primary-container uppercase tracking-widest">
                Live Now
              </Text>
            </View>
            <Text className="font-label-sm text-label-sm text-primary-container">
              {liveMatch.homeTeam.tla} vs {liveMatch.awayTeam.tla}
            </Text>
          </MotiView>
        )}

        {/* Competition filter tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: spacing.sm, paddingBottom: spacing.xs, marginBottom: spacing.lg }}
        >
          {FILTERS.map((filter, i) => {
            const isActive = activeFilter === filter;
            return (
              <MotiView
                key={filter}
                from={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ type: 'timing', duration: DURATION_ENTER, delay: i * 60 }}
              >
                <Pressable
                  onPress={() => setActiveFilter(filter)}
                  accessibilityRole="tab"
                  accessibilityLabel={filter}
                  accessibilityState={{ selected: isActive }}
                  className={`px-lg py-sm rounded-full border-2 ${
                    isActive
                      ? 'bg-primary-container border-primary-container'
                      : 'bg-surface-container border-outline-variant'
                  }`}
                  style={isActive ? shadow.neonPrimary : undefined}
                >
                  <Text
                    className={`font-headline-md text-[14px] ${
                      isActive ? 'text-on-primary-container' : 'text-on-surface-variant'
                    }`}
                  >
                    {filter}
                  </Text>
                </Pressable>
              </MotiView>
            );
          })}
        </ScrollView>

        {/* Content */}
        {loading ? (
          <View className="py-xl items-center">
            <ActivityIndicator color={colors.primary} size="large" />
            <Text className="font-label-lg text-label-lg text-on-surface-variant mt-md">
              Loading fixtures...
            </Text>
          </View>
        ) : error ? (
          <ErrorState
            message={error}
            onRetry={() => {
              clearMatchCache(activeFilter);
              setRetryKey((k) => k + 1);
            }}
          />
        ) : unavailable ? (
          <UnavailableState filter={activeFilter} />
        ) : matches.length === 0 ? (
          <EmptyState filter={activeFilter} />
        ) : (
          <View className="gap-md">
            {matches.map((match, i) => (
              <FixtureCard key={match.id} match={match} index={i} />
            ))}
          </View>
        )}
      </ScrollView>

      <BottomNav />
    </View>
  );
}
