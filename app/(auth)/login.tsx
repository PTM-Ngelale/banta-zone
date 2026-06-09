import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MotiView } from '@/components/moti-compat';
import { useAuth } from '@/context/auth';
import { colors, spacing, shadow } from '@/constants/tokens';

type Tab = 'email' | 'phone';

export default function Login() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { signInWithEmail, signInWithGoogle, signInWithPhone } = useAuth();

  const [tab, setTab] = useState<Tab>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('+234 ');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function clearError() {
    if (error) setError(null);
  }

  async function handleEmailSignIn() {
    if (!email.trim() || !password) {
      setError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    setError(null);
    const { error } = await signInWithEmail(email.trim().toLowerCase(), password);
    if (error) setError(friendlyError(error.message));
    setLoading(false);
  }

  async function handlePhoneSignIn() {
    const cleaned = phone.replace(/\s/g, '');
    if (cleaned.length < 10) {
      setError('Enter a valid phone number.');
      return;
    }
    setLoading(true);
    setError(null);
    const { error } = await signInWithPhone(cleaned);
    if (error) {
      setError(friendlyError(error.message));
    } else {
      router.push({ pathname: '/(auth)/verify-otp', params: { phone: cleaned } });
    }
    setLoading(false);
  }

  async function handleGoogle() {
    setLoading(true);
    setError(null);
    const { error } = await signInWithGoogle();
    if (error) setError(error);
    setLoading(false);
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: insets.top + spacing.xl,
          paddingBottom: insets.bottom + spacing.lg,
          paddingHorizontal: spacing.containerMargin,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo */}
        <MotiView
          from={{ opacity: 0, translateY: -16 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 600 }}
        >
          <Text
            className="font-display text-[48px] text-primary italic uppercase tracking-tighter"
            accessibilityRole="header"
          >
            BANTAZONE
          </Text>
          <Text className="font-label-lg text-label-lg text-on-surface-variant mt-xs mb-xl">
            Welcome back, banter king.
          </Text>
        </MotiView>

        {/* Tab switcher */}
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: 'timing', duration: 600, delay: 80 }}
          className="flex-row bg-surface-container rounded-xl mb-lg p-xs"
        >
          {(['email', 'phone'] as Tab[]).map((t) => (
            <Pressable
              key={t}
              onPress={() => { setTab(t); setError(null); }}
              className={`flex-1 py-sm rounded-lg items-center ${tab === t ? 'bg-primary-container' : ''}`}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === t }}
              accessibilityLabel={t === 'email' ? 'Email login' : 'Phone login'}
            >
              <Text
                className={`font-headline-md text-[13px] uppercase tracking-wide ${
                  tab === t ? 'text-on-primary-container' : 'text-on-surface-variant'
                }`}
              >
                {t === 'email' ? 'Email' : 'Phone'}
              </Text>
            </Pressable>
          ))}
        </MotiView>

        {/* Inputs */}
        <MotiView
          from={{ opacity: 0, translateY: 16 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 600, delay: 140 }}
          style={{ gap: spacing.md, marginBottom: spacing.lg }}
        >
          {tab === 'email' ? (
            <>
              <View className="bg-surface-container border border-outline-variant rounded-xl px-md py-md">
                <TextInput
                  value={email}
                  onChangeText={(v) => { setEmail(v); clearError(); }}
                  placeholder="Email address"
                  placeholderTextColor={colors.outline}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  returnKeyType="next"
                  className="font-body-md text-body-md text-on-surface"
                  accessibilityLabel="Email address"
                />
              </View>
              <View className="bg-surface-container border border-outline-variant rounded-xl px-md py-md">
                <TextInput
                  value={password}
                  onChangeText={(v) => { setPassword(v); clearError(); }}
                  placeholder="Password"
                  placeholderTextColor={colors.outline}
                  secureTextEntry
                  autoComplete="current-password"
                  returnKeyType="go"
                  onSubmitEditing={handleEmailSignIn}
                  className="font-body-md text-body-md text-on-surface"
                  accessibilityLabel="Password"
                />
              </View>
            </>
          ) : (
            <View className="bg-surface-container border border-outline-variant rounded-xl px-md py-md">
              <TextInput
                value={phone}
                onChangeText={(v) => { setPhone(v); clearError(); }}
                placeholder="+234 800 000 0000"
                placeholderTextColor={colors.outline}
                keyboardType="phone-pad"
                autoComplete="tel"
                returnKeyType="go"
                onSubmitEditing={handlePhoneSignIn}
                className="font-body-md text-body-md text-on-surface"
                accessibilityLabel="Phone number"
              />
            </View>
          )}

          {error && (
            <Text
              className="font-label-sm text-label-sm"
              style={{ color: colors.error }}
              accessibilityRole="alert"
            >
              {error}
            </Text>
          )}
        </MotiView>

        {/* Actions */}
        <MotiView
          from={{ opacity: 0, translateY: 16 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 600, delay: 200 }}
          style={{ gap: spacing.md }}
        >
          {/* Primary CTA */}
          <Pressable
            onPress={tab === 'email' ? handleEmailSignIn : handlePhoneSignIn}
            disabled={loading}
            className="bg-primary rounded-xl py-md items-center justify-center"
            style={shadow.cta}
            accessibilityRole="button"
            accessibilityLabel={tab === 'email' ? 'Sign in' : 'Send verification code'}
          >
            {loading ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <Text className="font-headline-md text-on-primary uppercase tracking-wider">
                {tab === 'email' ? 'Enter The Zone' : 'Send Code'}
              </Text>
            )}
          </Pressable>

          {/* Divider */}
          <View className="flex-row items-center gap-md">
            <View className="flex-1 h-px bg-outline-variant" />
            <Text className="font-label-sm text-label-sm text-outline">or</Text>
            <View className="flex-1 h-px bg-outline-variant" />
          </View>

          {/* Google */}
          <Pressable
            onPress={handleGoogle}
            disabled={loading}
            className="bg-surface-container border border-outline-variant rounded-xl py-md flex-row items-center justify-center gap-sm"
            accessibilityRole="button"
            accessibilityLabel="Continue with Google"
          >
            <View
              className="w-6 h-6 rounded-full items-center justify-center"
              style={{ backgroundColor: '#fff' }}
            >
              <Text className="font-headline-md text-[11px]" style={{ color: '#4285F4' }}>G</Text>
            </View>
            <Text className="font-headline-md text-on-surface text-[14px]">Continue with Google</Text>
          </Pressable>

          {/* Sign up link */}
          <View className="flex-row justify-center items-center mt-sm gap-xs">
            <Text className="font-label-lg text-label-lg text-on-surface-variant">New here?</Text>
            <Pressable
              onPress={() => router.push('/(auth)/signup')}
              accessibilityRole="link"
              accessibilityLabel="Go to sign up"
            >
              <Text className="font-label-lg text-label-lg text-primary-container"> Sign Up →</Text>
            </Pressable>
          </View>
        </MotiView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function friendlyError(msg: string): string {
  if (msg.includes('Invalid login credentials')) return 'Wrong email or password.';
  if (msg.includes('Email not confirmed')) return 'Please confirm your email first.';
  if (msg.includes('rate limit') || msg.includes('Rate limit')) return 'Too many attempts. Try again in a minute.';
  if (msg.includes('Phone provider') || msg.includes('phone_provider') || msg.includes('Phone signups are disabled')) {
    return 'Phone sign-in is not enabled on this project yet. Use email instead.';
  }
  if (msg.includes('sms') || msg.includes('SMS')) return 'Failed to send SMS. Check your number and try again.';
  if (msg.includes('Unable to validate phone') || msg.includes('invalid phone')) {
    return 'Invalid phone number. Use format: +234 800 000 0000';
  }
  if (msg.includes('otp') || msg.includes('OTP')) return 'Could not send verification code. Try again.';
  return msg;
}
