import { router } from 'expo-router';
import { Bell, ChevronRight, CloudAlert, CloudCheck } from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSessionStore } from '@/auth/sessionStore';
import { actionFor, captureActions } from '@/features/captureActions';
import { useLocalQuery } from '@/FieldAppProvider';
import { formatDay, formatRelative, greeting } from '@/lib/format';
import { useSyncStatus } from '@/sync/useSyncStatus';
import { Bubble, Card, Col, Pill, PressableCard, Row, Text } from '@/ui/components';
import { colors, radii } from '@/ui/theme';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const actor = useSessionStore((state) => state.actor);
  const { pending, flagged, lastSyncedAt, online } = useSyncStatus();
  const { data: tasks = [] } = useLocalQuery((app) => app.tasks.open(), ['tasks']);
  const { data: inHand = 0 } = useLocalQuery(
    async (app) =>
      (await app.batches.totalOpenQuantity('lot')) +
      (await app.batches.totalOpenQuantity('graded')),
    ['batches'],
  );
  const initials = (actor?.name ?? '?')
    .replace(/[^A-Za-z ]/g, '')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const waiting = pending + flagged;

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <View
        style={{
          backgroundColor: colors.forest,
          paddingTop: insets.top + 18,
          paddingHorizontal: 20,
          paddingBottom: 110,
        }}
      >
        <Row justify="space-between">
          <Row>
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: radii.sm,
                backgroundColor: colors.lime,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text weight="extrabold">{initials}</Text>
            </View>
            <Col>
              <Text variant="caption" color={colors.onDarkMuted}>
                {formatDay(new Date())} · {actor?.site?.name.split(' ')[0] ?? actor?.tenant.name}
              </Text>
              <Text weight="extrabold" style={{ fontSize: 17 }} color={colors.white}>
                {greeting()}, {actor?.short_name ?? 'there'}
              </Text>
            </Col>
          </Row>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            style={{
              width: 44,
              height: 44,
              borderRadius: radii.sm,
              backgroundColor: 'rgba(255,255,255,0.08)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Bell size={20} color={colors.white} />
          </Pressable>
        </Row>
      </View>

      <ScrollView
        style={{ flex: 1, marginTop: -90 }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, gap: 12 }}
      >
        <Card style={{ flexDirection: 'row', paddingVertical: 16, paddingHorizontal: 8 }}>
          <Stat value={inHand} label="crates in" />
          <Stat value={tasks.length} label="tasks today" divided />
          <Stat value={waiting} label="to sync" warn={waiting > 0} />
        </Card>

        <Row justify="space-between" style={{ paddingHorizontal: 6, paddingTop: 6 }}>
          <Text variant="eyebrow">Today</Text>
          <Text variant="caption">In order</Text>
        </Row>

        {tasks.length === 0 ? (
          <Card tone="lime" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Bubble icon={CloudCheck} background={colors.lime} />
            <Text style={{ flex: 1 }} color={colors.limeInk}>
              Nothing assigned right now. Start any task below.
            </Text>
          </Card>
        ) : (
          tasks.map((task, index) => {
            const action = actionFor(task.kind);
            const next = index === 0;

            return (
              <PressableCard
                key={task.id}
                tone={next ? 'dark' : 'raised'}
                onPress={() => router.push(action.href(task.batch_code))}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
              >
                <Bubble icon={action.icon} background={next ? colors.lime : colors.canvas} />
                <Col style={{ flex: 1 }}>
                  <Text variant="heading" color={next ? colors.white : undefined}>
                    {task.title}
                  </Text>
                  {task.subtitle ? (
                    <Text color={next ? colors.onDarkMuted : undefined}>{task.subtitle}</Text>
                  ) : null}
                </Col>
                <Pill
                  label={next ? 'Next' : (task.due_label ?? 'Then')}
                  background={next ? colors.lime : colors.canvas}
                  color={next ? colors.forest : colors.inkMuted}
                />
              </PressableCard>
            );
          })
        )}

        {waiting > 0 ? (
          <PressableCard
            tone="amber"
            onPress={() => router.push('/sync')}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
          >
            <Bubble icon={CloudAlert} background={colors.amberBubble} color={colors.amber} />
            <Col style={{ flex: 1 }}>
              <Text variant="heading">
                {flagged > 0
                  ? `${flagged} ${flagged === 1 ? 'entry needs' : 'entries need'} you`
                  : `${pending} ${pending === 1 ? 'entry' : 'entries'} waiting to sync`}
              </Text>
              <Text>
                {lastSyncedAt
                  ? `Last synced ${formatRelative(lastSyncedAt)}`
                  : online
                    ? 'Syncing soon'
                    : 'Will sync when you have signal'}
              </Text>
            </Col>
            <ChevronRight size={20} color={colors.amber} />
          </PressableCard>
        ) : null}

        <Text variant="eyebrow" style={{ paddingHorizontal: 6, paddingTop: 10 }}>
          Record
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {captureActions.map((action) => (
            <PressableCard
              key={action.kind}
              onPress={() => router.push(action.href())}
              style={{ width: '48.5%', flexGrow: 1, gap: 12, minHeight: 104 }}
            >
              <Bubble
                icon={action.icon}
                background={colors.limeWash}
                color={colors.leaf}
                size={40}
              />
              <Text variant="heading" style={{ fontSize: 14 }}>
                {action.label}
              </Text>
            </PressableCard>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function Stat({
  value,
  label,
  divided,
  warn,
}: {
  value: number;
  label: string;
  divided?: boolean;
  warn?: boolean;
}) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        borderLeftWidth: divided ? 1 : 0,
        borderRightWidth: divided ? 1 : 0,
        borderColor: colors.mist,
      }}
    >
      <Text variant="stat" color={warn ? colors.amber : undefined}>
        {value}
      </Text>
      <Text variant="caption">{label}</Text>
    </View>
  );
}
