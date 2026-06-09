import { View, Text, ScrollView, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MotiView, useReducedMotion } from '@/components/moti-compat';
import { TopBar } from '@/components/ui/TopBar';
import { BottomNav } from '@/components/ui/BottomNav';
import { colors, spacing, shadow, STAGGER_DELAY, DURATION_ENTER } from '@/constants/tokens';

const ROOMS = [
  { id: 1, name: 'AFCON Finals Hype Room', members: 842, live: true,  tag: 'AFCON',   emoji: '🏆' },
  { id: 2, name: 'EPL Matchday Banter',    members: 1204, live: true, tag: 'EPL',     emoji: '⚽' },
  { id: 3, name: 'UCL Predictions',        members: 376, live: false,  tag: 'UCL',     emoji: '🌟' },
  { id: 4, name: 'Nigeria vs Ghana Rewind', members: 2100, live: false, tag: 'AFCON',  emoji: '🔥' },
  { id: 5, name: 'Transfer Rumour Mill',   members: 590, live: false,  tag: 'GENERAL', emoji: '🤫' },
];

export default function Rooms() {
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const TOP_OFFSET = 64 + insets.top;

  return (
    <View className="flex-1 bg-background">
      <TopBar
        showLogo
        right={
          <Pressable accessibilityRole="button" accessibilityLabel="Create a room" className="p-1">
            <Text className="text-primary-container text-[22px]">✚</Text>
          </Pressable>
        }
      />

      <ScrollView
        contentContainerStyle={{
          paddingTop: TOP_OFFSET + spacing.md,
          paddingBottom: 80 + insets.bottom + spacing.md,
          paddingHorizontal: spacing.containerMargin,
          gap: spacing.md,
        }}
        showsVerticalScrollIndicator={false}
        accessibilityLabel="Banter rooms list"
      >
        <MotiView
          from={reduced ? { opacity: 0 } : { opacity: 0, translateY: 12 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: DURATION_ENTER }}
          className="mb-xs"
        >
          <Text className="font-headline-md text-headline-md text-on-surface uppercase">Active Rooms</Text>
          <Text className="font-label-sm text-label-sm text-outline mt-xs">Join a tribe, start some banter</Text>
        </MotiView>

        {ROOMS.map((room, i) => (
          <MotiView
            key={room.id}
            from={reduced ? { opacity: 0 } : { opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: DURATION_ENTER, delay: i * STAGGER_DELAY }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${room.name}, ${room.members} members${room.live ? ', live now' : ''}`}
              className="bg-surface-container border border-outline-variant rounded-xl p-md flex-row items-center gap-md"
              style={room.live ? shadow.neonPrimary : undefined}
            >
              <View
                className="w-12 h-12 rounded-xl items-center justify-center"
                style={{ backgroundColor: `${colors.primaryContainer}22` }}
              >
                <Text className="text-[24px]">{room.emoji}</Text>
              </View>

              <View className="flex-1">
                <View className="flex-row items-center gap-sm mb-xs">
                  {room.live && (
                    <View className="flex-row items-center gap-xs px-xs py-[2px] bg-primary rounded-full">
                      <View className="w-[6px] h-[6px] rounded-full bg-on-primary" />
                      <Text className="font-label-sm text-[10px] text-on-primary uppercase font-bold tracking-widest">Live</Text>
                    </View>
                  )}
                  <View className="px-xs py-[2px] bg-surface-container-high rounded-full border border-outline-variant">
                    <Text className="font-label-sm text-[10px] text-outline uppercase tracking-widest">{room.tag}</Text>
                  </View>
                </View>
                <Text className="font-label-lg text-label-lg text-on-surface" numberOfLines={1}>{room.name}</Text>
                <Text className="font-label-sm text-label-sm text-outline mt-xs">
                  {room.members.toLocaleString()} bantering
                </Text>
              </View>

              <Text className="text-outline text-[20px]">›</Text>
            </Pressable>
          </MotiView>
        ))}
      </ScrollView>

      <BottomNav />
    </View>
  );
}
