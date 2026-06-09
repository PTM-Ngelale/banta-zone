import { View, Text, ScrollView, Pressable, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MotiView, useReducedMotion } from '@/components/moti-compat';
import { useRouter } from 'expo-router';
import { TopBar } from '@/components/ui/TopBar';
import { BottomNav } from '@/components/ui/BottomNav';
import { useCounter } from '@/hooks/useCounter';
import { colors, spacing, shadow, STAGGER_DELAY, DURATION_ENTER } from '@/constants/tokens';
import { useAuth } from '@/context/auth';

const AVATAR_URI = 'https://lh3.googleusercontent.com/aida-public/AB6AXuCT0USGfBHkCo7GJAPbRRtJbbtCr0kPRP25ayS4QCRbioqwFnHRgkPMJCXUA3rhf3ZUX7q6X3Q9kbKpAP4C0XVUeftUnWM03qeSZNvA_cl0wwWaHuP9v022vf-KrptXXlr-yfwlDxykqKPtmhg3yQJWmpiJZMYf0-srUTNmzd287flmzIjBZ07EuOCjOMC6e4BT3_RseArYbMx-s_E1XTgdkL0CEGcunOYix3TOS6YlTDK0w129Jl-nbwmMW2xS0-nVS5S8-rdmAT3E';

const BADGES = [
  { id: 1, emoji: '🎖️', label: 'Elite Roaster',  color: colors.primary,    locked: false },
  { id: 2, emoji: '🏅', label: '100+ Wins',       color: colors.secondary,  locked: false },
  { id: 3, emoji: '⚽', label: 'Goal Guru',       color: '#00D1FF',         locked: false },
  { id: 4, emoji: '🔒', label: 'Locked',          color: colors.outline,    locked: true  },
];

const ACTIVITY = [
  { id: 1, label: 'EPL Matchday 12 Banter Room', pts: '+250 pts', color: colors.primary },
  { id: 2, label: 'Predictions Masterclass',     pts: '+120 pts', color: colors.secondary },
];

function StatCard({ label, value, sub, delay }: { label: string; value: string; sub: string; delay: number }) {
  const reduced = useReducedMotion();
  return (
    <MotiView
      from={reduced ? { opacity: 0 } : { opacity: 0, translateY: 16 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: 'timing', duration: DURATION_ENTER, delay }}
      className="flex-1 bg-surface-container border border-outline-variant rounded-xl p-md"
      style={{ minHeight: 120 }}
    >
      <Text className="font-label-lg text-label-lg text-on-surface-variant uppercase">{label}</Text>
      <Text className="font-display text-[40px] text-primary leading-none mt-auto">{value}</Text>
      <Text className="font-label-sm text-label-sm text-outline opacity-70 mt-xs">{sub}</Text>
    </MotiView>
  );
}

export default function Profile() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const { signOut } = useAuth();
  const TOP_OFFSET = 64 + insets.top;

  const banterScore = useCounter(12400, 1200);
  const streak = useCounter(12, 900);

  const scoreDisplay = banterScore >= 1000
    ? `${(banterScore / 1000).toFixed(1)}K`
    : String(banterScore);

  return (
    <View className="flex-1 bg-background">
      <TopBar
        showLogo
        right={
          <Pressable accessibilityRole="button" accessibilityLabel="Fire reactions" className="p-1">
            <Text className="text-primary text-[22px]">🔥</Text>
          </Pressable>
        }
      />

      <ScrollView
        contentContainerStyle={{
          paddingTop: TOP_OFFSET + spacing.md,
          paddingBottom: 80 + insets.bottom + spacing.md,
          paddingHorizontal: spacing.containerMargin,
          gap: spacing.lg,
        }}
        showsVerticalScrollIndicator={false}
        accessibilityLabel="Profile screen"
      >
        {/* Hero */}
        <MotiView
          from={reduced ? { opacity: 0 } : { opacity: 0, translateY: -12 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: DURATION_ENTER }}
          className="rounded-xl p-lg items-center border border-primary/20 overflow-hidden"
          style={{ backgroundColor: `${colors.primary}14` }}
          accessibilityRole="header"
        >
          {/* Top accent line */}
          <View className="absolute top-0 left-0 right-0 h-[3px] bg-primary-container" />

          <View
            className="w-24 h-24 rounded-full border-4 border-primary-container mb-sm overflow-hidden"
            style={shadow.neonPrimaryLg}
          >
            <Image
              source={{ uri: AVATAR_URI }}
              accessibilityLabel="Profile avatar"
              className="w-full h-full"
              resizeMode="cover"
            />
          </View>

          <Text className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface uppercase tracking-tight">
            KWA-ZULU KING
          </Text>

          <View className="flex-row items-center gap-xs bg-surface-container-high px-sm py-xs rounded-full border border-outline-variant mt-sm">
            <Text className="text-[14px]">⭐</Text>
            <Text className="font-label-lg text-label-lg text-secondary uppercase">CHELSEA FC SUPPORTER</Text>
          </View>
        </MotiView>

        {/* Stats bento */}
        <View className="gap-sm">
          <View className="flex-row gap-sm">
            <StatCard label="Banter Score" value={scoreDisplay} sub="Top 1% this week" delay={STAGGER_DELAY} />
            <StatCard label="Streak" value={String(streak)} sub="Roasts won in a row" delay={STAGGER_DELAY * 2} />
          </View>

          <MotiView
            from={reduced ? { opacity: 0 } : { opacity: 0, translateY: 16 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: DURATION_ENTER, delay: STAGGER_DELAY * 3 }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Global ranking, number 420 worldwide"
              className="bg-surface-container border border-outline-variant rounded-xl p-md flex-row items-center justify-between"
            >
              <View className="flex-row items-center gap-md">
                <View
                  className="w-12 h-12 rounded-xl items-center justify-center"
                  style={{ backgroundColor: `${colors.primaryContainer}33` }}
                >
                  <Text className="text-[28px]">🏆</Text>
                </View>
                <View>
                  <Text className="font-label-sm text-label-sm text-outline uppercase">Global Ranking</Text>
                  <Text className="font-headline-md text-[18px] text-on-surface">#420 WORLDWIDE</Text>
                </View>
              </View>
              <Text className="text-outline text-[22px]">›</Text>
            </Pressable>
          </MotiView>
        </View>

        {/* Badges */}
        <MotiView
          from={reduced ? { opacity: 0 } : { opacity: 0, translateY: 16 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: DURATION_ENTER, delay: STAGGER_DELAY * 4 }}
        >
          <View className="flex-row items-center justify-between mb-sm">
            <Text className="font-headline-md text-headline-md text-on-surface uppercase">Earned Badges</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="View all badges">
              <Text className="font-label-lg text-label-lg text-primary-container">VIEW ALL</Text>
            </Pressable>
          </View>

          <View className="bg-surface-container border border-outline-variant rounded-xl p-md flex-row justify-between">
            {BADGES.map((badge, i) => (
              <MotiView
                key={badge.id}
                from={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                animate={{ opacity: badge.locked ? 0.4 : 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20, delay: STAGGER_DELAY * 5 + i * 80 }}
                className="items-center gap-xs flex-1"
              >
                <View
                  className="w-14 h-14 rounded-full bg-surface-container-highest border border-outline-variant items-center justify-center"
                  accessibilityRole="image"
                  accessibilityLabel={badge.locked ? 'Locked badge' : badge.label}
                >
                  <Text className="text-[28px]">{badge.emoji}</Text>
                </View>
                <Text
                  className="font-label-sm text-label-sm text-center"
                  style={{ color: badge.locked ? colors.outline : colors.onSurface }}
                  numberOfLines={2}
                >
                  {badge.label}
                </Text>
              </MotiView>
            ))}
          </View>
        </MotiView>

        {/* Top Performance */}
        <MotiView
          from={reduced ? { opacity: 0 } : { opacity: 0, translateY: 16 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: DURATION_ENTER, delay: STAGGER_DELAY * 6 }}
        >
          <Text className="font-headline-md text-headline-md text-on-surface uppercase mb-sm">Top Performance</Text>

          <View className="bg-surface-container border border-outline-variant rounded-xl p-md gap-md">
            {ACTIVITY.map((item, i) => (
              <View
                key={item.id}
                className={`flex-row items-center justify-between ${i < ACTIVITY.length - 1 ? 'border-b border-outline-variant pb-md' : ''}`}
              >
                <View className="flex-row items-center gap-sm flex-1">
                  <View className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <Text className="font-body-md text-body-md text-on-surface flex-1" numberOfLines={1}>
                    {item.label}
                  </Text>
                </View>
                <Text className="font-label-lg text-label-lg font-bold" style={{ color: item.color }}>
                  {item.pts}
                </Text>
              </View>
            ))}
          </View>
        </MotiView>

        {/* Share Banter Card CTA */}
        <MotiView
          from={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 22, delay: STAGGER_DELAY * 7 }}
        >
          <Pressable
            onPress={() => router.push('/banter-card')}
            accessibilityRole="button"
            accessibilityLabel="Share your banter card"
            className="w-full bg-primary-container py-md rounded-xl flex-row items-center justify-center gap-sm"
            style={shadow.cta}
          >
            <Text className="text-on-primary text-[20px]">🃏</Text>
            <Text className="font-headline-md text-on-primary-container uppercase tracking-wide">SHARE MY BANTER CARD</Text>
          </Pressable>
        </MotiView>

        {/* DEV: Sign Out */}
        <Pressable
          onPress={signOut}
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          className="items-center py-md"
        >
          <Text className="font-label-lg text-label-lg" style={{ color: colors.error }}>
            Sign Out
          </Text>
        </Pressable>
      </ScrollView>

      <BottomNav />
    </View>
  );
}
