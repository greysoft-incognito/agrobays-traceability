import { RefreshCw, WifiOff } from 'lucide-react-native';

import { useSyncStatus } from '@/sync/useSyncStatus';
import { StatusChip } from './StatusChip';
import { useT } from '@/i18n/language';

export function NetStatus() {
  const { online, pending } = useSyncStatus();
  const t = useT();

  if (!online) {
    return (
      <StatusChip
        tone="warn"
        icon={WifiOff}
        label={
          pending > 0 ? t.t('sync.offlineQueued', { count: pending }) : t.t('sync.offlineSaved')
        }
      />
    );
  }

  return (
    <StatusChip
      icon={RefreshCw}
      label={pending > 0 ? t.t('sync.toSync', { count: pending }) : t.t('sync.synced')}
    />
  );
}
