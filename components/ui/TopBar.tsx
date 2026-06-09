import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { View, Text } from 'react-native';
import { MotiView, useReducedMotion } from '@/components/moti-compat';
import { DURATION_ENTER } from '@/constants/tokens';

interface TopBarProps {
  left?: React.ReactNode;
  right?: React.ReactNode;
  title?: string;
  showLogo?: boolean;
}

export function TopBar({ left, right, title, showLogo = true }: TopBarProps) {
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();

  return (
    <MotiView
      from={{ opacity: 0, translateY: reduced ? 0 : -8 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: 'timing', duration: DURATION_ENTER }}
      className="absolute top-0 left-0 right-0 z-50 flex-row items-center justify-between px-md border-b border-surface-variant bg-background/90"
      style={{ paddingTop: insets.top, height: 64 + insets.top }}
    >
      <View className="flex-row items-center gap-sm min-w-[40px]">
        {left}
      </View>

      {showLogo && (
        <Text
          className="font-display text-brand text-primary-container tracking-tighter italic uppercase"
          accessibilityRole="header"
        >
          BANTAZONE
        </Text>
      )}
      {title && !showLogo && (
        <Text className="font-headline-md text-headline-md text-on-surface uppercase">
          {title}
        </Text>
      )}

      <View className="flex-row items-center gap-sm min-w-[40px] justify-end">
        {right}
      </View>
    </MotiView>
  );
}
