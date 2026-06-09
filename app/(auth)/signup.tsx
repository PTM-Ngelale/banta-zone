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
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MotiView } from '@/components/moti-compat';
import { useAuth } from '@/context/auth';
import { colors, spacing, shadow } from '@/constants/tokens';

export default function Signup() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { signUpWithEmail, signInWithGoogle } = useAuth();

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  function clearError() {
    if (error) setError(null);
  }

  async function handleSignUp() {
    if (!email.trim() || !username.trim() || !password) {
      setError('Please fill in all fields.');
      return;
    }
    if (username.trim().length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    setError(null);

    const { error, needsConfirmation } = await signUpWithEmail(
      email.trim().toLowerCase(),
      password,
      username.trim()
    );

    if (error) {
      setError(friendlyError(error.message));
      setLoading(false);
    } else if (needsConfirmation) {
      setLoading(false);
      Alert.alert(
        'Check Your Email',
        `We sent a confirmation link to ${email}. Click it to activate your account, then sign in.`,
        [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }]
      );
    } else {
      // Auto-confirmed — session is live; go to login so the flow is visible during testing
      setLoading(false);
      router.replace('/(auth)/login');
    }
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
        {/* Back button */}
        <Pressable
          onPress={() => router.back()}
          className="mb-lg self-start"
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Text className="text-on-surface-variant text-[24px]">←</Text>
        </Pressable>

        {/* Header */}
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
            Join the tribe. Pick a side.
          </Text>
        </MotiView>

        {/* Fields */}
        <MotiView
          from={{ opacity: 0, translateY: 16 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 600, delay: 100 }}
          style={{ gap: spacing.md, marginBottom: spacing.lg }}
        >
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
              value={username}
              onChangeText={(v) => {
                // Only allow alphanumeric and underscores
                setUsername(v.replace(/[^a-zA-Z0-9_]/g, ''));
                clearError();
              }}
              placeholder="Username  (e.g. Olu_Striker)"
              placeholderTextColor={colors.outline}
              autoCapitalize="none"
              autoComplete="username"
              returnKeyType="next"
              maxLength={30}
              className="font-body-md text-body-md text-on-surface"
              accessibilityLabel="Username"
            />
          </View>

          <View className="bg-surface-container border border-outline-variant rounded-xl px-md py-md">
            <TextInput
              value={password}
              onChangeText={(v) => { setPassword(v); clearError(); }}
              placeholder="Password  (min 6 characters)"
              placeholderTextColor={colors.outline}
              secureTextEntry
              autoComplete="new-password"
              returnKeyType="go"
              onSubmitEditing={handleSignUp}
              className="font-body-md text-body-md text-on-surface"
              accessibilityLabel="Password"
            />
          </View>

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
          transition={{ type: 'timing', duration: 600, delay: 180 }}
          style={{ gap: spacing.md }}
        >
          <Pressable
            onPress={handleSignUp}
            disabled={loading}
            className="bg-primary rounded-xl py-md items-center justify-center"
            style={shadow.cta}
            accessibilityRole="button"
            accessibilityLabel="Create account"
          >
            {loading ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <Text className="font-headline-md text-on-primary uppercase tracking-wider">
                Join The Zone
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
            accessibilityLabel="Sign up with Google"
          >
            <View
              className="w-6 h-6 rounded-full items-center justify-center"
              style={{ backgroundColor: '#fff' }}
            >
              <Text className="font-headline-md text-[11px]" style={{ color: '#4285F4' }}>G</Text>
            </View>
            <Text className="font-headline-md text-on-surface text-[14px]">Sign up with Google</Text>
          </Pressable>

          {/* Login link */}
          <View className="flex-row justify-center items-center mt-sm gap-xs">
            <Text className="font-label-lg text-label-lg text-on-surface-variant">Already in?</Text>
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="link"
              accessibilityLabel="Go to sign in"
            >
              <Text className="font-label-lg text-label-lg text-primary-container"> Sign In →</Text>
            </Pressable>
          </View>
        </MotiView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function friendlyError(msg: string): string {
  if (msg.includes('already registered') || msg.includes('already been registered')) {
    return 'An account with this email already exists.';
  }
  if (msg.includes('already exists')) return 'Username already taken. Try another.';
  if (msg.includes('Password should be')) return 'Password must be at least 6 characters.';
  return msg;
}
