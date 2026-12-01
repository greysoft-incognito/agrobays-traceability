import { useLocalSearchParams } from 'expo-router';
import {
  CircleAlert,
  CircleCheck,
  Layers,
  Package,
  Printer,
  ShieldCheck,
} from 'lucide-react-native';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';

import { useFieldApp, useLocalQuery } from '@/FieldAppProvider';
import { QueuePreview } from '@/features/QueuePreview';
import { useCommodity } from '@/features/useReference';
import { LabelPrinter, type CrateLabel } from '@/labels/LabelPrinter';
import { formatDay } from '@/lib/format';
import { showSaved } from '@/lib/navigation';
import { useKeyedState } from '@/lib/useKeyedState';
import {
  Button,
  Card,
  Col,
  ListItem,
  Notice,
  PickerSheet,
  QrCode,
  Row,
  Screen,
  Stepper,
  Text,
} from '@/ui/components';
import { colors, radii } from '@/ui/theme';
import { useT } from '@/i18n/language';

export default function PackScreen() {
  const t = useT();
  const app = useFieldApp();
  const params = useLocalSearchParams<{ code?: string }>();
  const commodity = useCommodity();
  const { data: graded = [] } = useLocalQuery(
    async (a) =>
      (await a.batches.open('graded')).filter((b) => b.grade === (commodity.grades[0] ?? 'A')),
    ['batches'],
    [commodity.grades[0]],
  );
  const [picked, setCode] = useState<string | null>(null);
  const code = picked ?? params.code ?? graded[0]?.code ?? null;
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState<'pack' | 'print' | null>(null);
  const source = graded.find((b) => b.code === code) ?? null;
  const [count, setCount] = useKeyedState(source?.quantity ?? 0, `${code}:${source?.quantity}`);
  const { data: preview = [] } = useLocalQuery(
    (a) => (count > 0 ? a.codes.peek('AB', count) : Promise.resolve([])),
    ['codes'],
    [count],
  );
  const { data: left = 0 } = useLocalQuery((a) => a.codes.remaining('AB'), ['codes']);
  const collected = source ? formatDay(String(source.meta.collected_at ?? source.created_at)) : '';
  const over = source ? count - source.quantity : 0;

  const pack = async (andPrint: boolean) => {
    if (!source) {
      return;
    }

    setBusy(andPrint ? 'print' : 'pack');

    try {
      const codes = await app.codes.take('AB', count);

      await app.recorder.record('crates.packed', {
        source_code: source.code,
        crate_codes: codes,
        quantity: count,
      });

      if (andPrint) {
        const labels: CrateLabel[] = codes.map((c) => ({
          code: c,
          title: t.t('pack.labelTitle', {
            name: commodity.name,
            grade: source.grade ?? '',
            pieces: commodity.pieces_per_unit,
          }),
          detail: t.t('pack.labelDetail', { day: formatDay(new Date()) }),
        }));

        await LabelPrinter.print(labels).catch(() => undefined);
        await app.recorder.record('labels.printed', { crate_codes: codes });
      }

      showSaved(
        t.t('pack.saved', { count, unit: commodity.unit }),
        `${codes[0]} – ${codes[codes.length - 1]}`,
        andPrint ? t.t('pack.printed') : t.t('pack.printLater'),
      );
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen
      title={t.t('actions.pack')}
      subtitle={
        source
          ? `${source.code} · ${t.t('common.grade', { grade: source.grade ?? '' })} · ${t.t('common.units', { count: source.quantity, unit: commodity.unit })}`
          : t.t('pack.chooseGraded')
      }
      stage={{ label: t.t('stages.pack'), icon: Package }}
      footer={
        <Row gap={10}>
          <Button
            tone="soft"
            icon={Printer}
            label={t.t('pack.print', { count })}
            disabled={!source || count < 1 || count > left || busy !== null}
            busy={busy === 'print'}
            onPress={() => pack(true)}
            style={{ flex: 1 }}
          />
          <Button
            icon={CircleCheck}
            label={t.t('pack.confirm')}
            disabled={!source || count < 1 || count > left || busy !== null}
            busy={busy === 'pack'}
            onPress={() => pack(false)}
            style={{ flex: 1.4 }}
          />
        </Row>
      }
    >
      <Card padded={false} style={{ overflow: 'hidden' }}>
        <LinearGradient
          colors={[colors.lime, colors.limeDeep]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            padding: 18,
            flexDirection: 'row',
            gap: 16,
            alignItems: 'center',
            borderTopLeftRadius: radii.card,
            borderTopRightRadius: radii.card,
          }}
        >
          <QrCode value={LabelPrinter.payload(preview[0] ?? 'AB-0000')} size={92} />
          <Col gap={4}>
            <Text variant="eyebrow" color={colors.limeInk}>
              {t.t('pack.preview')}
            </Text>
            <Text mono weight="bold" style={{ fontSize: 26, lineHeight: 30 }}>
              {preview[0] ?? '—'}
            </Text>
            <Text weight="semibold">
              {t.t('pack.labelTitle', {
                name: commodity.name,
                grade: source?.grade ?? commodity.grades[0] ?? '',
                pieces: commodity.pieces_per_unit,
              })}
            </Text>
            <Text variant="caption" color={colors.limeInk}>
              {collected ? t.t('pack.collectedTrace', { day: collected }) : t.t('pack.scanToTrace')}
            </Text>
          </Col>
        </LinearGradient>
        <Row gap={10} style={{ padding: 14, paddingHorizontal: 16 }} align="flex-start">
          <ShieldCheck size={16} color={colors.leaf} />
          <Text variant="caption" style={{ flex: 1 }}>
            <Text mono variant="caption" color={colors.ink}>
              {preview.length ? `${preview[0]} – ${preview[preview.length - 1]}` : '—'}
            </Text>{' '}
            {t.t('pack.reserved', { count: left })}
          </Text>
        </Row>
      </Card>

      <Card padded={false} style={{ paddingHorizontal: 16 }}>
        <ListItem
          icon={Layers}
          bubble={{ background: colors.forest, color: colors.lime, size: 44 }}
          title={source?.code ?? t.t('common.noBatch')}
          meta={
            source
              ? t.t('pack.gradedMeta', {
                  count: source.quantity,
                  unit: commodity.unit,
                  grade: source.grade ?? '',
                })
              : t.t('common.tapToChoose')
          }
          onPress={() => setPicking(true)}
          chevron
        />
      </Card>

      <Card style={{ gap: 14 }}>
        <Text variant="eyebrow">{t.t('pack.toPack', { unit: commodity.unit })}</Text>
        <Stepper
          value={count}
          onChange={setCount}
          min={0}
          max={left}
          unitLabel={commodity.unit}
          caption={t.t('collect.pieces', {
            count: count * commodity.pieces_per_unit,
            piece: commodity.piece_name,
          })}
        />
      </Card>

      {over > 0 ? (
        <Notice icon={CircleAlert} tone="amber">
          {t.t('pack.over', {
            count: over,
            code: source?.code ?? '',
            holds: source?.quantity ?? 0,
          })}
        </Notice>
      ) : null}
      {count > left ? (
        <Notice icon={CircleAlert} tone="amber">
          {t.t('pack.fewCodes', { count: left })}
        </Notice>
      ) : null}

      <QueuePreview />

      <PickerSheet
        visible={picking}
        title={t.t('pack.whichGraded')}
        selected={code}
        onSelect={setCode}
        onClose={() => setPicking(false)}
        options={graded.map((b) => ({
          value: b.code,
          title: b.code,
          meta: `${t.t('common.units', { count: b.quantity, unit: commodity.unit })} · ${t.t('common.grade', { grade: b.grade ?? '' })}`,
          icon: Layers,
        }))}
        empty={t.t('pack.nothingGraded')}
      />
    </Screen>
  );
}
