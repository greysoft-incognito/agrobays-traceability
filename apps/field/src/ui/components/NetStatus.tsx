import { RefreshCw, WifiOff } from 'lucide-react-native';

import { useSyncStatus } from '@/sync/useSyncStatus';
import { StatusChip } from './StatusChip';

export function NetStatus() {
  const { online, pending } = useSyncStatus();

  if (!online) {
    return (
      <StatusChip
        tone="warn"
        icon={WifiOff}
        label={pending > 0 ? `Offline · ${pending} queued` : 'Offline · saved here'}
      />
    );
  }

  return <StatusChip icon={RefreshCw} label={pending > 0 ? `${pending} to sync` : 'Synced'} />;
}
