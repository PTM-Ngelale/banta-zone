import { useState } from 'react';
import {
  View, Text, ScrollView, TextInput, Pressable,
  Image, ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MotiView, AnimatePresence, useReducedMotion } from '@/components/moti-compat';
import { WordHeadline } from '@/components/ui/WordHeadline';
import { colors, spacing, shadow, STAGGER_DELAY, DURATION_ENTER } from '@/constants/tokens';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/auth';

// ─── Team data ────────────────────────────────────────────────────────────────

const TEAMS = [
  { id: 'arsenal',   name: 'Arsenal',      flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', img: { uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA8av6H_Jl3Bm8iic3lqDEEJlvVORPNLhTy-FYyjaww7TxH_Y1grqRHUApb_bT4SK9sVOc6rUce51F9OWi5ZYNZ44I1L-zDDxWy3TG2qdfqRZ7h497_4gewNzE2uHyYv9JTFatiaDPdF4zoaPhiiwkXMxymBZxybLhfBFsr_CdiPGghfRtAc-w-PLcpqvUjXQAmVZDXpPmrIIuUmFO-Ljp1r69CRD1L7em0O_Lc9QjqeghI4A7FgFhAZTfQJpW9m_T1YTfXIEBToCDE' } },
  { id: 'realmad',   name: 'Real Madrid',   flag: '🇪🇸',    img: { uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAWeb2YnEBrVUPDbZ7EAye1OKq-Yaf5zvsBkr2pUQqiMHdpVYGeT4FzZstusAwUXLVSZp0Yx_DjCC6WR6Y3sFzSLdcJQuCXYbkqGI7W-KzOnWurWNHjA2XghHGLhENAZ_E9iEGckzSAlR1-0eLYpAYrNsto9MRrbNQF4Dm_Eep_iPFPkdZ7mm20jXLWoDJlTF-S0-r9iT9O3gmpcgJaKwJ1Uqj-QnPlvPs736iGj-yCfu-XCSlOWtIgTH9bnWqrjs2hZ6CBNitfJtVJ' } },
  { id: 'manutd',    name: 'Man United',    flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', img: { uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDwHEO-vSNFnw7On5IX5huGRuv4FuAObWd8LeLdiMje0pWyTvXMCR4HS0n10t8QHQSvTawrNrSKAZ7uNR2pYaMrBIQpk4UMu_c7z22OgS6Xz2wNgmvkZ43ETPPC9Nmn0W2Bc_q1u-sH8Lj5Nn9TtbBtQ3_zpYf0lxpkct_B28vURK6IYeHgzimK4vskLYbja8BDL4LaVBixgxngJSeB2thXcNl2p9enUzNek_Wy00mBrwFcRm1tu8DCO5gX2ByXwA9uMlzIEzlF5dhR' } },
  { id: 'barca',     name: 'Barcelona',     flag: '🇪🇸',    img: { uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCQAeqbOz1EXVbhCNi5TGEZuyyb7b2xlIcxn12p5ubFvm-Sx1c_B0lkkyEsWIIzjIthIRn_SKDykdF-qBofhUCVOZsB0mIgOi8UcAudkV3rznoNvtjhMk-4dzuYc2lLVCEcRa9C8dE7gtyZJqT3i8GHxzEdXHwyfdgMBu4Cy9bvG1pqajjMt-4f1kOp9nja0lYhCcYkoAZBeDXdAJDSwS_uq7d0JhJXnep7hLgeEDOpd8jO8jrecKrgNmujyOOpe4HTu99lu12APPTd' } },
  { id: 'nigeria',   name: 'Nigeria',       flag: '🇳🇬',    img: { uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBHwWRH_wvnG9peR4NgIBTXvgWOsbU9Fl4dgTxH-b2p6gEsjr3HL2OLrMzp8VoJi5km5wn7BDQU7WIa0IZVR7fQkyXTepxHQM1iO5crMwA89XmT3-TiC-_LY00Xvn2OaNoJUW_yee14xG7z2gqTpHqHIKVlXdVrnMo-1MKhzdbHs2U4KlGpC19Rck73OoCS04dmdRzJ2fRtvyavd_SOndO59UBTotTZPQTyDhOtY2OQJlvH7Ib_Iro3vzI7v3fTpCcP6hlY0tO0dyaF' } },
  { id: 'lfc',       name: 'Liverpool',     flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', img: { uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBfWN8nmAKS4eNqqeYbHEFXuiZC6L1-BemcFLkkYaVs63lDsRbxiF5MllinuWLNqSzeTNPUMrtaQaHTP95z0WUkjkejP9k6smG7jXevse7MfOkWVjjA3GTeDSttT2uUlAw28TtHXWgYCiBKjYyFas1tqNPJi5i-ZY28pDBUaClVJfzyLxDz7Uzb7U3leQCrwHyjUrbfP5ql6wWcrkZXXFrsbCpf6AjBmUumeqBRez-R1BSMSMn2MFTJiP_BMr19U1LvdTWWLPjd' } },
  { id: 'ghana',     name: 'Ghana',         flag: '🇬🇭',    img: { uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBAWf5UPrTUiBYFGly8LhVOcItMy8wbZHtpBTdsQf_M9Vk7UKSeDBOKfSMbcbMtXXzz2H9UbuWITOxwzTcpIk8OZ95rlt7x5hx3nTTVy5A3xMDHVkb8HPuOyKLh8UatOTxJbW5vaDd62XZ2QhNqP6pSHgj0DaOQXsLd-7T8O5_YYyub_cQYddSHagim3SYMyUG636BsersfR1Rgi1uOWZp15Zj5IlbdNdXyEbQz0qZfQM2PAmrRA17gGoxEC9nP_mgme6DXL--l8Hj' } },
  { id: 'chelsea',   name: 'Chelsea',       flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', img: { uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuABWZuD7Hqcy3_DlX3LQdlywazs2i6eVBoB8_p0iOFjK1N2vVIWSC-OfmQ_Co1JStHdsXemBPUnsMK8LQLLtwpV5HevQdPkhhCKhLat3YipNDEt7KvQXEGdA1IRpBPTVPs091ryuC6ePrI5dtsg7tM0dAsNDyxtjO204-lEzJoKIZgacSha5IYbHE7u9Yb_jGwQ0qPeAzDUkPkl4MTZB2YH0X5YkfTeQev' } },
  { id: 'mancity',   name: 'Man City',      flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', img: { uri: 'https://upload.wikimedia.org/wikipedia/en/e/ef/Manchester_City_FC_badge.svg' } },
  { id: 'senegal',   name: 'Senegal',       flag: '🇸🇳',    img: { uri: 'https://upload.wikimedia.org/wikipedia/commons/f/fd/Logo_of_the_Senegal_national_football_team.png' } },
  { id: 'cotedivoire', name: "Côte d'Ivoire", flag: '🇨🇮', img: { uri: 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f9/2023_Cote_d%27Ivoire_football_team_crest.svg/1200px-2023_Cote_d%27Ivoire_football_team_crest.svg.png' } },
  { id: 'cameroon',  name: 'Cameroon',      flag: '🇨🇲',    img: { uri: 'https://upload.wikimedia.org/wikipedia/en/thumb/2/27/Logo_FECAFOOT.png/150px-Logo_FECAFOOT.png' } },
] as const;

type TeamId = typeof TEAMS[number]['id'];
type Step = 'welcome' | 'team';

// ─── TeamCard ─────────────────────────────────────────────────────────────────

function TeamCard({
  team, selected, onPress, index,
}: {
  team: typeof TEAMS[number];
  selected: boolean;
  onPress: () => void;
  index: number;
}) {
  const reduced = useReducedMotion();
  return (
    <MotiView
      from={reduced ? { opacity: 0 } : { opacity: 0, translateY: 20 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: 'timing', duration: DURATION_ENTER, delay: index * STAGGER_DELAY }}
      style={{ flex: 1 }}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="radio"
        accessibilityLabel={`${team.name}${selected ? ', selected' : ''}`}
        accessibilityState={{ checked: selected }}
        className={`items-center justify-center p-md rounded-xl border-2 ${
          selected
            ? 'border-primary-container bg-primary/10'
            : 'border-outline-variant bg-surface-container-high'
        }`}
        style={selected ? shadow.neonPrimary : undefined}
      >
        <View className="w-16 h-16 mb-sm items-center justify-center overflow-hidden rounded-full bg-surface-variant">
          <Image
            source={team.img}
            accessibilityLabel={`${team.name} crest`}
            className="w-full h-full"
            resizeMode="cover"
          />
        </View>
        <Text
          className="font-label-lg text-label-lg text-on-surface uppercase tracking-wider text-center"
          numberOfLines={2}
        >
          {team.name}
        </Text>
        <Text className="text-xl mt-xs">{team.flag}</Text>

        <AnimatePresence>
          {selected && (
            <MotiView
              from={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              style={{ position: 'absolute', top: 8, right: 8 }}
            >
              <Text className="text-primary-container text-[20px]">✓</Text>
            </MotiView>
          )}
        </AnimatePresence>
      </Pressable>
    </MotiView>
  );
}

// ─── Welcome step ─────────────────────────────────────────────────────────────

function WelcomeStep({ onNext }: { onNext: () => void }) {
  const reduced = useReducedMotion();

  return (
    <View className="flex-1 px-container-margin justify-between py-xl">
      {/* Top section */}
      <View className="flex-1 items-center justify-center gap-lg">
        {/* Football icon */}
        <MotiView
          from={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 18 }}
        >
          <View
            className="w-28 h-28 rounded-full items-center justify-center"
            style={{ backgroundColor: `${colors.primary}22`, ...shadow.neonPrimaryLg }}
          >
            <Text style={{ fontSize: 56 }}>⚽</Text>
          </View>
        </MotiView>

        {/* Wordmark */}
        <MotiView
          from={reduced ? { opacity: 0 } : { opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: DURATION_ENTER, delay: 150 }}
          className="items-center"
        >
          <Text
            className="font-display text-[52px] text-primary italic uppercase tracking-tighter leading-none"
            accessibilityRole="header"
          >
            BANTA
          </Text>
          <Text
            className="font-display text-[52px] text-on-surface italic uppercase tracking-tighter leading-none"
          >
            ZONE
          </Text>
        </MotiView>

        {/* Copy */}
        <MotiView
          from={reduced ? { opacity: 0 } : { opacity: 0, translateY: 16 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: DURATION_ENTER, delay: 280 }}
          className="items-center gap-sm"
        >
          <Text className="font-headline-md text-headline-md text-on-surface-variant text-center uppercase tracking-wide">
            The Zone Is Live.
          </Text>
          <Text className="font-body-md text-body-md text-on-surface-variant text-center" style={{ maxWidth: 280 }}>
            Pick your tribe, back your team, and roast the opposition into submission.
          </Text>
        </MotiView>

        {/* Feature pills */}
        <MotiView
          from={reduced ? { opacity: 0 } : { opacity: 0, translateY: 12 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: DURATION_ENTER, delay: 400 }}
          style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap', justifyContent: 'center' }}
        >
          {[
            { icon: '💬', label: 'Banter Rooms' },
            { icon: '🃏', label: 'Share Cards' },
            { icon: '🏆', label: 'Leaderboard' },
          ].map((pill) => (
            <View
              key={pill.label}
              className="flex-row items-center gap-xs px-md py-xs rounded-full border border-outline-variant bg-surface-container"
            >
              <Text style={{ fontSize: 14 }}>{pill.icon}</Text>
              <Text className="font-label-lg text-label-lg text-on-surface-variant">{pill.label}</Text>
            </View>
          ))}
        </MotiView>
      </View>

      {/* CTA */}
      <MotiView
        from={reduced ? { opacity: 0 } : { opacity: 0, translateY: 24 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: DURATION_ENTER, delay: 520 }}
      >
        <Pressable
          onPress={onNext}
          accessibilityRole="button"
          accessibilityLabel="Get started"
          className="w-full bg-primary rounded-xl py-md items-center justify-center"
          style={shadow.cta}
        >
          <Text className="font-headline-md text-on-primary uppercase tracking-wider">
            Let's Go  →
          </Text>
        </Pressable>
        <Text className="font-label-sm text-label-sm text-outline text-center mt-md">
          Takes 10 seconds. No cap.
        </Text>
      </MotiView>
    </View>
  );
}

// ─── Team selection step ───────────────────────────────────────────────────────

function TeamStep({
  onBack,
  user,
  refreshProfile,
}: {
  onBack: () => void;
  user: ReturnType<typeof useAuth>['user'];
  refreshProfile: () => Promise<void>;
}) {
  const reduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState<TeamId | null>(null);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = TEAMS.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase())
  );

  async function handleJoin() {
    if (!selectedId || !user) return;
    setSaving(true);

    // upsert handles both: row already created at signup, or needs creating now
    // (e.g. email-confirmed users whose insert was deferred)
    const username: string | null =
      (user as any).user_metadata?.username ?? null;

    await supabase.from('users').upsert({
      id: user.id,
      username,
      supported_team: selectedId,
      onboarding_complete: true,
      banter_score: 0,
    });

    await refreshProfile();
    // RouteGuard detects onboarding_complete = true and routes to /(tabs)/hub
    setSaving(false);
  }

  return (
    <View className="flex-1">
      {/* Header */}
      <MotiView
        from={reduced ? { opacity: 0 } : { opacity: 0, translateY: -16 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: DURATION_ENTER }}
        className="px-container-margin pt-xl pb-md"
      >
        <View className="flex-row items-center justify-between mb-md">
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            className="w-10 h-10 items-center justify-center rounded-full bg-surface-container"
          >
            <Text className="text-on-surface-variant text-[20px]">←</Text>
          </Pressable>

          {/* Progress bar */}
          <View className="flex-1 mx-md h-1 bg-surface-variant rounded-full overflow-hidden">
            <MotiView
              from={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ type: 'timing', duration: 600, delay: 200 }}
              className="h-full bg-primary-container rounded-full"
              style={{ width: '100%' }}
            />
          </View>

          <View className="w-10" />
        </View>

        <WordHeadline
          text="Pick Your Tribe"
          className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface uppercase italic"
        />
        <Text className="font-body-md text-body-md text-on-surface-variant mt-xs">
          One team. All the banter. Choose wisely.
        </Text>
      </MotiView>

      {/* Search */}
      <MotiView
        from={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ type: 'timing', duration: DURATION_ENTER, delay: 150 }}
        className="px-container-margin mb-md"
      >
        <View className="relative">
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search clubs or countries..."
            placeholderTextColor={colors.onSurfaceVariant}
            accessibilityLabel="Search teams"
            className="bg-surface-container-low border border-outline-variant rounded-xl py-md pr-md font-label-lg text-label-lg text-on-surface"
            style={{ paddingLeft: 44 }}
          />
          <Text
            className="absolute text-on-surface-variant text-[20px]"
            style={{ left: 12, top: 14 }}
          >
            🔍
          </Text>
          {search.length > 0 && (
            <Pressable
              onPress={() => setSearch('')}
              accessibilityLabel="Clear search"
              className="absolute right-3"
              style={{ top: 16 }}
            >
              <Text className="text-outline text-[16px]">✕</Text>
            </Pressable>
          )}
        </View>
      </MotiView>

      {/* Grid */}
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: spacing.containerMargin,
          paddingBottom: spacing.xl + 90,
          gap: spacing.gutter,
        }}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 ? (
          <View className="items-center py-xl">
            <Text className="text-[40px] mb-sm">🤔</Text>
            <Text className="font-label-lg text-label-lg text-on-surface-variant">
              No teams found for "{search}"
            </Text>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.gutter }}>
            {filtered.map((team, i) => (
              <View key={team.id} style={{ width: '47.5%' }}>
                <TeamCard
                  team={team}
                  selected={selectedId === team.id}
                  onPress={() => setSelectedId((prev) => (prev === team.id ? null : team.id))}
                  index={i}
                />
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* CTA */}
      <View
        className="px-container-margin border-t border-outline-variant"
        style={{
          backgroundColor: colors.background,
          paddingTop: spacing.md,
          paddingBottom: spacing.md,
        }}
      >
        <Pressable
          onPress={handleJoin}
          disabled={!selectedId || saving}
          accessibilityRole="button"
          accessibilityLabel={selectedId ? 'Enter the Zone' : 'Select a team first'}
          accessibilityState={{ disabled: !selectedId }}
          className={`w-full py-md rounded-xl items-center justify-center ${
            selectedId ? 'bg-primary-container' : 'bg-surface-variant opacity-50'
          }`}
          style={selectedId ? shadow.cta : undefined}
        >
          {saving ? (
            <ActivityIndicator color={colors.onPrimaryContainer} />
          ) : (
            <Text
              className={`font-headline-md text-headline-md uppercase tracking-wider ${
                selectedId ? 'text-on-primary-container' : 'text-on-surface-variant'
              }`}
            >
              {selectedId ? 'Enter The Zone' : 'Pick a Team First'}
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

// ─── Root ──────────────────────────────────────────────────────────────────────

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { user, refreshProfile } = useAuth();
  const [step, setStep] = useState<Step>('welcome');

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      {step === 'welcome' ? (
        <WelcomeStep onNext={() => setStep('team')} />
      ) : (
        <TeamStep
          onBack={() => setStep('welcome')}
          user={user}
          refreshProfile={refreshProfile}
        />
      )}
    </View>
  );
}
