import { useLocalSearchParams } from 'expo-router';
import {
  BadgeCheck,
  Box,
  CircleCheck,
  CircleHelp,
  HandCoins,
  ScanLine,
  Store,
  Trash2,
  Truck,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import type { FieldApp } from '@/FieldApp';
import { useFieldApp, useLocalQuery } from '@/FieldAppProvider';
import { Scanner } from '@/features/scanner/Scanner';
import { useBuyers, useCommodity } from '@/features/useReference';
import { formatDay } from '@/lib/format';
import { showSaved } from '@/lib/navigation';
import {
  Bubble,
  Button,
  Card,
  Col,
  Notice,
  PickerSheet,
  Pill,
  Row,
  Screen,
  Sheet,
  Text,
} from '@/ui/components';
import { colors, radii } from '@/ui/theme';

/** A crate scanned for handover, with what this phone knows about it. */
type Handover = {
  code: string;
  known: boolean;
  dispatchCode: string | null;
  dispatchBuyer: string | null;
  holder: string | null;
};

async function lookUp(app: FieldApp, code: string): Promise<Handover[]> {
  if (code.startsWith('DS-')) {
    const dispatch = await app.events.latestFor('dispatch.sent', code);

    if (!dispatch || dispatch.payload.dispatch_code !== code) {
      return [];
    }

    return Promise.all(dispatch.payload.crate_codes.map((crate) => lookUpCrate(app, crate)));
  }

  return [await lookUpCrate(app, code)];
}

async function lookUpCrate(app: FieldApp, code: string): Promise<Handover> {
  const crate = await app.batches.find(code);
  const dispatch = await app.events.latestFor('dispatch.sent', code);

  return {
    code,
    known: crate !== null,
    dispatchCode: dispatch?.payload.dispatch_code ?? null,
    dispatchBuyer: dispatch?.payload.buyer_id ?? null,
    holder: typeof crate?.meta.holder === 'string' ? crate.meta.holder : null,
  };
}

export default function DeliverScreen() {
  const app = useFieldApp();
  const params = useLocalSearchParams<{ add?: string }>();
  const commodity = useCommodity();
  const buyers = useBuyers();
  const { data: opened = [] } = useLocalQuery(
    (a) => (params.add ? lookUp(a, params.add) : Promise.resolve([])),
    ['batches'],
    [params.add],
  );
  const [scanned, setScanned] = useState<Handover[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const crates = useMemo(() => {
    const seen = new Set(removed);

    return [...opened, ...scanned].filter((crate) => {
      if (seen.has(crate.code)) {
        return false;
      }

      seen.add(crate.code);

      return true;
    });
  }, [opened, scanned, removed]);
  const [pickedBuyer, setBuyerId] = useState<string | null>(null);
  const [sheet, setSheet] = useState<'scan' | 'buyer' | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const suggested = crates.find((crate) => crate.dispatchBuyer)?.dispatchBuyer ?? null;
  const buyerId = pickedBuyer ?? suggested ?? buyers[0]?.id ?? null;
  const buyer = buyers.find((b) => b.id === buyerId) ?? null;
  const unknown = crates.filter((crate) => !crate.known).length;
  const elsewhere = crates.filter(
    (crate) => crate.dispatchBuyer !== null && crate.dispatchBuyer !== buyerId,
  ).length;
  const dispatches = Array.from(
    new Set(crates.map((crate) => crate.dispatchCode).filter(Boolean)),
  ) as string[];

  const add = async (code: string) => {
    const found = await lookUp(app, code);

    if (found.length === 0) {
      setNotice(`${code} isn't a dispatch on this phone. Scan the crates one by one instead.`);

      return;
    }

    const handedOver = found.filter((crate) => crate.holder !== null);

    setNotice(
      handedOver.length === found.length && found.length === 1
        ? `${code} was already handed to ${handedOver[0].holder}. Saving again moves it to this buyer.`
        : null,
    );
    const codes = new Set(found.map((crate) => crate.code));

    setRemoved((current) => current.filter((code) => !codes.has(code)));
    setScanned((current) => [...current.filter((crate) => !codes.has(crate.code)), ...found]);
  };

  const remove = (code: string) => setRemoved((current) => [...current, code]);

  const save = async () => {
    if (!buyer || crates.length === 0) {
      return;
    }

    setBusy(true);

    try {
      const receivedAt = new Date().toISOString();

      for (const crate of crates) {
        await app.recorder.record('crate.assigned', {
          crate_code: crate.code,
          buyer_id: buyer.id,
          received_at: receivedAt,
        });
      }

      showSaved(
        `${crates.length} ${commodity.unit}${crates.length === 1 ? '' : 's'} handed over`,
        crates.length === 1 ? crates[0].code : undefined,
        `${buyer.name} now holds ${crates.length === 1 ? 'this crate' : 'these crates'}. A scan of any of them shows the buyer.`,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      title="Hand over to buyer"
      subtitle={buyer ? `To ${buyer.name} · ${formatDay(new Date())}` : 'Choose the buyer'}
      stage={{ label: 'Buyer · stage 9', icon: HandCoins }}
      footer={
        <Row gap={10}>
          <Button
            tone="soft"
            icon={ScanLine}
            accessibilityLabel="Scan crates"
            onPress={() => setSheet('scan')}
          />
          <Button
            icon={CircleCheck}
            label={`Hand over ${crates.length} ${commodity.unit}${crates.length === 1 ? '' : 's'}`}
            disabled={crates.length === 0 || !buyer}
            busy={busy}
            onPress={save}
            style={{ flex: 1 }}
          />
        </Row>
      }
    >
      <Card tone="dark" style={{ gap: 14 }}>
        <Row justify="space-between">
          <Text variant="eyebrow" color={colors.onDarkMuted}>
            Receiving buyer
          </Text>
          {buyer?.verified ? (
            <Pill
              label="Verified"
              icon={BadgeCheck}
              background={colors.lime}
              color={colors.forest}
            />
          ) : null}
        </Row>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Change buyer"
          onPress={() => setSheet('buyer')}
        >
          <Row align="center">
            <Bubble icon={Store} size={52} background={colors.lime} />
            <Col style={{ flex: 1 }}>
              <Text variant="heading" style={{ fontSize: 19 }} color={colors.white}>
                {buyer?.name ?? 'Choose the buyer'}
              </Text>
              <Text color={colors.onDarkMuted}>
                {buyer
                  ? suggested === buyer.id
                    ? `From dispatch ${dispatches[0] ?? ''}`.trim()
                    : buyer.kind
                  : 'Required'}
              </Text>
            </Col>
            <Text weight="bold" color={colors.lime}>
              Change
            </Text>
          </Row>
        </Pressable>
      </Card>

      <Card style={{ gap: 12 }}>
        <Row justify="space-between">
          <Text variant="eyebrow">{commodity.unit}s handed over</Text>
          {dispatches.length > 0 ? <Pill label={dispatches.join(', ')} icon={Truck} /> : null}
        </Row>
        <Row align="baseline" gap={6}>
          <Text style={{ fontSize: 48, lineHeight: 52, letterSpacing: -1.4 }} weight="extrabold">
            {crates.length}
          </Text>
          <Text weight="bold" style={{ fontSize: 18 }}>
            {commodity.unit}
            {crates.length === 1 ? '' : 's'}
          </Text>
        </Row>
        <Text variant="caption">
          Scan each crate the buyer takes, or scan the dispatch slip to add the whole van.
        </Text>
        <Button
          compact
          tone="lime"
          icon={ScanLine}
          label="Scan crates or slip"
          onPress={() => setSheet('scan')}
        />
      </Card>

      {notice ? (
        <Notice icon={ScanLine} tone="amber">
          {notice}
        </Notice>
      ) : null}

      {elsewhere > 0 ? (
        <Notice icon={CircleHelp} tone="amber">
          {elsewhere} {elsewhere === 1 ? 'crate was' : 'crates were'} dispatched to another buyer.
          They will still be handed to {buyer?.name ?? 'this buyer'}.
        </Notice>
      ) : null}

      {crates.length > 0 ? (
        <Card style={{ paddingVertical: 6 }}>
          {crates.map((crate, index) => (
            <Row
              key={crate.code}
              style={{
                minHeight: 56,
                borderTopWidth: index === 0 ? 0 : 1,
                borderColor: colors.mist,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: radii.sm,
                  backgroundColor: crate.known ? colors.limeWash : colors.amberSoft,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Box size={18} color={crate.known ? colors.leaf : colors.amber} />
              </View>
              <Col style={{ flex: 1 }}>
                <Text mono weight="bold" style={{ fontSize: 14 }}>
                  {crate.code}
                </Text>
                <Text variant="caption">
                  {crate.known
                    ? crate.dispatchCode
                      ? `On ${crate.dispatchCode}`
                      : 'In stock here'
                    : 'Not on this phone, checked on sync'}
                </Text>
              </Col>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove ${crate.code}`}
                onPress={() => remove(crate.code)}
                hitSlop={8}
                style={{ padding: 8 }}
              >
                <Trash2 size={18} color={colors.inkFaint} />
              </Pressable>
            </Row>
          ))}
        </Card>
      ) : null}

      {unknown > 0 ? (
        <Text variant="caption" style={{ paddingHorizontal: 6 }}>
          Crates packed on another phone are saved too. The server flags any code it doesn’t know.
        </Text>
      ) : null}

      <Sheet
        visible={sheet === 'scan'}
        title={`${crates.length} scanned`}
        onClose={() => setSheet(null)}
        footer={<Button label="Done" onPress={() => setSheet(null)} />}
      >
        <Scanner onCode={(code) => void add(code)} height={300} />
        {notice ? (
          <Text variant="caption" color={colors.amber}>
            {notice}
          </Text>
        ) : null}
      </Sheet>
      <PickerSheet
        visible={sheet === 'buyer'}
        title="Buyer"
        selected={buyerId}
        onSelect={setBuyerId}
        onClose={() => setSheet(null)}
        options={buyers.map((b) => ({
          value: b.id,
          title: b.name,
          meta: `${b.kind}${b.verified ? ' · verified' : ''}`,
          icon: Store,
        }))}
        empty="No buyers on this phone yet. Sync to download them."
      />
    </Screen>
  );
}
