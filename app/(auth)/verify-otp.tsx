import { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MotiView } from '@/components/moti-compat';
import { useAuth } from '@/context/auth';
import { colors, spacing, shadow } from '@/constants/tokens';

export default function VerifyOTP() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const { verifyOTP, signInWithPhone } = useAuth();

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const inputs = useRef<(TextInput | null)[]>([]);

  function handleDigit(index: number, value: string) {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    setError(null);

    if (digit && index < 5) {
      inputs.current[index + 1]?.focus();
    }
    if (next.every((d) => d !== '') && digit) {
      handleVerify(next.join(''));
    }
  }

  function handleBackspace(index: number, key: string) {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  }

  async function handleVerify(code?: string) {
    const token = code ?? otp.join('');
    if (token.length < 6) {
      setError('Enter all 6 digits.');
      return;
    }
    setLoading(true);
    setError(null);
    const { error } = await verifyOTP(phone ?? '', token);
    if (error) {
      setError(friendlyError(error.message));
      setOtp(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    }
    // On success, onAuthStateChange fires and index.tsx redirects automatically
    setLoading(false);
  }

  async function handleResend() {
    setResending(true);
    setError(null);
    await signInWithPhone(phone ?? '');
    setResending(false);
    setOtp(['', '', '', '', '', '']);
    inputs.current[0]?.focus();
  }

  const displayPhone = phone?.replace(/(\+\d{3})(\d{3})(\d{4})(\d+)/, '$1 $2 $3 $4') ?? '';

  return (
    <View
      className="flex-1 bg-background px-container-margin"
      style={{ paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.lg }}
    >
      {/* Back */}
      <Pressable
        onPress={() => router.back()}
        className="mb-xl self-start"
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <Text className="text-on-surface-variant text-[24px]">←</Text>
      </Pressable>

      <MotiView
        from={{ opacity: 0, translateY: -16 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 600 }}
      >
        <Text className="font-display text-[40px] text-primary italic uppercase tracking-tighter mb-xs">
          VERIFY
        </Text>
        <Text className="font-body-md text-body-md text-on-surface-variant mb-xl">
          Enter the 6-digit code sent to{'\n'}
          <Text className="text-on-surface">{displayPhone}</Text>
        </Text>
      </MotiView>

      {/* OTP digit inputs */}
      <MotiView
        from={{ opacity: 0, translateY: 16 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 600, delay: 100 }}
        style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg }}
      >
        {otp.map((digit, i) => (
          <TextInput
            key={i}
            ref={(el) => { inputs.current[i] = el; }}
            value={digit}
            onChangeText={(v) => handleDigit(i, v)}
            onKeyPress={({ nativeEvent }) => handleBackspace(i, nativeEvent.key)}
            keyboardType="number-pad"
            maxLength={1}
            selectTextOnFocus
            autoFocus={i === 0}
            accessibilityLabel={`Digit ${i + 1}`}
            style={{
              flex: 1,
              height: 60,
              borderRadius: 12,
              borderWidth: 1.5,
              borderColor: digit ? colors.primaryContainer : colors.outlineVariant,
              backgroundColor: colors.surfaceContainer,
              color: colors.onSurface,
              fontSize: 24,
              fontFamily: 'Anton_400Regular',
              textAlign: 'center',
            }}
          />
        ))}
      </MotiView>

      {error && (
        <Text
          className="font-label-sm text-label-sm mb-md"
          style={{ color: colors.error }}
          accessibilityRole="alert"
        >
          {error}
        </Text>
      )}

      {/* Verify button */}
      <Pressable
        onPress={() => handleVerify()}
        disabled={loading || otp.some((d) => !d)}
        className="bg-primary rounded-xl py-md items-center justify-center mb-lg"
        style={shadow.cta}
        accessibilityRole="button"
        accessibilityLabel="Verify code"
      >
        {loading ? (
          <ActivityIndicator color={colors.onPrimary} />
        ) : (
          <Text className="font-headline-md text-on-primary uppercase tracking-wider">
            Verify Code
          </Text>
        )}
      </Pressable>

      {/* Resend */}
      <Pressable
        onPress={handleResend}
        disabled={resending}
        className="items-center"
        accessibilityRole="button"
        accessibilityLabel="Resend code"
      >
        {resending ? (
          <ActivityIndicator color={colors.outline} size="small" />
        ) : (
          <Text className="font-label-lg text-label-lg text-on-surface-variant">
            Didn't get it?{' '}
            <Text className="text-primary-container">Resend code</Text>
          </Text>
        )}
      </Pressable>
    </View>
  );
}

function friendlyError(msg: string): string {
  if (msg.includes('Token has expired')) return 'Code expired. Please request a new one.';
  if (msg.includes('Invalid OTP')) return 'Incorrect code. Check and try again.';
  return msg;
}
