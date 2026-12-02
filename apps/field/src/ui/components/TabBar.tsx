import type { BottomTabBarProps } from 'expo-router/tabs';
import { CloudUpload, House, ScanLine, UserRound, type LucideIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { MessageKey } from '@/i18n/Translator';
import { useSyncStatus } from '@/sync/useSyncStatus';
import { colors, radii, shadows } from '../theme';
import { Text } from './Text';
import { useT } from '@/i18n/language';

const tabs: Record<string, { label: MessageKey; icon: LucideIcon }> = {
  index: { label: 'tabs.home', icon: House },
  scan: { label: 'tabs.scan', icon: ScanLine },
  sync: { label: 'tabs.sync', icon: CloudUpload },
  me: { label: 'tabs.me', icon: UserRound },
};

export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { pending, flagged } = useSyncStatus();
  const t = useT();

  return (
    <View
      style={{
        flexDirection: 'row',
        paddingTop: 10,
        paddingHorizontal: 12,
        paddingBottom: Math.max(insets.bottom, 12) + 10,
        backgroundColor: colors.white,
        borderTopLeftRadius: radii.sheet,
        borderTopRightRadius: radii.sheet,
        ...shadows.sheet,
      }}
    >
      {state.routes.map((route, index) => {
        const tab = tabs[route.name];
        const focused = state.index === index;
        const badge = route.name === 'sync' ? pending + flagged : 0;

        if (!tab) {
          return null;
        }

        const Icon = tab.icon;
        const color = focused ? colors.forest : colors.inkFaint;

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={
              badge > 0
                ? t.t('tabs.waiting', { tab: t.t(tab.label), count: badge })
                : t.t(tab.label)
            }
            onPress={() => !focused && navigateToTab(route.key)}
            style={{
              flex: 1,
              alignItems: 'center',
              gap: 4,
              minHeight: 48,
              justifyContent: 'center',
            }}
          >
            <View>
              <View
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 4,
                  borderRadius: radii.pill,
                  backgroundColor: focused ? colors.limeWash : 'transparent',
                }}
              >
                <Icon size={22} color={color} strokeWidth={2} />
              </View>
              {badge > 0 ? (
                <View
                  style={{
                    position: 'absolute',
                    top: -2,
                    right: 6,
                    minWidth: 18,
                    height: 18,
                    borderRadius: 9,
                    paddingHorizontal: 4,
                    backgroundColor: colors.amber,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text
                    style={{ fontSize: 10, lineHeight: 12 }}
                    weight="extrabold"
                    color={colors.white}
                  >
                    {badge}
                  </Text>
                </View>
              ) : null}
            </View>
            <Text style={{ fontSize: 11 }} weight="bold" color={color}>
              {t.t(tab.label)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
