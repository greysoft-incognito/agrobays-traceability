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
import { useT } from '@/i18n/language';

export default function SyncScreen() {
  const app = useFieldApp();
  const t = useT();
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
      title={t.t('sync.title')}
      subtitle={[
        t.t('sync.waitingCount', { count: pending }),
        attention.length ? t.plural('sync.needYou', attention.length) : null,
      ]
        .filter(Boolean)
        .join(' · ')}
      stage={{ label: t.t('tabs.sync'), icon: CloudUpload }}
      status={
        online ? (
          <StatusChip icon={RefreshCw} label={syncing ? t.t('sync.syncing') : t.t('sync.online')} />
        ) : (
          <StatusChip tone="warn" icon={CloudOff} label={t.t('sync.offline')} />
        )
      }
    >
      {syncing && progress ? (
        <Card style={{ gap: 10 }}>
          <Row justify="space-between">
            <Text variant="heading">{t.t('sync.uploading')}</Text>
            <Text>{t.t('common.xOfY', { done: progress.done, total: progress.total })}</Text>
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
                ? t.t('sync.noSignal')
                : total === 0
                  ? t.t('sync.allSynced')
                  : pending > 0
                    ? t.t('sync.waitingUpload', { count: pending })
                    : t.t('sync.uploaded')}
            </Text>
            <Text>
              {error && online
                ? error
                : lastSyncedAt
                  ? t.t('sync.lastSynced', { when: formatRelative(lastSyncedAt) })
                  : t.t('sync.staySafe')}
            </Text>
          </Col>
          <Button
            compact
            tone="soft"
            icon={RefreshCw}
            accessibilityLabel={t.t('sync.syncNow')}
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
          <Text variant="eyebrow">{t.t('sync.waiting')}</Text>
          {waiting.map((event) => (
            <ListItem
              key={event.id}
              icon={Clock}
              bubble={{ background: colors.canvas, color: colors.inkMuted }}
              title={describeEvent(event)}
              meta={t.t('sync.queuedAt', { when: formatRelative(event.recorded_at) })}
            />
          ))}
        </Card>
      ) : null}

      {synced.length > 0 ? (
        <Card style={{ paddingVertical: 12 }}>
          <Text variant="eyebrow">{t.t('sync.synced')}</Text>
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
              meta={`${event.sync_state === 'flagged' ? (event.resolution ? t.t('sync.leftFlagged') : t.t('sync.flaggedCorrected')) : t.t('sync.synced')}${event.synced_at ? ` ${formatRelative(event.synced_at)}` : ''}`}
            />
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}

function Attention({ event, onLeave }: { event: DomainEvent; onLeave: () => void }) {
  const t = useT();
  const rejected = event.sync_state === 'rejected';
  const message =
    event.flags[0]?.message ?? (rejected ? t.t('sync.rejected') : t.t('sync.flagged'));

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
          label={t.t('sync.correct')}
          onPress={() =>
            router.push({ pathname: '/correct/[eventId]', params: { eventId: event.id } })
          }
          style={{ flex: 1 }}
        />
        {rejected ? null : (
          <Button
            compact
            tone="white"
            label={t.t('sync.leaveFlagged')}
            onPress={onLeave}
            style={{ flex: 1 }}
          />
        )}
      </Row>
    </Card>
  );
}
