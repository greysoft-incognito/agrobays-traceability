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
import type { CustodyModel } from '@/domain/events';
import type { MessageKey } from '@/i18n/Translator';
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
import { useT } from '@/i18n/language';

const kindLabels: Record<BatchKind, { label: MessageKey; icon: LucideIcon }> = {
  crate: { label: 'crate.kinds.crate', icon: Box },
  graded: { label: 'crate.kinds.graded', icon: Award },
  lot: { label: 'crate.kinds.lot', icon: Layers },
  harvest: { label: 'crate.kinds.harvest', icon: Sprout },
};

const custodyLabels: Record<CustodyModel, MessageKey> = {
  identity_preserved: 'custody.identity',
  segregated: 'custody.segregated',
  mass_balance: 'custody.massBalance',
};

export default function CrateScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const t = useT();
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
        subtitle={t.t('crate.notHere')}
        status={<StatusChip icon={ScanLine} label={t.t('crate.scanned')} />}
      >
        <Notice icon={CircleHelp} tone="amber">
          {t.t('crate.notHereDetail')}
        </Notice>
        <Button tone="soft" label={t.t('common.tryAgain')} onPress={reload} />
      </Screen>
    );
  }

  const failedChecks = lineage?.steps.some((step) => step.batch.meta.hygiene_passed === false);

  return (
    <Screen
      title={code}
      subtitle={crate ? t.t(kindLabels[crate.kind].label) : ' '}
      status={
        <StatusChip
          icon={ScanLine}
          label={t.t('crate.scannedAt', { when: formatRelative(new Date().toISOString()) })}
        />
      }
      stage={
        crate
          ? {
              label: holder
                ? t.t('crate.withBuyer')
                : crate.status === 'dispatched'
                  ? t.t('crate.dispatched')
                  : crate.status === 'open'
                    ? t.t('crate.inStock')
                    : t.t('crate.used'),
              icon: holder ? HandCoins : crate.status === 'dispatched' ? Truck : Box,
            }
          : undefined
      }
      footer={
        <Row gap={10}>
          <Button
            tone="soft"
            icon={History}
            label={t.t('crate.history')}
            onPress={() => setHistoryOpen(true)}
            style={{ flex: 1 }}
          />
          {crate?.kind === 'crate' && crate.status === 'dispatched' ? (
            <Button
              icon={HandCoins}
              label={holder ? t.t('crate.handAgain') : t.t('crate.handToBuyer')}
              onPress={() => router.push({ pathname: '/deliver', params: { add: code } })}
              style={{ flex: 1.4 }}
            />
          ) : (
            <Button
              icon={Truck}
              label={t.t('crate.addToDispatch')}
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
          <Text variant="eyebrow">{t.t('crate.cameFrom')}</Text>
          <Text variant="caption">
            {lineage ? t.plural('crate.steps', lineage.steps.length) : ''}
          </Text>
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
                  {t.t('crate.origin', { code: origin.code })}
                  {origin.area_ha ? ` · ${origin.area_ha} ha` : ''}
                </Text>
              </Col>
            </Row>
          ))}
        </View>
        {lineage && !lineage.complete ? (
          <Text variant="caption">{t.t('crate.earlier')}</Text>
        ) : null}
      </Card>

      {holderName ? (
        <Card tone="lime" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Bubble icon={HandCoins} background={colors.lime} />
          <Col style={{ flex: 1 }}>
            <Text variant="eyebrow" color={colors.limeInk}>
              {t.t('crate.heldBy')}
            </Text>
            <Text variant="heading">{holderName}</Text>
            {typeof crate?.meta.delivered_at === 'string' ? (
              <Text color={colors.limeInk}>
                {t.t('crate.handedOver', { day: formatDay(crate.meta.delivered_at) })}
              </Text>
            ) : null}
          </Col>
        </Card>
      ) : null}

      {crate ? (
        <Card style={{ flexDirection: 'row', gap: 8, padding: 10 }}>
          <Fact
            label={t.t('crate.custody')}
            value={crate.custody ? t.t(custodyLabels[crate.custody]) : t.t('crate.unknown')}
          />
          <Fact
            label={t.t('crate.checks')}
            value={failedChecks ? t.t('crate.someFailed') : t.t('crate.allPassing')}
            tone={failedChecks ? 'amber' : 'good'}
          />
        </Card>
      ) : null}

      <Sheet
        visible={historyOpen}
        title={t.t('crate.historyTitle', { code })}
        onClose={() => setHistoryOpen(false)}
      >
        {history.length === 0 ? (
          <Text style={{ padding: 12 }}>{t.t('crate.noHistory')}</Text>
        ) : null}
        {history.map((event) => (
          <ListItem
            key={event.id}
            icon={event.type === 'entry.corrected' ? History : Layers}
            title={
              event.type === 'entry.corrected'
                ? t.t('crate.correctionSaved')
                : describeEvent(event, t)
            }
            meta={`${formatDay(event.occurred_at)} · ${t.t(`crate.syncStates.${event.sync_state}`)}`}
            bubble={{ size: 36 }}
          />
        ))}
      </Sheet>
    </Screen>
  );
}

function JourneyStep({ batch, first, last }: { batch: Batch; first: boolean; last: boolean }) {
  const t = useT();
  const kind = kindLabels[batch.kind];
  const grade = t.t('common.grade', { grade: batch.grade ?? '—' });
  const units = (count: number) => t.t('common.units', { count, unit: batch.unit });
  const meta =
    batch.kind === 'crate'
      ? `${t.t(kind.label)} · ${grade}`
      : batch.kind === 'graded'
        ? `${grade} · ${units(Number(batch.meta.initial_quantity ?? batch.quantity))}`
        : batch.kind === 'lot'
          ? `${t.t(kind.label)} · ${units(batch.quantity)}`
          : `${t.t(kind.label)} · ${units(batch.quantity)} · ${formatDay(batch.created_at)}`;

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
