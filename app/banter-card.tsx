import { useRef, useState } from 'react';
import { View, Text, Pressable, Image, Alert, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MotiView, useReducedMotion } from '@/components/moti-compat';
import { colors, shadow, spacing, DURATION_ENTER, STAGGER_DELAY } from '@/constants/tokens';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';

// ─── Defaults (shown when opened from Profile with no params) ─────────────────

const DEFAULTS = {
  homeTeam:  'KINGS',
  homeTla:   'KNG',
  homeCrest: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBqYVhubpHJ3JZ52J3AJZRBBTJFu_KmLBOa20AP7JSmQp3OZz--6taISCePQrQ3Ebd0b8pBTxV9McXZnd3rTHV3eK_0aG7kUoHnr09nEHN8gJJieo2YCSLGG8u0RWNN4apnkVbd2xbeFtlUL7FO36oXrRXzqzMCpodfpYFntzdAraviaWkF3ix4uJSn1PPUVX8osxw4c325SLOZGzcOtc7sqxxKNv_ZBUIUgcVIgWrkgUMIzrl0gfUtxnUH-4QyckWT10Ggj_5qKAZD',
  awayTeam:  'UNITED',
  awayTla:   'UNT',
  awayCrest: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCc9cc52KVEIA49n-0bND0LTieUOYYARClFrUp-fJfz6eeUKyAf4Rs9kUOyi_6_wjjBaLaQ0AziQH0qjGkJtA2sf93w90BhAljzwrZ37_V_sLTRB7kRCyzrNlHVdv5N0hvSurEMoMvEFoOZTMp8-2C5M6EdyCB9HnQU0YCgRCM2f1I4J0U8HEStuRlwGgoyfMSiuzYwDT6RlFMFSROTOkRCHBppNYMTj24b-FR5v97242uY6yhVzRUA9xlMtD8orx80ktfyoFT0_lqk',
  homeScore: '3',
  awayScore: '0',
  status:    'FULL TIME',
  quote:     '"LIONS DON\'T EAT BIRDS... THEY JUST RETIRE THEM."',
  author:    'Oluwa_Striker',
};

export default function BanterCard() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const cardRef = useRef<View>(null);
  const [capturing, setCapturing] = useState(false);

  const raw = useLocalSearchParams<{
    homeTeam?: string; homeTla?: string; homeCrest?: string;
    awayTeam?: string; awayTla?: string; awayCrest?: string;
    homeScore?: string; awayScore?: string; status?: string;
    quote?: string; author?: string;
  }>();

  // Merge params with defaults — any missing param falls back to default
  const card = {
    homeTeam:  raw.homeTeam  || DEFAULTS.homeTeam,
    homeTla:   raw.homeTla   || DEFAULTS.homeTla,
    homeCrest: raw.homeCrest || DEFAULTS.homeCrest,
    awayTeam:  raw.awayTeam  || DEFAULTS.awayTeam,
    awayTla:   raw.awayTla   || DEFAULTS.awayTla,
    awayCrest: raw.awayCrest || DEFAULTS.awayCrest,
    homeScore: raw.homeScore ?? DEFAULTS.homeScore,
    awayScore: raw.awayScore ?? DEFAULTS.awayScore,
    status:    raw.status    || DEFAULTS.status,
    quote:     raw.quote     || DEFAULTS.quote,
    author:    raw.author    || DEFAULTS.author,
  };

  const statusLabel = card.status === 'FINISHED' ? 'FULL TIME'
    : card.status === 'IN_PLAY' || card.status === 'PAUSED' ? 'LIVE'
    : card.status || 'FULL TIME';

  // ── Capture + share ────────────────────────────────────────────────────────

  async function captureCard(): Promise<string | null> {
    try {
      const uri = await captureRef(cardRef, { format: 'png', quality: 1 });
      return uri;
    } catch {
      Alert.alert('Capture failed', 'Could not render card. Try again.');
      return null;
    }
  }

  async function handleShare() {
    if (capturing) return;
    setCapturing(true);
    const uri = await captureCard();
    if (uri) {
      const available = await Sharing.isAvailableAsync();
      if (available) {
        await Sharing.shareAsync(uri, {
          mimeType: 'image/png',
          UTI: 'public.png',
          dialogTitle: 'Share your BantaZone Banter Card',
        });
      } else {
        Alert.alert('Sharing not supported on this device.');
      }
    }
    setCapturing(false);
  }

  async function handleSave() {
    if (capturing) return;
    setCapturing(true);
    const uri = await captureCard();
    if (uri) {
      // Re-use the share sheet — user can save from there on both platforms
      const available = await Sharing.isAvailableAsync();
      if (available) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png' });
      }
    }
    setCapturing(false);
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top || spacing.md, paddingBottom: insets.bottom || spacing.md }}
      accessibilityViewIsModal
    >
      {/* Header */}
      <MotiView
        from={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ type: 'timing', duration: DURATION_ENTER }}
        className="flex-row items-center justify-between px-md mb-lg"
      >
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Close banter card"
          className="w-10 h-10 items-center justify-center rounded-full bg-surface-container-high"
        >
          <Text className="text-on-surface text-[20px]">✕</Text>
        </Pressable>
        <Text className="font-display text-headline-md text-primary italic tracking-tighter">
          BANTER CARD
        </Text>
        <View className="w-10" />
      </MotiView>

      {/* Shareable Card — this View is what gets captured */}
      <MotiView
        from={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 22, delay: 100 }}
        className="mx-md rounded-xl overflow-hidden border border-outline-variant"
        style={{
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.4,
          shadowRadius: 40,
          elevation: 20,
          maxHeight: 520,
        }}
      >
        {/* The ref sits on an inner View so MotiView's animated styles don't break capture */}
        <View
          ref={cardRef}
          style={{ backgroundColor: colors.surfaceContainerLow }}
          accessibilityRole="image"
          accessibilityLabel={`Banter card: ${card.homeTeam} ${card.homeScore}–${card.awayScore} ${card.awayTeam}. Quote: ${card.quote}`}
        >
          {/* Background image */}
          <Image
            source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDot_RRFKDzgZokF84mpzyLhP3T4o-9IxvjoTAc8IMNAtI7fG5aXVXKOqI1mpA9nUOGxwv-V_4N2X8y_PXtsmlAMSu9k-SchU8sAPAm8qoB0Z8w1jcigAzbltx8dsDm8-zJqBu9NjSsTAJFIm1VP4u2Wn85S4IlNHE9LS4GDM23S095nqsYIW2mzh8RK1l595gnuiQdnmm57i6j8Stp1JbW3vwNH2rX-E5UcnakkqwFbWsvyYu3WNXb9pGmjoD_RA6WX8isfjF1iI95' }}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.3 }}
            resizeMode="cover"
            accessibilityLabel=""
          />
          {/* Bottom fade */}
          <View
            style={{
              position: 'absolute', bottom: 0, left: 0, right: 0, height: 160,
              backgroundColor: colors.background, opacity: 0.7,
            }}
            pointerEvents="none"
          />

          <View style={{ padding: spacing.lg, justifyContent: 'space-between', minHeight: 400 }}>
            {/* Match result */}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              {/* Home */}
              <View style={{ alignItems: 'center', gap: 4 }}>
                <View
                  style={{
                    width: 64, height: 64, borderRadius: 32, borderWidth: 2,
                    borderColor: colors.primaryContainer, padding: 4,
                    alignItems: 'center', justifyContent: 'center',
                    overflow: 'hidden', backgroundColor: colors.surfaceContainerHigh,
                    ...shadow.neonPrimary,
                  }}
                >
                  <Image
                    source={{ uri: card.homeCrest }}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="contain"
                    accessibilityLabel={`${card.homeTeam} crest`}
                  />
                </View>
                <Text style={{ color: colors.onSurface, fontSize: 11, fontFamily: 'ArchivoNarrow_700Bold', textTransform: 'uppercase', letterSpacing: 2 }}>
                  {card.homeTla || card.homeTeam}
                </Text>
              </View>

              {/* Score */}
              <View style={{ alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
                  <Text style={{ color: colors.primary, fontSize: 40, fontFamily: 'Anton_400Regular', lineHeight: 44 }}>
                    {card.homeScore}
                  </Text>
                  <Text style={{ color: colors.outlineVariant, fontSize: 20, fontFamily: 'Anton_400Regular' }}> — </Text>
                  <Text style={{ color: colors.onSurface, fontSize: 40, fontFamily: 'Anton_400Regular', lineHeight: 44 }}>
                    {card.awayScore}
                  </Text>
                </View>
                <Text style={{ color: colors.primary, fontSize: 10, fontFamily: 'ArchivoNarrow_700Bold', textTransform: 'uppercase', letterSpacing: 3, marginTop: 4 }}>
                  {statusLabel}
                </Text>
              </View>

              {/* Away */}
              <View style={{ alignItems: 'center', gap: 4, opacity: 0.7 }}>
                <View
                  style={{
                    width: 64, height: 64, borderRadius: 32, borderWidth: 1,
                    borderColor: colors.outlineVariant, padding: 4,
                    alignItems: 'center', justifyContent: 'center',
                    overflow: 'hidden', backgroundColor: colors.surfaceContainerHigh,
                  }}
                >
                  <Image
                    source={{ uri: card.awayCrest }}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="contain"
                    accessibilityLabel={`${card.awayTeam} crest`}
                  />
                </View>
                <Text style={{ color: colors.onSurfaceVariant, fontSize: 11, fontFamily: 'ArchivoNarrow_700Bold', textTransform: 'uppercase', letterSpacing: 2 }}>
                  {card.awayTla || card.awayTeam}
                </Text>
              </View>
            </View>

            {/* Top banter quote */}
            <View style={{ marginVertical: spacing.lg }}>
              <View style={{ backgroundColor: colors.primary, transform: [{ skewX: '-12deg' }], alignSelf: 'flex-start', paddingHorizontal: spacing.sm, paddingVertical: 4, marginBottom: spacing.sm }}>
                <Text style={{ color: colors.onPrimary, fontSize: 11, fontFamily: 'ArchivoNarrow_700Bold', textTransform: 'uppercase', letterSpacing: 3, transform: [{ skewX: '12deg' }] }}>
                  TOP BANTER
                </Text>
              </View>
              <Text style={{ color: colors.onSurfaceBright, fontFamily: 'Anton_400Regular', fontSize: 22, fontStyle: 'italic', textTransform: 'uppercase', lineHeight: 28 }}>
                {card.quote.length > 120 ? `"${card.quote.slice(0, 117)}..."` : `"${card.quote}"`}
              </Text>
            </View>

            {/* Footer */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', borderTopWidth: 1, borderTopColor: `${colors.outlineVariant}4d`, paddingTop: spacing.md }}>
              <View>
                <Text style={{ color: colors.outline, fontSize: 10, fontFamily: 'ArchivoNarrow_700Bold', textTransform: 'uppercase', letterSpacing: 2 }}>POSTED BY</Text>
                <Text style={{ color: colors.onSurface, fontSize: 18, fontFamily: 'ArchivoNarrow_700Bold' }}>
                  {card.author}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 }}>
                  <Text style={{ fontSize: 16 }}>🔥</Text>
                  <Text style={{ color: colors.primary, fontSize: 13, fontFamily: 'ArchivoNarrow_700Bold' }}>
                    BANTAZONE
                  </Text>
                </View>
                {/* Watermark */}
                <Text style={{ color: colors.outline, fontSize: 11, fontFamily: 'Anton_400Regular', fontStyle: 'italic', opacity: 0.5, letterSpacing: -0.5 }}>
                  bantazone.app
                </Text>
              </View>
            </View>
          </View>
        </View>
      </MotiView>

      {/* Action buttons */}
      <MotiView
        from={reduced ? { opacity: 0 } : { opacity: 0, translateY: 20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: DURATION_ENTER, delay: STAGGER_DELAY * 3 }}
        style={{ marginTop: 'auto', paddingHorizontal: spacing.md, paddingTop: spacing.md, gap: spacing.md }}
      >
        <Text className="text-center font-label-sm text-label-sm text-outline uppercase tracking-widest">
          Screenshot and roast your rivals
        </Text>

        {/* WhatsApp share */}
        <Pressable
          onPress={handleShare}
          disabled={capturing}
          accessibilityRole="button"
          accessibilityLabel="Share to WhatsApp"
          style={[
            { backgroundColor: colors.whatsapp, height: 64, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.md, opacity: capturing ? 0.7 : 1 },
            shadow.whatsapp,
          ]}
        >
          {capturing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={{ fontSize: 28 }}>💬</Text>
              <Text style={{ color: '#fff', fontFamily: 'Anton_400Regular', fontSize: 18, textTransform: 'uppercase', letterSpacing: 1 }}>
                SHARE TO WHATSAPP
              </Text>
            </>
          )}
        </Pressable>

        {/* Save / more options */}
        <Pressable
          onPress={handleSave}
          disabled={capturing}
          accessibilityRole="button"
          accessibilityLabel="Save or share"
          className="w-full flex-row items-center justify-center gap-sm py-sm"
        >
          <Text className="text-on-surface-variant text-[20px]">⬇</Text>
          <Text className="font-label-lg text-label-lg text-on-surface-variant uppercase">
            Save / More Options
          </Text>
        </Pressable>
      </MotiView>
    </View>
  );
}
