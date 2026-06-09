import { Tabs } from 'expo-router';
import { colors } from '@/constants/tokens';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { display: 'none' }, // Custom BottomNav handles UI
      }}
    >
      <Tabs.Screen name="hub" />
      <Tabs.Screen name="banter" />
      <Tabs.Screen name="rooms" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
