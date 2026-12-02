import { WifiOff } from 'lucide-react-native';

import { config } from '@/lib/config';

import { colors } from '../theme';
import { Row } from './Row';
import { Text } from './Text';
import { useT } from '@/i18n/language';

export function OfflineNote() {
  const t = useT();

  return (
    <Row align="flex-start" gap={10} style={{ paddingHorizontal: 8, paddingVertical: 4 }}>
      <WifiOff size={16} color={colors.inkMuted} />
      <Text variant="caption" style={{ flex: 1 }}>
        {t.t('auth.offlineNote', { days: config.offlineGraceDays })}
      </Text>
    </Row>
  );
}
