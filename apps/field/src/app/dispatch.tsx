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
import { useT } from '@/i18n/language';

export default function DispatchScreen() {
  const app = useFieldApp();
  const t = useT();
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
      setNotice(t.t('dispatch.notStock', { code }));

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
        t.t('dispatch.saved', { count: scanned.length, unit: commodity.unit }),
        code,
        t.t('dispatch.savedDetail', { buyer: buyer.name }),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      title={t.t('actions.dispatch')}
      subtitle={
        buyer
          ? t.t('common.toBuyer', { buyer: buyer.name, day: formatDay(new Date()) })
          : t.t('common.chooseBuyer')
      }
      stage={{ label: t.t('stages.dispatch'), icon: Truck }}
      footer={
        <Row gap={10}>
          <Button
            tone="soft"
            icon={ScanLine}
            accessibilityLabel={t.t('dispatch.scan')}
            onPress={() => setSheet('scan')}
          />
          <Button
            icon={CircleCheck}
            label={t.t('dispatch.send', { count: scanned.length, unit: commodity.unit })}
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
          <Text variant="eyebrow">{t.t('dispatch.onVan', { unit: commodity.unit })}</Text>
          {total > 0 && scanned.length === total ? (
            <Pill
              label={t.t('dispatch.allIn')}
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
            ? `${scanned[0]}${scanned.length > 1 ? ` – ${scanned[scanned.length - 1]}` : ''}${sources.length ? ` ${t.t('dispatch.from', { sources: sources.join(', ') })}` : ''}`
            : t.t('dispatch.scanEach')}
        </Text>
        <Row gap={8}>
          <Button
            compact
            tone="lime"
            icon={ScanLine}
            label={t.t('dispatch.scan')}
            onPress={() => setSheet('scan')}
            style={{ flex: 1 }}
          />
          <Button
            compact
            tone="soft"
            icon={ListChecks}
            label={t.t('dispatch.addAll')}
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
          title={
            vehicle ? t.t('receive.van', { plate: vehicle.plate }) : t.t('dispatch.chooseVehicle')
          }
          meta={vehicle ? t.t('dispatch.driver', { name: vehicle.driver }) : t.t('common.optional')}
          onPress={() => setSheet('vehicle')}
        />
        <Choice
          icon={Store}
          title={buyer?.name ?? t.t('common.chooseBuyer')}
          meta={
            buyer
              ? `${buyer.kind}${buyer.verified ? ` · ${t.t('dispatch.verifiedActor')}` : ''}`
              : t.t('common.required')
          }
          onPress={() => setSheet('buyer')}
          trailing={buyer?.verified ? <BadgeCheck size={20} color={colors.leaf} /> : null}
        />
      </Card>

      <Card tone="dark" style={{ gap: 10 }}>
        <Text variant="eyebrow" color={colors.onDarkMuted}>
          {t.t('dispatch.atHub')}
        </Text>
        <Row align="flex-start">
          <Bubble icon={KeyRound} background={colors.lime} />
          <Col style={{ flex: 1 }}>
            <Text variant="heading" color={colors.white}>
              {t.t('dispatch.hubConfirms')}
            </Text>
            <Text color={colors.onDarkMuted}>{t.t('dispatch.hubDetail')}</Text>
          </Col>
        </Row>
      </Card>

      <Sheet
        visible={sheet === 'scan'}
        title={t.t('dispatch.scannedOf', { done: scanned.length, total })}
        onClose={() => setSheet(null)}
        footer={<Button label={t.t('common.done')} onPress={() => setSheet(null)} />}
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
        title={t.t('common.buyer')}
        selected={buyerId}
        onSelect={setBuyerId}
        onClose={() => setSheet(null)}
        options={buyers.map((b) => ({ value: b.id, title: b.name, meta: b.kind, icon: Store }))}
      />
      <PickerSheet
        visible={sheet === 'vehicle'}
        title={t.t('dispatch.vehicle')}
        selected={vehicleId}
        onSelect={setVehicleId}
        onClose={() => setSheet(null)}
        options={vehicles.map((v) => ({
          value: v.id,
          title: v.plate,
          meta: t.t('dispatch.driver', { name: v.driver }),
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
  const t = useT();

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
      <Button compact tone="soft" label={t.t('common.change')} onPress={onPress} />
    </Row>
  );
}
