import { useLocalSearchParams } from 'expo-router';
import {
  CircleAlert,
  CircleCheck,
  Layers,
  Lock,
  PenLine,
  ScanLine,
  Shuffle,
  Truck,
  Warehouse,
} from 'lucide-react-native';
import { useState } from 'react';

import { useSessionStore } from '@/auth/sessionStore';
import type { Batch } from '@/data/BatchRepository';
import type { CustodyModel } from '@/domain/events';
import { useFieldApp, useLocalQuery } from '@/FieldAppProvider';
import { useCommodity } from '@/features/useReference';
import { formatDay, formatTime } from '@/lib/format';
import { showSaved } from '@/lib/navigation';
import { useKeyedState } from '@/lib/useKeyedState';
import {
  Button,
  Card,
  ListItem,
  Pill,
  PickerSheet,
  Row,
  Screen,
  SelectCard,
  Sheet,
  SignaturePad,
  StatTile,
  Stepper,
  Text,
} from '@/ui/components';
import { colors } from '@/ui/theme';
import { useT } from '@/i18n/language';

const NEW_LOT = '__new__';

export default function ReceiveScreen() {
  const t = useT();
  const app = useFieldApp();
  const params = useLocalSearchParams<{ code?: string }>();
  const actor = useSessionStore((state) => state.actor);
  const commodity = useCommodity();
  const { data: incoming = [] } = useLocalQuery((a) => a.batches.open('harvest'), ['batches']);
  const { data: lots = [] } = useLocalQuery((a) => a.batches.open('lot'), ['batches']);
  const { data: origins = [] } = useLocalQuery((a) => a.origins.list(), ['origins']);
  const { data: nextLot } = useLocalQuery(async (a) => (await a.codes.peek('AG'))[0], ['codes']);
  const [picked, setCode] = useState<string | null>(null);
  const code = picked ?? params.code ?? incoming[0]?.code ?? null;
  const [lotCode, setLotCode] = useState<string>(NEW_LOT);
  const [signature, setSignature] = useState<string | null>(null);
  const [sheet, setSheet] = useState<'batch' | 'lot' | 'sign' | null>(null);
  const [busy, setBusy] = useState(false);
  const batch = incoming.find((b) => b.code === code) ?? null;
  const lot = lots.find((l) => l.code === lotCode) ?? null;
  const originName = (id: string | null) =>
    origins.find((o) => o.id === id)?.name ?? t.t('receive.unknownFarm');
  const declared = batch?.quantity ?? 0;
  const [counted, setCounted] = useKeyedState(declared, `${code}:${declared}`);
  const custody: CustodyModel =
    !lot || lot.origin_id === batch?.origin_id ? 'identity_preserved' : 'segregated';
  const driver = (batch?.meta.driver as string | undefined) ?? null;
  const vehicle = (batch?.meta.vehicle as string | undefined) ?? null;

  const receive = async () => {
    if (!batch) {
      return;
    }

    setBusy(true);

    try {
      const target = lot?.code ?? (await app.codes.next('AG'));

      await app.recorder.record('lot.received', {
        lot_code: target,
        new_lot: !lot,
        custody,
        inputs: [{ batch_code: batch.code, declared, counted }],
        handover: { driver, vehicle, signature },
      });
      showSaved(
        t.t('receive.saved', { count: counted, unit: commodity.unit }),
        target,
        t.t(lot ? 'receive.savedAdded' : 'receive.savedNew', {
          code: batch.code,
          origin: originName(batch.origin_id),
        }),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      title={t.t('receive.title', { unit: commodity.unit })}
      subtitle={`${actor?.site?.name ?? t.t('receive.collectionPoint')} · ${formatDay(new Date())}`}
      stage={{ label: t.t('stages.aggregation'), icon: Warehouse }}
      footer={
        <Button
          icon={CircleCheck}
          label={
            batch
              ? t.t('receive.receiveCount', { count: counted, unit: commodity.unit })
              : t.t('common.chooseBatch')
          }
          disabled={!batch || counted < 1}
          busy={busy}
          onPress={receive}
        />
      }
    >
      <Card style={{ gap: 12 }}>
        <ListItem
          icon={ScanLine}
          bubble={{ background: colors.forest, color: colors.lime, size: 44 }}
          title={
            <Text mono weight="bold" style={{ fontSize: 15 }}>
              {batch?.code ?? t.t('common.noBatch')}
            </Text>
          }
          meta={
            batch
              ? t.t('receive.fromCollected', {
                  origin: originName(batch.origin_id),
                  time: formatTime(batch.created_at),
                })
              : t.t('receive.tapToChoose')
          }
          onPress={() => setSheet('batch')}
          chevron
        />
        {batch ? (
          <>
            <Row gap={8}>
              <StatTile label={t.t('receive.farmSays')} value={declared} />
              <StatTile label={t.t('receive.youCounted')} value={counted} tone="lime" />
            </Row>
            <Stepper
              value={counted}
              onChange={setCounted}
              min={0}
              max={declared + 50}
              unitLabel={commodity.unit}
              size="medium"
            />
            <CountStatus declared={declared} counted={counted} unit={commodity.unit} />
          </>
        ) : null}
      </Card>

      <SelectCard
        label={t.t('receive.addingTo')}
        icon={Layers}
        value={lot ? lot.code : t.t('receive.newLotCode', { code: nextLot ?? '…' })}
        meta={
          lot
            ? t.t('receive.lotMeta', {
                count: lot.quantity,
                unit: commodity.unit,
                origin: originName(lot.origin_id),
              })
            : t.t('receive.freshLot')
        }
        onPress={() => setSheet('lot')}
      />

      <Card style={{ paddingVertical: 12, gap: 4 }}>
        <Row justify="space-between">
          <Text variant="eyebrow">Custody</Text>
          {custody === 'identity_preserved' ? (
            <Pill
              label={t.t('custody.identity')}
              icon={Lock}
              background={colors.limeWash}
              color={colors.leaf}
            />
          ) : (
            <Pill
              label={t.t('custody.mixed')}
              icon={Shuffle}
              background={colors.amberSoft}
              color={colors.amber}
            />
          )}
        </Row>
        <Text variant="caption">
          {custody === 'identity_preserved'
            ? t.t('receive.identityHint', {
                unit: commodity.unit,
                origin: batch ? originName(batch.origin_id) : t.t('receive.theFarm'),
              })
            : t.t('receive.mixedHint')}
        </Text>
      </Card>

      <Card style={{ paddingVertical: 8 }}>
        <Text variant="eyebrow" style={{ paddingTop: 6 }}>
          {t.t('receive.handover')}
        </Text>
        <ListItem
          icon={Truck}
          title={driver ? t.t('receive.driver', { name: driver }) : t.t('receive.noDriver')}
          meta={
            vehicle
              ? `${t.t('receive.van', { plate: vehicle })}${batch?.meta.left_farm_at ? ` · ${t.t('receive.leftFarm', { time: formatTime(String(batch.meta.left_farm_at)) })}` : ''}`
              : t.t('receive.broughtIn')
          }
        />
        <ListItem
          icon={PenLine}
          title={signature ? t.t('receive.signed') : t.t('receive.driverSigns')}
          meta={t.t('receive.confirms', { count: counted, unit: commodity.unit })}
          onPress={() => setSheet('sign')}
          trailing={
            signature ? (
              <Pill
                label={t.t('receive.signedPill')}
                background={colors.lime}
                color={colors.forest}
              />
            ) : (
              <Pill label={t.t('receive.sign')} />
            )
          }
        />
      </Card>

      <PickerSheet
        visible={sheet === 'batch'}
        title={t.t('receive.incoming')}
        selected={code}
        onSelect={setCode}
        onClose={() => setSheet(null)}
        options={incoming.map((b: Batch) => ({
          value: b.code,
          title: b.code,
          meta: t.t('receive.lotMeta', {
            count: b.quantity,
            unit: commodity.unit,
            origin: originName(b.origin_id),
          }),
          icon: ScanLine,
        }))}
        empty={t.t('receive.nothingWaiting')}
      />
      <PickerSheet
        visible={sheet === 'lot'}
        title={t.t('common.whichLot')}
        selected={lotCode}
        onSelect={setLotCode}
        onClose={() => setSheet(null)}
        options={[
          {
            value: NEW_LOT,
            title: t.t('receive.newLotCode', { code: nextLot ?? '…' }),
            meta: t.t('receive.startFresh'),
            icon: Layers,
          },
          ...lots.map((l) => ({
            value: l.code,
            title: l.code,
            meta: t.t('receive.lotMeta', {
              count: l.quantity,
              unit: commodity.unit,
              origin: originName(l.origin_id),
            }),
            icon: Layers,
          })),
        ]}
      />
      <Sheet
        visible={sheet === 'sign'}
        title={t.t('receive.signature')}
        onClose={() => setSheet(null)}
      >
        <SignaturePad
          onCancel={() => setSheet(null)}
          onDone={(path) => {
            setSignature(path);
            setSheet(null);
          }}
        />
      </Sheet>
    </Screen>
  );
}

function CountStatus({
  declared,
  counted,
  unit,
}: {
  declared: number;
  counted: number;
  unit: string;
}) {
  const t = useT();
  const diff = counted - declared;

  if (diff === 0) {
    return (
      <Row gap={6}>
        <CircleCheck size={16} color={colors.leaf} />
        <Text weight="semibold" color={colors.leaf}>
          {t.t('receive.match')}
        </Text>
      </Row>
    );
  }

  return (
    <Row gap={6} align="flex-start">
      <CircleAlert size={16} color={colors.amber} />
      <Text weight="semibold" color={colors.amberInk} style={{ flex: 1 }}>
        {diff < 0
          ? t.plural('receive.short', -diff, { unit })
          : t.t('receive.more', { count: diff })}
        . {t.t('receive.flagged')}
      </Text>
    </Row>
  );
}
