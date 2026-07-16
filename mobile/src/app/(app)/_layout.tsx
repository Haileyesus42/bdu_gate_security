import { Tabs } from 'expo-router';

import { BottomTabBar } from '@/components/BottomTabBar';
import { SideDrawer } from '@/components/SideDrawer';

export default function AppTabsLayout() {
  return (
    <>
      <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <BottomTabBar {...props} />}>
        <Tabs.Screen name="index" />
        <Tabs.Screen name="add-student" />
        <Tabs.Screen name="history" />
        <Tabs.Screen name="settings" />
        <Tabs.Screen name="profile" options={{ href: null }} />
      </Tabs>
      <SideDrawer />
    </>
  );
}
