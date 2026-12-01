import { WifiOff } from 'lucide-react-native';

import { colors } from '../theme';
import { Row } from './Row';
import { Text } from './Text';

export function OfflineNote() {
  return (
    <Row align="flex-start" gap={10} style={{ paddingHorizontal: 8, paddingVertical: 4 }}>
      <WifiOff size={16} color={colors.inkMuted} />
      <Text variant="caption" style={{ flex: 1 }}>
        Once you’re signed in, the app works without signal for up to 14 days. Everything you record
        syncs when you’re back online.
      </Text>
    </Row>
  );
}
