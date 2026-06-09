import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pressable, Text, View } from 'react-native';
import { MotiView } from '@/components/moti-compat';
import { useRouter, usePathname } from 'expo-router';
import { shadow } from '@/constants/tokens';

const NAV_ITEMS = [
  { icon: '⚽', label: 'Hub',     href: '/(tabs)/hub'     },
  { icon: '💬', label: 'Banter',  href: '/(tabs)/banter'  },
  { icon: '👥', label: 'Rooms',   href: '/(tabs)/rooms'   },
  { icon: '👤', label: 'Profile', href: '/(tabs)/profile' },
] as const;

export function BottomNav() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const pathname = usePathname();

  return (
    <View
      className="absolute bottom-0 left-0 right-0 flex-row justify-around items-center px-container-margin bg-surface-container border-t border-outline-variant"
      style={[{ paddingBottom: insets.bottom || 8, height: 64 + (insets.bottom || 0) }, shadow.nav]}
      accessibilityRole="tablist"
    >
      {NAV_ITEMS.map(({ icon, label, href }) => {
        const isActive = pathname.includes(href.replace('/(tabs)/', ''));
        return (
          <Pressable
            key={label}
            onPress={() => router.push(href as any)}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected: isActive }}
            className="items-center justify-center flex-1"
          >
            <MotiView
              animate={{ scale: isActive ? 1.05 : 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              className={`items-center justify-center rounded-full px-sm py-xs ${isActive ? 'bg-primary-container' : ''}`}
            >
              <Text className="text-[22px]" aria-hidden>{icon}</Text>
              <Text
                className={`font-label-sm text-label-sm ${isActive ? 'text-on-primary-container' : 'text-on-surface-variant'}`}
              >
                {label}
              </Text>
            </MotiView>
          </Pressable>
        );
      })}
    </View>
  );
}
