import { router, useLocalSearchParams } from 'expo-router';
import { CircleCheck, CloudUpload, House, WifiOff } from 'lucide-react-native';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSyncStatus } from '@/sync/useSyncStatus';
import { Button, Card, Footer, Row, Text } from '@/ui/components';
import { colors, radii } from '@/ui/theme';

/** Confirmation after any capture, showing the code created and whether it is synced yet. */
export default function SavedScreen() {
  const insets = useSafeAreaInsets();
  const { title, code, detail } = useLocalSearchParams<{
    title: string;
    code?: string;
    detail?: string;
  }>();
  const { online } = useSyncStatus();

  return (
    <View style={{ flex: 1, backgroundColor: colors.forest }}>
      <View
        style={{
          flex: 1,
          paddingTop: insets.top + 60,
          paddingHorizontal: 24,
          alignItems: 'center',
          gap: 20,
        }}
      >
        <View
          style={{
            width: 96,
            height: 96,
            borderRadius: 32,
            backgroundColor: colors.lime,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CircleCheck size={48} color={colors.forest} strokeWidth={2.2} />
        </View>
        <Text
          variant="display"
          color={colors.white}
          style={{ textAlign: 'center' }}
          accessibilityRole="header"
        >
          {title ?? 'Saved'}
        </Text>
        {code ? (
          <View
            style={{
              paddingHorizontal: 18,
              paddingVertical: 10,
              borderRadius: radii.md,
              backgroundColor: 'rgba(196,235,107,0.14)',
            }}
          >
            <Text mono weight="bold" style={{ fontSize: 28, lineHeight: 34 }} color={colors.lime}>
              {code}
            </Text>
          </View>
        ) : null}
        {detail ? (
          <Text style={{ fontSize: 15, textAlign: 'center' }} color={colors.onDarkMuted}>
            {detail}
          </Text>
        ) : null}
        <Card
          tone="flat"
          style={{ backgroundColor: 'rgba(255,255,255,0.06)', alignSelf: 'stretch' }}
        >
          <Row align="flex-start">
            {online ? (
              <CloudUpload size={20} color={colors.lime} />
            ) : (
              <WifiOff size={20} color={colors.offlineInk} />
            )}
            <Text style={{ flex: 1 }} color={colors.onDarkMuted}>
              {online
                ? 'Saved on this phone and syncing now.'
                : 'Saved on this phone. It will sync when you have signal.'}
            </Text>
          </Row>
        </Card>
      </View>
      <Footer>
        <Button icon={House} label="Back to home" onPress={() => router.dismissTo('/')} />
      </Footer>
    </View>
  );
}
