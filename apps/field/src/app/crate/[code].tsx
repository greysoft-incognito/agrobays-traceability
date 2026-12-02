import { router, useLocalSearchParams } from 'expo-router';
import {
  Award,
  Box,
  CircleHelp,
  HandCoins,
  History,
  Layers,
  MapPin,
  ScanLine,
  Sprout,
  Truck,
  type LucideIcon,
} from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import type { Batch, BatchKind } from '@/data/BatchRepository';
import { describeEvent } from '@/domain/describe';
import { useLocalQuery } from '@/FieldAppProvider';
import { useBuyers } from '@/features/useReference';
import { formatDay, formatRelative } from '@/lib/format';
import {
  Bubble,
  Button,
  Card,
  Col,
  ListItem,
  Notice,
  Row,
  Screen,
  Sheet,
  StatusChip,
  Text,
} from '@/ui/components';
import { colors, radii } from '@/ui/theme';

const kindLabels: Record<BatchKind, { label: string; icon: LucideIcon }> = {
  crate: { label: 'Crate', icon: Box },
  graded: { label: 'Graded', icon: Award },
  lot: { label: 'Lot', icon: Layers },
  harvest: { label: 'Harvest', icon: Sprout },
};

const custodyLabels = {
  identity_preserved: 'Identity preserved',
  segregated: 'Mixed farms, shares kept',
  mass_balance: 'Mass balance',
} as const;

export default function CrateScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const [historyOpen, setHistoryOpen] = useState(false);
  const { data: lineage, reload } = useLocalQuery(
    (app) => app.lineage.backward(code),
    ['batches', 'origins'],
    [code],
  );
  const { data: history = [] } = useLocalQuery(
    (app) => app.events.forBatch(code, 30),
    ['events'],
    [code],
  );
  const buyers = useBuyers();
  const crate = lineage?.steps[0]?.batch ?? null;
  const holder = typeof crate?.meta.holder === 'string' ? crate.meta.holder : null;
  const holderName = buyers.find((buyer) => buyer.id === holder)?.name ?? holder;

  if (lineage === null) {
    return (
      <Screen
        title={code}
        subtitle="Not on this phone yet"
        status={<StatusChip icon={ScanLine} label="Scanned" />}
      >
        <Notice icon={CircleHelp} tone="amber">
          This code isn’t in this phone’s records. If it was packed elsewhere, it will appear after
          the next sync.
        </Notice>
        <Button tone="soft" label="Try again" onPress={reload} />
      </Screen>
    );
  }

  const failedChecks = lineage?.steps.some((step) => step.batch.meta.hygiene_passed === false);

  return (
    <Screen
      title={code}
      subtitle={crate ? kindLabels[crate.kind].label : ' '}
      status={
        <StatusChip icon={ScanLine} label={`Scanned ${formatRelative(new Date().toISOString())}`} />
      }
      stage={
        crate
          ? {
              label: holder
                ? 'With buyer'
                : crate.status === 'dispatched'
                  ? 'Dispatched'
                  : `${crate.status === 'open' ? 'In stock' : 'Used'}`,
              icon: holder ? HandCoins : crate.status === 'dispatched' ? Truck : Box,
            }
          : undefined
      }
      footer={
        <Row gap={10}>
          <Button
            tone="soft"
            icon={History}
            label="History"
            onPress={() => setHistoryOpen(true)}
            style={{ flex: 1 }}
          />
          {crate?.kind === 'crate' && crate.status === 'dispatched' ? (
            <Button
              icon={HandCoins}
              label={holder ? 'Hand over again' : 'Hand to buyer'}
              onPress={() => router.push({ pathname: '/deliver', params: { add: code } })}
              style={{ flex: 1.4 }}
            />
          ) : (
            <Button
              icon={Truck}
              label="Add to dispatch"
              disabled={!crate || crate.kind !== 'crate' || crate.status !== 'open'}
              onPress={() => router.push({ pathname: '/dispatch', params: { add: code } })}
              style={{ flex: 1.4 }}
            />
          )}
        </Row>
      }
    >
      <Card style={{ gap: 14 }}>
        <Row justify="space-between">
          <Text variant="eyebrow">Where it came from</Text>
          <Text variant="caption">{lineage ? `${lineage.steps.length} steps` : ''}</Text>
        </Row>
        <View>
          {lineage?.steps.map((step, i) => (
            <JourneyStep
              key={step.batch.code}
              batch={step.batch}
              first={i === 0}
              last={i === lineage.steps.length - 1 && lineage.origins.length === 0}
            />
          ))}
          {lineage?.origins.map((origin, i) => (
            <Row
              key={origin.id}
              align="flex-start"
              style={{ paddingBottom: i === lineage.origins.length - 1 ? 0 : 14 }}
            >
              <Bubble icon={MapPin} size={36} background={colors.limeWash} color={colors.leaf} />
              <Col style={{ flex: 1, paddingTop: 2 }}>
                <Text variant="heading" style={{ fontSize: 14 }}>
                  {origin.name}
                </Text>
                <Text>
                  Origin {origin.code}
                  {origin.area_ha ? ` · ${origin.area_ha} ha` : ''}
                </Text>
              </Col>
            </Row>
          ))}
        </View>
        {lineage && !lineage.complete ? (
          <Text variant="caption">
            Earlier steps happened elsewhere and will show after the next sync.
          </Text>
        ) : null}
      </Card>

      {holderName ? (
        <Card tone="lime" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Bubble icon={HandCoins} background={colors.lime} />
          <Col style={{ flex: 1 }}>
            <Text variant="eyebrow" color={colors.limeInk}>
              Held by buyer
            </Text>
            <Text variant="heading">{holderName}</Text>
            {typeof crate?.meta.delivered_at === 'string' ? (
              <Text color={colors.limeInk}>Handed over {formatDay(crate.meta.delivered_at)}</Text>
            ) : null}
          </Col>
        </Card>
      ) : null}

      {crate ? (
        <Card style={{ flexDirection: 'row', gap: 8, padding: 10 }}>
          <Fact label="Custody" value={crate.custody ? custodyLabels[crate.custody] : 'Unknown'} />
          <Fact
            label="Checks"
            value={failedChecks ? 'Some failed' : 'All passing'}
            tone={failedChecks ? 'amber' : 'good'}
          />
        </Card>
      ) : null}

      <Sheet visible={historyOpen} title={`${code} history`} onClose={() => setHistoryOpen(false)}>
        {history.length === 0 ? (
          <Text style={{ padding: 12 }}>No entries recorded on this phone for this code.</Text>
        ) : null}
        {history.map((event) => (
          <ListItem
            key={event.id}
            icon={event.type === 'entry.corrected' ? History : Layers}
            title={event.type === 'entry.corrected' ? 'Correction saved' : describeEvent(event)}
            meta={`${formatDay(event.occurred_at)} · ${event.sync_state === 'accepted' ? 'synced' : event.sync_state}`}
            bubble={{ size: 36 }}
          />
        ))}
      </Sheet>
    </Screen>
  );
}

function JourneyStep({ batch, first, last }: { batch: Batch; first: boolean; last: boolean }) {
  const kind = kindLabels[batch.kind];
  const meta =
    batch.kind === 'crate'
      ? `Crate · Grade ${batch.grade ?? '—'}`
      : batch.kind === 'graded'
        ? `Graded ${batch.grade} · ${Number(batch.meta.initial_quantity ?? batch.quantity)} ${batch.unit}s`
        : batch.kind === 'lot'
          ? `Lot · ${batch.quantity} ${batch.unit}s`
          : `Harvest · ${batch.quantity} ${batch.unit}s · ${formatDay(batch.created_at)}`;

  return (
    <Row align="flex-start" style={{ paddingBottom: 14 }}>
      <View style={{ alignItems: 'center' }}>
        <Bubble
          icon={kind.icon}
          size={36}
          background={first ? colors.forest : colors.limeWash}
          color={first ? colors.lime : colors.leaf}
        />
        {!last ? (
          <View
            style={{
              position: 'absolute',
              top: 40,
              width: 2,
              height: 22,
              borderRadius: 1,
              backgroundColor: colors.mist,
            }}
          />
        ) : null}
      </View>
      <Col style={{ flex: 1, paddingTop: 2 }}>
        <Text mono weight="bold" style={{ fontSize: 14 }}>
          {batch.code}
        </Text>
        <Text>{meta}</Text>
      </Col>
    </Row>
  );
}

function Fact({
  label,
  value,
  tone = 'neutral',
}: {
  label: string;
  value: string;
  tone?: 'neutral' | 'good' | 'amber';
}) {
  const color = tone === 'good' ? colors.leaf : tone === 'amber' ? colors.amber : colors.ink;

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.canvas,
        borderRadius: radii.md,
        padding: 12,
        gap: 4,
      }}
    >
      <Text variant="eyebrow">{label}</Text>
      <Text weight="bold" style={{ fontSize: 14 }} color={color}>
        {value}
      </Text>
    </View>
  );
}
