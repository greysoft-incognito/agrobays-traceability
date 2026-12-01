import { Clock } from 'lucide-react-native';

import { describeEvent } from '@/domain/describe';
import { useLocalQuery } from '@/FieldAppProvider';
import { formatRelative } from '@/lib/format';
import { Card, ListItem, Text } from '@/ui/components';
import { colors } from '@/ui/theme';

/** The few most recent entries still waiting to sync, shown on capture screens. */
export function QueuePreview() {
  const { data: queued = [] } = useLocalQuery(
    (app) => app.events.byState(['queued', 'syncing'], 3),
    ['events'],
  );

  if (queued.length === 0) {
    return null;
  }

  return (
    <Card style={{ paddingVertical: 12 }}>
      <Text variant="eyebrow">Waiting to sync</Text>
      {queued.map((event) => (
        <ListItem
          key={event.id}
          icon={Clock}
          bubble={{ background: colors.canvas, color: colors.inkMuted, size: 36 }}
          title={describeEvent(event)}
          meta={`Queued ${formatRelative(event.recorded_at)}`}
        />
      ))}
    </Card>
  );
}
