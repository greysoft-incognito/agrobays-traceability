import { router } from 'expo-router';
import {
  CircleCheck,
  Clock,
  CloudOff,
  CloudUpload,
  PenLine,
  RefreshCw,
  TriangleAlert,
} from 'lucide-react-native';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { describeEvent } from '@/domain/describe';
import type { DomainEvent } from '@/domain/events';
import { useFieldApp, useLocalQuery } from '@/FieldAppProvider';
import { formatRelative } from '@/lib/format';
import { useSyncStatus } from '@/sync/useSyncStatus';
import {
  Bubble,
  Button,
  Card,
  Col,
  ListItem,
  Row,
  Screen,
  StatusChip,
  Text,
} from '@/ui/components';
import { colors, radii } from '@/ui/theme';

export default function SyncScreen() {
  const app = useFieldApp();
  const { online, syncing, progress, pending, lastSyncedAt, error } = useSyncStatus();
  const { data: attention = [] } = useLocalQuery((a) => a.events.needingAttention(20), ['events']);
  const { data: waiting = [] } = useLocalQuery(
    (a) => a.events.byState(['queued', 'syncing'], 20),
    ['events'],
  );
  const { data: synced = [] } = useLocalQuery(
    (a) => a.events.byState(['accepted', 'flagged'], 10),
    ['events'],
  );
  const total = attention.length + waiting.length;

  return (
    <Screen
      back={false}
      title="Sync queue"
      subtitle={`${pending} waiting${attention.length ? ` · ${attention.length} ${attention.length === 1 ? 'needs' : 'need'} you` : ''}`}
      stage={{ label: 'Sync', icon: CloudUpload }}
      status={
        online ? (
          <StatusChip icon={RefreshCw} label={syncing ? 'Syncing…' : 'Online'} />
        ) : (
          <StatusChip tone="warn" icon={CloudOff} label="Offline" />
        )
      }
    >
      {syncing && progress ? (
        <Card style={{ gap: 10 }}>
          <Row justify="space-between">
            <Text variant="heading">Uploading…</Text>
            <Text>
              {progress.done} of {progress.total}
            </Text>
          </Row>
          <View
            style={{
              height: 10,
              borderRadius: radii.pill,
              backgroundColor: colors.mist,
              overflow: 'hidden',
            }}
          >
            <LinearGradient
              colors={[colors.limeDeep, colors.lime]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                width: `${(progress.done / Math.max(1, progress.total)) * 100}%`,
                height: '100%',
              }}
            />
          </View>
        </Card>
      ) : (
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Bubble
            icon={online ? CircleCheck : CloudOff}
            background={online ? colors.limeWash : colors.amberSoft}
            color={online ? colors.leaf : colors.amber}
          />
          <Col style={{ flex: 1 }}>
            <Text variant="heading">
              {!online
                ? 'No signal'
                : total === 0
                  ? 'Everything is synced'
                  : pending > 0
                    ? `${pending} waiting to upload`
                    : 'Uploaded'}
            </Text>
            <Text>
              {error && online
                ? error
                : lastSyncedAt
                  ? `Last synced ${formatRelative(lastSyncedAt)}`
                  : 'Entries stay safe on this phone until they sync.'}
            </Text>
          </Col>
          <Button
            compact
            tone="soft"
            icon={RefreshCw}
            accessibilityLabel="Sync now"
            disabled={!online || syncing}
            onPress={() => app.sync.syncNow()}
          />
        </Card>
      )}

      {attention.map((event) => (
        <Attention
          key={event.id}
          event={event}
          onLeave={() => app.events.leaveFlagged(event.id).then(() => app.sync.refreshCounts())}
        />
      ))}

      {waiting.length > 0 ? (
        <Card style={{ paddingVertical: 12 }}>
          <Text variant="eyebrow">Waiting</Text>
          {waiting.map((event) => (
            <ListItem
              key={event.id}
              icon={Clock}
              bubble={{ background: colors.canvas, color: colors.inkMuted }}
              title={describeEvent(event)}
              meta={`Queued ${formatRelative(event.recorded_at)}`}
            />
          ))}
        </Card>
      ) : null}

      {synced.length > 0 ? (
        <Card style={{ paddingVertical: 12 }}>
          <Text variant="eyebrow">Synced</Text>
          {synced.map((event) => (
            <ListItem
              key={event.id}
              icon={
                event.type === 'entry.corrected'
                  ? PenLine
                  : event.sync_state === 'flagged'
                    ? TriangleAlert
                    : CircleCheck
              }
              bubble={
                event.sync_state === 'flagged'
                  ? { background: colors.amberSoft, color: colors.amber }
                  : { background: colors.limeWash, color: colors.leaf }
              }
              title={describeEvent(event)}
              meta={`${event.sync_state === 'flagged' ? (event.resolution ? 'Left flagged' : 'Flagged, corrected') : 'Synced'}${event.synced_at ? ` ${formatRelative(event.synced_at)}` : ''}`}
            />
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}

function Attention({ event, onLeave }: { event: DomainEvent; onLeave: () => void }) {
  const rejected = event.sync_state === 'rejected';
  const message =
    event.flags[0]?.message ??
    (rejected ? 'The server could not accept this entry.' : 'Saved, but flagged for review.');

  return (
    <Card tone="amber" style={{ gap: 12 }}>
      <Row align="flex-start">
        <Bubble icon={TriangleAlert} background={colors.amberBubble} color={colors.amber} />
        <Col style={{ flex: 1 }}>
          <Text variant="heading">{describeEvent(event)}</Text>
          <Text color={colors.amberInk}>{message}</Text>
        </Col>
      </Row>
      <Row gap={8}>
        <Button
          compact
          icon={PenLine}
          label="Correct it"
          onPress={() =>
            router.push({ pathname: '/correct/[eventId]', params: { eventId: event.id } })
          }
          style={{ flex: 1 }}
        />
        {rejected ? null : (
          <Button
            compact
            tone="white"
            label="Leave flagged"
            onPress={onLeave}
            style={{ flex: 1 }}
          />
        )}
      </Row>
    </Card>
  );
}
