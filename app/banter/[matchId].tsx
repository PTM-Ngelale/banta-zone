import { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TextInput, Pressable, Image,
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MotiView, useReducedMotion } from '@/components/moti-compat';
import { TopBar } from '@/components/ui/TopBar';
import { colors, spacing, shadow, STAGGER_DELAY, DURATION_ENTER } from '@/constants/tokens';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/auth';
import { syncMatchFromParams } from '@/lib/matchSync';
import { containsBannedWord } from '@/lib/wordFilter';

// ─── Types ────────────────────────────────────────────────────────────────────

type FanSide = 'home' | 'away';

type DbMessage = {
  id: string;
  match_id: string;
  user_id: string;
  username: string;
  fan_side: FanSide | 'neutral';
  content: string;
  flagged: boolean;
  created_at: string;
  pending?: boolean;
};

// ─── Team alias map (onboarding IDs → API name fragments) ────────────────────

const TEAM_ALIASES: Record<string, string[]> = {
  arsenal:     ['arsenal'],
  realmad:     ['real madrid'],
  manutd:      ['manchester united', 'man united', 'man utd'],
  barca:       ['barcelona'],
  nigeria:     ['nigeria'],
  lfc:         ['liverpool'],
  ghana:       ['ghana'],
  chelsea:     ['chelsea'],
  mancity:     ['manchester city', 'man city'],
  senegal:     ['senegal'],
  cotedivoire: ["côte d'ivoire", 'ivory coast', "cote d'ivoire"],
  cameroon:    ['cameroon'],
};

function deriveFanSide(
  supportedTeam: string | null | undefined,
  homeTeam: string,
  awayTeam: string,
): FanSide | null {
  if (!supportedTeam) return null;
  const aliases = TEAM_ALIASES[supportedTeam] ?? [supportedTeam.replace(/[-_]/g, ' ')];
  const home = homeTeam.toLowerCase();
  const away = awayTeam.toLowerCase();
  if (aliases.some((a) => home.includes(a))) return 'home';
  if (aliases.some((a) => away.includes(a))) return 'away';
  return null;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

const QUICK_REACTIONS = ['😂', '🔥', '👀', '🤫', '🏆', '🤡', '😤'];

// ─── Sub-components ───────────────────────────────────────────────────────────

function ScoreTicker({
  homeTeam, homeTla, awayTeam, awayTla,
  homeScore, awayScore, status, fanSide,
  topOffset,
}: {
  homeTeam: string; homeTla: string;
  awayTeam: string; awayTla: string;
  homeScore: number | null; awayScore: number | null;
  status: string; fanSide: FanSide | null;
  topOffset: number;
}) {
  const live = status === 'IN_PLAY' || status === 'PAUSED';
  const finished = status === 'FINISHED';
  const hasScore = homeScore !== null && awayScore !== null;

  return (
    <MotiView
      from={{ opacity: 0, translateY: -8 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: 'timing', duration: 500, delay: 200 }}
      className="absolute left-0 right-0 z-40 border-b border-outline-variant flex-row justify-between items-center px-md"
      style={{ top: topOffset, height: 72, backgroundColor: 'rgba(17,17,37,0.92)' }}
    >
      {/* Home */}
      <View className="flex-1 items-center">
        <Text className="font-headline-md text-headline-md text-on-surface">{homeTla}</Text>
        <Text className="font-label-sm text-label-sm text-outline" numberOfLines={1}>{homeTeam}</Text>
        {fanSide === 'home' && (
          <Text className="font-label-sm text-label-sm text-primary mt-xs">● Your Side</Text>
        )}
      </View>

      {/* Score / VS */}
      <View className="items-center px-lg bg-surface-container-highest rounded-xl py-xs border border-primary/20">
        {hasScore ? (
          <View className="flex-row items-center gap-md">
            <Text className="font-display text-[28px] text-primary">{homeScore}</Text>
            <Text className="font-display text-headline-md text-outline-variant">–</Text>
            <Text className="font-display text-[28px] text-on-surface">{awayScore}</Text>
          </View>
        ) : (
          <Text className="font-display text-[28px] text-primary tracking-widest">VS</Text>
        )}
        {live && (
          <View className="flex-row items-center gap-xs">
            <View className="w-2 h-2 rounded-full bg-primary" />
            <Text className="font-label-sm text-label-sm text-primary uppercase tracking-widest">Live</Text>
          </View>
        )}
        {finished && (
          <Text className="font-label-sm text-label-sm text-outline uppercase tracking-widest">FT</Text>
        )}
      </View>

      {/* Away */}
      <View className="flex-1 items-center">
        <Text className="font-headline-md text-headline-md text-on-surface">{awayTla}</Text>
        <Text className="font-label-sm text-label-sm text-outline" numberOfLines={1}>{awayTeam}</Text>
        {fanSide === 'away' && (
          <Text className="font-label-sm text-label-sm text-primary mt-xs">● Your Side</Text>
        )}
      </View>
    </MotiView>
  );
}

function SidePicker({
  homeTeam, awayTeam, homeCrest, awayCrest, onPick,
}: {
  homeTeam: string; awayTeam: string;
  homeCrest: string; awayCrest: string;
  onPick: (side: FanSide) => void;
}) {
  return (
    <View className="flex-1 items-center justify-center px-container-margin gap-xl">
      <View className="items-center gap-sm">
        <Text className="font-display text-[40px] text-primary italic uppercase tracking-tighter">
          Pick Your Side
        </Text>
        <Text className="font-body-md text-body-md text-on-surface-variant text-center">
          Your team isn't in this one.{'\n'}Pick a side to enter the banter.
        </Text>
      </View>

      <View className="flex-row gap-md w-full">
        <Pressable
          onPress={() => onPick('home')}
          accessibilityRole="button"
          accessibilityLabel={`Support ${homeTeam}`}
          className="flex-1 bg-secondary-container border-2 border-secondary-container rounded-xl py-xl items-center gap-sm"
          style={shadow.neonPrimary}
        >
          {homeCrest ? (
            <Image source={{ uri: homeCrest }} style={{ width: 48, height: 48 }} resizeMode="contain" />
          ) : (
            <Text className="text-[40px]">🏠</Text>
          )}
          <Text className="font-headline-md text-on-secondary-container uppercase text-center" numberOfLines={2}>
            {homeTeam}
          </Text>
          <Text className="font-label-sm text-label-sm text-on-surface-variant">Home</Text>
        </Pressable>

        <Pressable
          onPress={() => onPick('away')}
          accessibilityRole="button"
          accessibilityLabel={`Support ${awayTeam}`}
          className="flex-1 bg-surface-container border-2 border-outline-variant rounded-xl py-xl items-center gap-sm"
        >
          {awayCrest ? (
            <Image source={{ uri: awayCrest }} style={{ width: 48, height: 48 }} resizeMode="contain" />
          ) : (
            <Text className="text-[40px]">✈️</Text>
          )}
          <Text className="font-headline-md text-on-surface uppercase text-center" numberOfLines={2}>
            {awayTeam}
          </Text>
          <Text className="font-label-sm text-label-sm text-on-surface-variant">Away</Text>
        </Pressable>
      </View>
    </View>
  );
}

function MessageBubble({
  msg, isOwn, onFlag, onMakeCard, index,
}: {
  msg: DbMessage; isOwn: boolean;
  onFlag: (id: string) => void;
  onMakeCard: (msg: DbMessage) => void;
  index: number;
}) {
  const reduced = useReducedMotion();
  const isHome = msg.fan_side === 'home';

  if (msg.fan_side === 'neutral') {
    return (
      <MotiView
        from={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ type: 'timing', duration: DURATION_ENTER, delay: index * STAGGER_DELAY }}
        className="flex-row items-center justify-center gap-md border-y border-primary/30 py-sm"
        style={{ backgroundColor: `${colors.primaryContainer}33` }}
      >
        <Text className="font-headline-md text-[14px] text-primary uppercase tracking-widest italic">
          {msg.content}
        </Text>
      </MotiView>
    );
  }

  return (
    <MotiView
      from={reduced ? { opacity: 0 } : { opacity: 0, translateY: 12 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: 'timing', duration: DURATION_ENTER, delay: index * STAGGER_DELAY }}
      className={`max-w-[85%] ${isHome ? 'self-start' : 'self-end'}`}
    >
      {/* Username + time */}
      <View className={`flex-row items-center gap-xs mb-xs ${isHome ? '' : 'flex-row-reverse'}`}>
        <Text
          className={`font-label-lg text-label-lg font-bold ${
            isOwn ? 'text-primary-container' : isHome ? 'text-secondary' : 'text-on-secondary-container'
          }`}
        >
          {isOwn ? 'You' : msg.username}
        </Text>
        <Text className="font-label-sm text-label-sm text-outline">
          {msg.pending ? '…' : formatTime(msg.created_at)}
        </Text>
      </View>

      {/* Bubble */}
      <Pressable
        onLongPress={() => {
          Alert.alert(
            'Message Options',
            msg.content.length > 60 ? `"${msg.content.slice(0, 60)}…"` : `"${msg.content}"`,
            [
              { text: '🃏 Make Banter Card', onPress: () => onMakeCard(msg) },
              ...(!isOwn ? [{ text: '🚩 Report Message', style: 'destructive' as const, onPress: () => onFlag(msg.id) }] : []),
              { text: 'Cancel', style: 'cancel' as const },
            ],
          );
        }}
        accessibilityRole="text"
        accessibilityLabel={`${msg.username}: ${msg.content}. Long press for options.`}
        accessibilityHint="Long press for message options"
      >
        <View
          className={`p-md rounded-xl ${isHome ? 'rounded-tl-none' : 'rounded-tr-none'} border`}
          style={{
            backgroundColor: isHome ? colors.secondaryContainer : colors.secondary,
            borderColor: isHome ? colors.secondaryContainer : colors.outlineVariant,
            opacity: msg.pending ? 0.6 : 1,
          }}
        >
          <Text className="font-body-md text-body-md text-on-surface">{msg.content}</Text>
        </View>
      </Pressable>
    </MotiView>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function BanterRoom() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, profile } = useAuth();
  const params = useLocalSearchParams<{
    matchId: string; competition: string; utcDate: string; status: string;
    homeTeam: string; homeTla: string; homeCrest: string; homeTeamId: string;
    awayTeam: string; awayTla: string; awayCrest: string; awayTeamId: string;
    homeScore: string; awayScore: string; stage: string; matchGroup: string; matchday: string;
  }>();

  const TOP_OFFSET = 64 + insets.top;
  const TICKER_HEIGHT = 72;
  const CHAT_TOP = TOP_OFFSET + TICKER_HEIGHT;

  const homeScore = params.homeScore ? parseInt(params.homeScore, 10) : null;
  const awayScore = params.awayScore ? parseInt(params.awayScore, 10) : null;

  const [messages, setMessages] = useState<DbMessage[]>([]);
  const [input, setInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [syncFailed, setSyncFailed] = useState(false);
  const [fanSide, setFanSide] = useState<FanSide | null>(null);
  const scrollRef = useRef<ScrollView>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // Derive fan side from profile on mount
  useEffect(() => {
    const side = deriveFanSide(profile?.supported_team, params.homeTeam, params.awayTeam);
    if (side) setFanSide(side);
  }, [profile?.supported_team]);

  // Sync match to Supabase + load messages + subscribe
  useEffect(() => {
    let active = true;

    async function init() {
      // 1. Sync match row (needed for FK)
      const synced = await syncMatchFromParams({
        matchId: params.matchId,
        competition: params.competition,
        utcDate: params.utcDate,
        status: params.status,
        homeTeamId: params.homeTeamId,
        homeTeam: params.homeTeam,
        homeCrest: params.homeCrest,
        awayTeamId: params.awayTeamId,
        awayTeam: params.awayTeam,
        awayCrest: params.awayCrest,
        homeScore: params.homeScore,
        awayScore: params.awayScore,
        stage: params.stage,
        matchGroup: params.matchGroup,
        matchday: params.matchday,
      });
      if (!active) return;
      if (!synced) setSyncFailed(true);

      // 2. Load existing messages
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('match_id', params.matchId)
        .order('created_at', { ascending: true })
        .limit(100);
      if (!active) return;
      setMessages((data as DbMessage[]) ?? []);
      setLoading(false);

      // 3. Subscribe to new messages via Realtime
      const channel = supabase
        .channel(`banter:${params.matchId}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'messages',
            filter: `match_id=eq.${params.matchId}`,
          },
          (payload) => {
            const incoming = payload.new as DbMessage;
            setMessages((prev) => {
              // Replace optimistic if it's ours
              if (incoming.user_id === user?.id) {
                const idx = prev.findIndex((m) => m.pending && m.content === incoming.content);
                if (idx !== -1) {
                  const next = [...prev];
                  next[idx] = incoming;
                  return next;
                }
              }
              if (prev.some((m) => m.id === incoming.id)) return prev;
              return [...prev, incoming];
            });
          },
        )
        .subscribe();

      channelRef.current = channel;
    }

    init();
    return () => {
      active = false;
      if (channelRef.current) supabase.removeChannel(channelRef.current);
    };
  }, [params.matchId]);

  // Scroll to bottom when messages arrive
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages.length]);

  async function handleSend() {
    const content = input.trim();
    if (!content || !user || !profile || !fanSide) return;

    if (containsBannedWord(content)) {
      setInputError('Keep it clean, bro 🫡');
      return;
    }
    if (content.length > 280) {
      setInputError('Max 280 characters.');
      return;
    }
    if (syncFailed) {
      setInputError('Chat unavailable — run the matches SQL snippet first.');
      return;
    }

    setInputError(null);
    setSending(true);

    // Optimistic message
    const optimistic: DbMessage = {
      id: `opt_${Date.now()}`,
      match_id: params.matchId,
      user_id: user.id,
      username: profile.username ?? 'Fan',
      fan_side: fanSide,
      content,
      flagged: false,
      created_at: new Date().toISOString(),
      pending: true,
    };
    setMessages((prev) => [...prev, optimistic]);
    setInput('');

    const { error } = await supabase.from('messages').insert({
      match_id: params.matchId,
      user_id: user.id,
      username: profile.username ?? 'Fan',
      fan_side: fanSide,
      content,
    });

    if (error) {
      // Roll back optimistic
      setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
      setInputError('Failed to send. Try again.');
    }
    setSending(false);
  }

  async function handleFlag(messageId: string) {
    await supabase.from('messages').update({ flagged: true }).eq('id', messageId);
  }

  function handleMakeCard(msg: DbMessage) {
    router.push({
      pathname: '/banter-card',
      params: {
        homeTeam:  params.homeTeam,
        homeTla:   params.homeTla,
        homeCrest: params.homeCrest,
        awayTeam:  params.awayTeam,
        awayTla:   params.awayTla,
        awayCrest: params.awayCrest,
        homeScore: params.homeScore,
        awayScore: params.awayScore,
        status:    params.status,
        quote:     msg.content,
        author:    msg.username,
      },
    });
  }

  function appendEmoji(emoji: string) {
    setInput((prev) => prev + emoji);
    setInputError(null);
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Top bar */}
      <TopBar
        showLogo={false}
        title={`${params.homeTla} vs ${params.awayTla}`}
        left={
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            className="p-1"
          >
            <Text className="text-primary text-[22px]">←</Text>
          </Pressable>
        }
        right={
          fanSide ? (
            <View
              className="px-sm py-xs rounded-full border border-primary/40"
              style={{ backgroundColor: `${colors.primary}22` }}
            >
              <Text className="font-label-sm text-label-sm text-primary-container uppercase tracking-wider">
                {fanSide === 'home' ? params.homeTeam : params.awayTeam}
              </Text>
            </View>
          ) : null
        }
      />

      {/* Score ticker */}
      <ScoreTicker
        homeTeam={params.homeTeam}
        homeTla={params.homeTla}
        awayTeam={params.awayTeam}
        awayTla={params.awayTla}
        homeScore={homeScore}
        awayScore={awayScore}
        status={params.status}
        fanSide={fanSide}
        topOffset={TOP_OFFSET}
      />

      {/* Side picker or chat */}
      {!fanSide ? (
        <View style={{ paddingTop: CHAT_TOP }} className="flex-1">
          <SidePicker
            homeTeam={params.homeTeam}
            awayTeam={params.awayTeam}
            homeCrest={params.homeCrest}
            awayCrest={params.awayCrest}
            onPick={setFanSide}
          />
        </View>
      ) : loading ? (
        <View style={{ paddingTop: CHAT_TOP }} className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.primary} size="large" />
          <Text className="font-label-lg text-label-lg text-on-surface-variant mt-md">
            Loading banter...
          </Text>
        </View>
      ) : (
        <>
          {/* Messages */}
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={{
              paddingTop: CHAT_TOP + spacing.md,
              paddingBottom: spacing.xl,
              paddingHorizontal: spacing.md,
              gap: spacing.lg,
            }}
            showsVerticalScrollIndicator={false}
            accessibilityLabel="Banter chat messages"
          >
            {messages.length === 0 ? (
              <MotiView
                from={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ type: 'timing', duration: DURATION_ENTER }}
                className="items-center py-xl"
              >
                <Text className="text-[48px] mb-sm">🔥</Text>
                <Text className="font-headline-md text-on-surface uppercase text-center mb-xs">
                  Banter Room is Open
                </Text>
                <Text className="font-body-md text-on-surface-variant text-center">
                  Be the first to drop a take.
                </Text>
              </MotiView>
            ) : (
              messages.map((msg, i) => (
                <MessageBubble
                  key={msg.id}
                  msg={msg}
                  isOwn={msg.user_id === user?.id}
                  onFlag={handleFlag}
                  onMakeCard={handleMakeCard}
                  index={i}
                />
              ))
            )}
          </ScrollView>

          {/* Footer */}
          <View
            className="border-t border-outline-variant"
            style={{
              backgroundColor: 'rgba(17,17,37,0.95)',
              paddingBottom: insets.bottom || spacing.md,
            }}
          >
            {/* Quick emoji bar */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                gap: spacing.sm,
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.sm,
                borderBottomWidth: 1,
                borderBottomColor: colors.surfaceVariant,
              }}
            >
              {QUICK_REACTIONS.map((emoji) => (
                <Pressable
                  key={emoji}
                  onPress={() => appendEmoji(emoji)}
                  accessibilityRole="button"
                  accessibilityLabel={`Add ${emoji}`}
                  className="bg-surface-container-high px-sm py-xs rounded-full items-center justify-center"
                >
                  <Text style={{ fontSize: 20 }}>{emoji}</Text>
                </Pressable>
              ))}
            </ScrollView>

            {/* Error notice */}
            {inputError && (
              <Text
                className="font-label-sm text-label-sm px-md pt-xs"
                style={{ color: colors.error }}
              >
                {inputError}
              </Text>
            )}

            {/* Input row */}
            <View className="flex-row items-center px-md pt-sm gap-md">
              <View className="flex-1 bg-surface-container border border-outline-variant rounded-xl flex-row items-center px-md py-sm">
                <TextInput
                  value={input}
                  onChangeText={(v) => { setInput(v); if (inputError) setInputError(null); }}
                  placeholder="Drop your banter..."
                  placeholderTextColor={colors.outline}
                  accessibilityLabel="Type your banter message"
                  onSubmitEditing={handleSend}
                  returnKeyType="send"
                  maxLength={280}
                  multiline
                  className="flex-1 text-on-surface font-body-md text-body-md"
                  style={{ maxHeight: 80 }}
                />
              </View>
              <Pressable
                onPress={handleSend}
                disabled={!input.trim() || sending}
                accessibilityRole="button"
                accessibilityLabel="Send message"
                className="w-12 h-12 bg-primary rounded-xl items-center justify-center"
                style={[shadow.cta, { opacity: !input.trim() || sending ? 0.5 : 1 }]}
              >
                {sending ? (
                  <ActivityIndicator color={colors.onPrimary} size="small" />
                ) : (
                  <Text className="text-on-primary text-[20px]">➤</Text>
                )}
              </Pressable>
            </View>
          </View>
        </>
      )}
    </KeyboardAvoidingView>
  );
}
