import { View, ActivityIndicator } from 'react-native';
import { colors } from '@/constants/tokens';

// RouteGuard in _layout.tsx handles all redirects.
// This screen is only visible briefly while the auth session loads.
export default function Index() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={colors.primary} size="large" />
    </View>
  );
}
