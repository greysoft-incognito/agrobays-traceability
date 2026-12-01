import { useLocalSearchParams } from 'expo-router';
import {
  BadgeCheck,
  CircleCheck,
  KeyRound,
  ListChecks,
  ScanLine,
  Store,
  Truck,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { useFieldApp, useLocalQuery } from '@/FieldAppProvider';
import { Scanner } from '@/features/scanner/Scanner';
import { useBuyers, useCommodity, useVehicles } from '@/features/useReference';
import { formatDay } from '@/lib/format';
import { showSaved } from '@/lib/navigation';
import {
  Bubble,
  Button,
  Card,
  Col,
  Notice,
  Pill,
  PickerSheet,
  Row,
  Screen,
  Sheet,
  Text,
} from '@/ui/components';
import { colors, radii } from '@/ui/theme';

export default function DispatchScreen() {
  const app = useFieldApp();
  const params = useLocalSearchParams<{ add?: string }>();
  const commodity = useCommodity();
  const buyers = useBuyers();
  const vehicles = useVehicles();
  const { data: stock = [] } = useLocalQuery((a) => a.batches.open('crate', 500), ['batches']);
  const [scanned, setScanned] = useState<string[]>(params.add ? [params.add] : []);
  const [pickedBuyer, setBuyerId] = useState<string | null>(null);
  const [pickedVehicle, setVehicleId] = useState<string | null>(null);
  const buyerId = pickedBuyer ?? buyers[0]?.id ?? null;
  const vehicleId = pickedVehicle ?? vehicles[0]?.id ?? null;
  const [sheet, setSheet] = useState<'scan' | 'buyer' | 'vehicle' | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const stockCodes = useMemo(() => new Set(stock.map((c) => c.code)), [stock]);
  const buyer = buyers.find((b) => b.id === buyerId) ?? null;
  const vehicle = vehicles.find((v) => v.id === vehicleId) ?? null;
  const total = stock.length;
  const progress = total > 0 ? Math.min(1, scanned.length / total) : 0;
  const sources = Array.from(
    new Set(stock.filter((c) => scanned.includes(c.code)).map((c) => c.parents[0])),
  ).filter(Boolean);

  const add = (code: string) => {
    if (!stockCodes.has(code)) {
      setNotice(`${code} isn't packed stock at this site, so it can't go on the van.`);

      return;
    }

    setNotice(null);
    setScanned((current) => (current.includes(code) ? current : [...current, code]));
  };

  const send = async () => {
    if (!buyer) {
      return;
    }

    setBusy(true);

    try {
      const code = await app.codes.next('DS');

      await app.recorder.record('dispatch.sent', {
        dispatch_code: code,
        crate_codes: scanned,
        buyer_id: buyer.id,
        vehicle: vehicle?.plate ?? null,
        driver: vehicle?.driver ?? null,
      });
      showSaved(
        `${scanned.length} ${commodity.unit}s sent`,
        code,
        `To ${buyer.name}. Show this code at the hub.`,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      title="Dispatch"
      subtitle={buyer ? `To ${buyer.name} · ${formatDay(new Date())}` : 'Choose the buyer'}
      stage={{ label: 'Distribution · stage 8', icon: Truck }}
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
            label={`Send ${scanned.length} ${commodity.unit}s`}
            disabled={scanned.length === 0 || !buyer}
            busy={busy}
            onPress={send}
            style={{ flex: 1 }}
          />
        </Row>
      }
    >
      <Card style={{ gap: 12 }}>
        <Row justify="space-between">
          <Text variant="eyebrow">{commodity.unit}s scanned onto van</Text>
          {total > 0 && scanned.length === total ? (
            <Pill
              label="All in"
              icon={CircleCheck}
              background={colors.lime}
              color={colors.forest}
            />
          ) : null}
        </Row>
        <Row align="baseline" gap={6}>
          <Text style={{ fontSize: 48, lineHeight: 52, letterSpacing: -1.4 }} weight="extrabold">
            {scanned.length}
          </Text>
          <Text weight="bold" style={{ fontSize: 18 }}>
            / {total}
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
            style={{ width: `${progress * 100}%`, height: '100%' }}
          />
        </View>
        <Text variant="caption">
          {scanned.length
            ? `${scanned[0]}${scanned.length > 1 ? ` – ${scanned[scanned.length - 1]}` : ''}${sources.length ? ` from ${sources.join(', ')}` : ''}`
            : 'Scan each crate as it goes on the van.'}
        </Text>
        <Row gap={8}>
          <Button
            compact
            tone="lime"
            icon={ScanLine}
            label="Scan crates"
            onPress={() => setSheet('scan')}
            style={{ flex: 1 }}
          />
          <Button
            compact
            tone="soft"
            icon={ListChecks}
            label="Add all in stock"
            disabled={total === 0}
            onPress={() => setScanned(stock.map((c) => c.code))}
            style={{ flex: 1 }}
          />
        </Row>
      </Card>

      {notice ? (
        <Notice icon={ScanLine} tone="amber">
          {notice}
        </Notice>
      ) : null}

      <Card style={{ paddingVertical: 8 }}>
        <Choice
          icon={Truck}
          title={vehicle ? `Van ${vehicle.plate}` : 'Choose a vehicle'}
          meta={vehicle ? `Driver ${vehicle.driver}` : 'Optional'}
          onPress={() => setSheet('vehicle')}
        />
        <Choice
          icon={Store}
          title={buyer?.name ?? 'Choose the buyer'}
          meta={buyer ? `${buyer.kind}${buyer.verified ? ' · verified actor' : ''}` : 'Required'}
          onPress={() => setSheet('buyer')}
          trailing={buyer?.verified ? <BadgeCheck size={20} color={colors.leaf} /> : null}
        />
      </Card>

      <Card tone="dark" style={{ gap: 10 }}>
        <Text variant="eyebrow" color={colors.onDarkMuted}>
          At the hub
        </Text>
        <Row align="flex-start">
          <Bubble icon={KeyRound} background={colors.lime} />
          <Col style={{ flex: 1 }}>
            <Text variant="heading" color={colors.white}>
              Hub confirms with a code
            </Text>
            <Text color={colors.onDarkMuted}>
              They scan the van’s slip and enter crates received. Any shortfall is flagged, not
              blocked.
            </Text>
          </Col>
        </Row>
      </Card>

      <Sheet
        visible={sheet === 'scan'}
        title={`Scanned ${scanned.length} of ${total}`}
        onClose={() => setSheet(null)}
        footer={<Button label="Done" onPress={() => setSheet(null)} />}
      >
        <Scanner onCode={add} height={300} />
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
        options={buyers.map((b) => ({ value: b.id, title: b.name, meta: b.kind, icon: Store }))}
      />
      <PickerSheet
        visible={sheet === 'vehicle'}
        title="Vehicle"
        selected={vehicleId}
        onSelect={setVehicleId}
        onClose={() => setSheet(null)}
        options={vehicles.map((v) => ({
          value: v.id,
          title: v.plate,
          meta: `Driver ${v.driver}`,
          icon: Truck,
        }))}
      />
    </Screen>
  );
}

function Choice({
  icon,
  title,
  meta,
  onPress,
  trailing,
}: {
  icon: typeof Truck;
  title: string;
  meta: string;
  onPress: () => void;
  trailing?: React.ReactNode;
}) {
  return (
    <Row style={{ minHeight: 60 }}>
      <Bubble icon={icon} size={40} />
      <Col style={{ flex: 1 }}>
        <Text weight="bold" style={{ fontSize: 14 }} onPress={onPress}>
          {title}
        </Text>
        <Text variant="caption">{meta}</Text>
      </Col>
      {trailing}
      <Button compact tone="soft" label="Change" onPress={onPress} />
    </Row>
  );
}
