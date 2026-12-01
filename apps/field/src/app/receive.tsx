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

const NEW_LOT = '__new__';

export default function ReceiveScreen() {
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
    origins.find((o) => o.id === id)?.name ?? 'Unknown farm';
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
        `Received ${counted} ${commodity.unit}s`,
        target,
        `${batch.code} from ${originName(batch.origin_id)}${lot ? ' added to the lot' : ' started a new lot'}`,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      title={`Receive ${commodity.unit}s`}
      subtitle={`${actor?.site?.name ?? 'Collection point'} · ${formatDay(new Date())}`}
      stage={{ label: 'Aggregation · stage 4–5', icon: Warehouse }}
      footer={
        <Button
          icon={CircleCheck}
          label={batch ? `Receive ${counted} ${commodity.unit}s` : 'Choose a batch'}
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
              {batch?.code ?? 'No batch chosen'}
            </Text>
          }
          meta={
            batch
              ? `From ${originName(batch.origin_id)} · collected ${formatTime(batch.created_at)}`
              : 'Tap to choose an incoming batch'
          }
          onPress={() => setSheet('batch')}
          chevron
        />
        {batch ? (
          <>
            <Row gap={8}>
              <StatTile label="Farm says" value={declared} />
              <StatTile label="You counted" value={counted} tone="lime" />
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
        label="Adding to lot"
        icon={Layers}
        value={lot ? lot.code : `${nextLot ?? 'New lot'} · new lot`}
        meta={
          lot
            ? `${lot.quantity} ${commodity.unit}s · ${originName(lot.origin_id)}`
            : 'Starts a fresh lot at this collection point'
        }
        onPress={() => setSheet('lot')}
      />

      <Card style={{ paddingVertical: 12, gap: 4 }}>
        <Row justify="space-between">
          <Text variant="eyebrow">Custody</Text>
          {custody === 'identity_preserved' ? (
            <Pill
              label="Identity preserved"
              icon={Lock}
              background={colors.limeWash}
              color={colors.leaf}
            />
          ) : (
            <Pill
              label="Mixed farms"
              icon={Shuffle}
              background={colors.amberSoft}
              color={colors.amber}
            />
          )}
        </Row>
        <Text variant="caption">
          {custody === 'identity_preserved'
            ? `One farm only, so ${commodity.unit}s trace back to ${batch ? originName(batch.origin_id) : 'the farm'}.`
            : 'Farms are mixed in this lot. Each crate keeps the share that came from each farm.'}
        </Text>
      </Card>

      <Card style={{ paddingVertical: 8 }}>
        <Text variant="eyebrow" style={{ paddingTop: 6 }}>
          Handover
        </Text>
        <ListItem
          icon={Truck}
          title={driver ? `Driver: ${driver}` : 'Driver not recorded'}
          meta={
            vehicle
              ? `Van ${vehicle}${batch?.meta.left_farm_at ? ` · left farm ${formatTime(String(batch.meta.left_farm_at))}` : ''}`
              : 'Brought in by the farm'
          }
        />
        <ListItem
          icon={PenLine}
          title={signature ? 'Signed on screen' : 'Driver signs on screen'}
          meta={`Confirms ${counted} ${commodity.unit}s handed over`}
          onPress={() => setSheet('sign')}
          trailing={
            signature ? (
              <Pill label="Signed" background={colors.lime} color={colors.forest} />
            ) : (
              <Pill label="Sign" />
            )
          }
        />
      </Card>

      <PickerSheet
        visible={sheet === 'batch'}
        title="Incoming batch"
        selected={code}
        onSelect={setCode}
        onClose={() => setSheet(null)}
        options={incoming.map((b: Batch) => ({
          value: b.code,
          title: b.code,
          meta: `${b.quantity} ${commodity.unit}s · ${originName(b.origin_id)}`,
          icon: ScanLine,
        }))}
        empty="Nothing waiting. Collections recorded at farms show up here."
      />
      <PickerSheet
        visible={sheet === 'lot'}
        title="Which lot?"
        selected={lotCode}
        onSelect={setLotCode}
        onClose={() => setSheet(null)}
        options={[
          {
            value: NEW_LOT,
            title: `${nextLot ?? 'New'} · new lot`,
            meta: 'Start a fresh lot',
            icon: Layers,
          },
          ...lots.map((l) => ({
            value: l.code,
            title: l.code,
            meta: `${l.quantity} ${commodity.unit}s · ${originName(l.origin_id)}`,
            icon: Layers,
          })),
        ]}
      />
      <Sheet visible={sheet === 'sign'} title="Driver signature" onClose={() => setSheet(null)}>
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
  const diff = counted - declared;

  if (diff === 0) {
    return (
      <Row gap={6}>
        <CircleCheck size={16} color={colors.leaf} />
        <Text weight="semibold" color={colors.leaf}>
          Counts match
        </Text>
      </Row>
    );
  }

  return (
    <Row gap={6} align="flex-start">
      <CircleAlert size={16} color={colors.amber} />
      <Text weight="semibold" color={colors.amberInk} style={{ flex: 1 }}>
        {diff < 0
          ? `Short by ${-diff} ${unit}${diff === -1 ? '' : 's'}`
          : `${diff} more than the farm said`}
        . Your count is used and the difference is flagged for review.
      </Text>
    </Row>
  );
}
