import { useState, useRef } from 'react';
import { View, Text, ScrollView, TextInput, Pressable, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MotiView, AnimatePresence, useReducedMotion } from '@/components/moti-compat';
import { TopBar } from '@/components/ui/TopBar';
import { BottomNav } from '@/components/ui/BottomNav';
import { colors, spacing, shadow, STAGGER_DELAY, DURATION_ENTER } from '@/constants/tokens';

const MESSAGES = [
  { id: 1, side: 'home' as const,   user: 'Olu_Striker', time: "76'", text: 'This goal was world class! Ghana defense is sleeping 😴⚽', reactions: [{ emoji: '🔥', count: 12, isHome: true }] },
  { id: 2, side: 'away' as const,   user: 'Kojo_Goal',   time: "77'", text: "Pure luck. We're coming back in the last 10 mins. Just watch! 🇬🇭🔥", reactions: [{ emoji: '🤡', count: 4, isHome: false }] },
  { id: 3, side: 'system' as const, text: 'VAR Reviewing Penalty...' },
  { id: 4, side: 'home' as const,   user: 'NaijaKing',   time: "78'", text: "VAR please! That's a clear foul. We need the 3-1 gap now." },
  { id: 5, side: 'away' as const,   user: 'AccraBoy',    time: "78'", text: 'Dreaming. Clear dive! Give him a yellow card already 🟨' },
];

const REACTIONS = [
  { emoji: '😂', label: 'Banter' },
  { emoji: '🔥', label: 'Cooked' },
  { emoji: '👀', label: 'Watch' },
  { emoji: '🤫', label: 'L' },
  { emoji: '🏆', label: 'King' },
];

export default function BanterRoom() {
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [input, setInput] = useState('');
  const [goalVisible, setGoalVisible] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const TOP_OFFSET = 64 + insets.top;

  function handleSend() {
    if (input.trim()) setInput('');
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <TopBar
        showLogo
        left={
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" className="p-1">
            <Text className="text-primary text-[22px]">←</Text>
          </Pressable>
        }
        right={
          <View className="flex-row items-center gap-md">
            <Pressable accessibilityRole="button" accessibilityLabel="Fire reactions">
              <Text className="text-primary text-[22px]">🔥</Text>
            </Pressable>
            <View className="w-8 h-8 rounded-full overflow-hidden border border-primary">
              <Image
                source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDjLuLVJDs2KwELPRrMgUbu5MonrOXBwJ2XIH47P-8ZoKS1dE4b9-RbDHA2AstldegCYYYdLtae12ROL2zw-AMEi6wlnQ0Gi58QDmnrMVqLqCYgpsEofDB23uDfuCEf0hutbqbCi_5fJKjRKoX8xIsfHIqEqkULFATF673Q_xtPsNEQpg7_2f7VgajdD1umnn3zQ627QpYZzzYmtPwEIAekFQC_xE3AP0intfssTRPrid3rloDt9YVbkHdYvNJeJNTIAawoY6iJmQQT' }}
                accessibilityLabel="Your profile avatar"
                className="w-full h-full"
                resizeMode="cover"
              />
            </View>
          </View>
        }
      />

      {/* Score Ticker */}
      <MotiView
        from={{ opacity: 0, translateY: -8 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 500, delay: 300 }}
        className="absolute left-0 right-0 z-40 border-b border-outline-variant flex-row justify-between items-center px-md py-sm"
        style={{ top: TOP_OFFSET, height: 72, backgroundColor: 'rgba(22,33,62,0.85)' }}
        accessibilityLabel="Live score: Nigeria Super Eagles 2, Ghana Black Stars 1, minute 78"
      >
        <View className="flex-1 items-center">
          <Text className="font-headline-md text-headline-md text-on-surface">NIG</Text>
          <Text className="font-label-sm text-label-sm text-outline">Super Eagles</Text>
        </View>
        <View className="items-center px-lg bg-surface-container-highest rounded-xl py-xs border border-primary/20">
          <View className="flex-row items-center gap-md">
            <Text className="font-display text-score-lg text-primary">2</Text>
            <Text className="font-display text-headline-md text-outline-variant">-</Text>
            <Text className="font-display text-score-lg text-on-surface">1</Text>
          </View>
          <View className="flex-row items-center gap-xs">
            <View className="w-2 h-2 rounded-full bg-primary" />
            <Text className="font-label-sm text-label-sm text-primary uppercase font-bold tracking-widest">LIVE 78'</Text>
          </View>
        </View>
        <View className="flex-1 items-center">
          <Text className="font-headline-md text-headline-md text-on-surface">GHA</Text>
          <Text className="font-label-sm text-label-sm text-outline">Black Stars</Text>
        </View>
      </MotiView>

      {/* Chat */}
      <ScrollView
        ref={scrollRef}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
        contentContainerStyle={{ paddingTop: TOP_OFFSET + 72 + spacing.md, paddingBottom: 160, paddingHorizontal: spacing.md, gap: spacing.lg }}
        showsVerticalScrollIndicator={false}
        accessibilityLabel="Live banter chat"
      >
        {/* Divider */}
        <MotiView
          from={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ type: 'timing', duration: DURATION_ENTER }}
          className="items-center my-md"
        >
          <View className="px-md py-xs rounded-full bg-surface-container-high">
            <Text className="font-label-sm text-label-sm text-outline uppercase tracking-tighter">Banter Heats Up 🔥</Text>
          </View>
        </MotiView>

        {MESSAGES.map((msg, i) => {
          if (msg.side === 'system') {
            return (
              <MotiView
                key={msg.id}
                from={{ opacity: 0 }} animate={{ opacity: 1 }}
                transition={{ type: 'timing', duration: DURATION_ENTER, delay: i * STAGGER_DELAY }}
                className="flex-row items-center justify-center gap-md border-y border-primary/30 py-sm"
                style={{ backgroundColor: `${colors.primaryContainer}33` }}
                accessibilityRole="alert"
              >
                <Text className="text-primary text-[16px]">📹</Text>
                <Text className="font-headline-md text-[14px] text-primary uppercase tracking-widest italic">{msg.text}</Text>
              </MotiView>
            );
          }

          const isHome = msg.side === 'home';
          return (
            <MotiView
              key={msg.id}
              from={reduced ? { opacity: 0 } : { opacity: 0, translateY: 16 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: 'timing', duration: DURATION_ENTER, delay: i * STAGGER_DELAY }}
              className={`max-w-[85%] ${isHome ? 'self-start' : 'self-end'}`}
            >
              <View className={`flex-row items-center gap-xs mb-xs ${isHome ? '' : 'flex-row-reverse'}`}>
                <Text className={`font-label-lg text-label-lg font-bold ${isHome ? 'text-secondary' : 'text-on-secondary-container'}`}>
                  {msg.user}
                </Text>
                <Text className="font-label-sm text-label-sm text-outline">{msg.time}</Text>
              </View>
              <View
                className={`p-md rounded-xl ${isHome ? 'rounded-tl-none border-secondary-container' : 'rounded-tr-none border-outline-variant'} border`}
                style={{
                  backgroundColor: isHome
                    ? colors.secondaryContainer
                    : colors.secondary,
                }}
              >
                <Text className="font-body-md text-body-md text-on-surface">{msg.text}</Text>
                {msg.reactions?.map((r, ri) => (
                  <View
                    key={ri}
                    className="absolute -bottom-3 flex-row items-center gap-xs px-xs rounded-full bg-surface-container-highest border border-outline-variant"
                    style={isHome ? { right: -8 } : { left: -8 }}
                  >
                    <Text className="text-[10px]">{r.emoji}</Text>
                    <Text className={`font-label-sm text-label-sm ${r.isHome ? 'text-primary' : 'text-secondary'}`}>{r.count}</Text>
                  </View>
                ))}
              </View>
            </MotiView>
          );
        })}
      </ScrollView>

      {/* Footer */}
      <View
        className="border-t border-outline-variant"
        style={{ backgroundColor: 'rgba(22,33,62,0.85)', paddingBottom: insets.bottom || spacing.md }}
      >
        {/* Emoji bar */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.surfaceVariant }}>
          {REACTIONS.map(({ emoji, label }) => (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityLabel={label}
              className="bg-surface-container-high px-sm py-xs rounded-full flex-row items-center gap-xs"
            >
              <Text className="text-[16px]">{emoji}</Text>
              <Text className="font-label-sm text-label-sm text-on-surface">{label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Input row */}
        <View className="flex-row items-center p-md gap-md">
          <View className="flex-1 bg-surface-container border border-outline-variant rounded-xl flex-row items-center px-md py-sm">
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Drop your banter..."
              placeholderTextColor={colors.outline}
              accessibilityLabel="Type your banter message"
              onSubmitEditing={handleSend}
              returnKeyType="send"
              className="flex-1 text-on-surface font-body-md text-body-md"
            />
            <Pressable accessibilityRole="button" accessibilityLabel="Insert emoji" className="ml-sm">
              <Text className="text-primary text-[22px]">😊</Text>
            </Pressable>
          </View>
          <Pressable
            onPress={handleSend}
            accessibilityRole="button"
            accessibilityLabel="Send message"
            className="w-12 h-12 bg-primary rounded-xl items-center justify-center"
            style={shadow.cta}
          >
            <Text className="text-on-primary text-[20px]">➤</Text>
          </Pressable>
        </View>
      </View>

      {/* Goal alert */}
      <AnimatePresence>
        {goalVisible && (
          <MotiView
            from={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="absolute inset-0 items-center justify-center"
            style={{ backgroundColor: `${colors.primary}1a`, zIndex: 100 }}
            accessibilityRole="alert"
            accessibilityLiveRegion="assertive"
          >
            <Text className="font-display text-[80px] text-primary italic" style={{ transform: [{ rotate: '-10deg' }] }}>
              GOOOOAL!
            </Text>
          </MotiView>
        )}
      </AnimatePresence>

      <BottomNav />
    </KeyboardAvoidingView>
  );
}
