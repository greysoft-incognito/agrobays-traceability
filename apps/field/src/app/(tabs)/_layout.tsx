import { Tabs } from 'expo-router/tabs';

import { TabBar } from '@/ui/components';
import { colors } from '@/ui/theme';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.canvas } }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="scan" />
      <Tabs.Screen name="sync" />
      <Tabs.Screen name="me" />
    </Tabs>
  );
}
