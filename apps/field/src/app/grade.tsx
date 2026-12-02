import { useLocalSearchParams } from 'expo-router';
import {
  Award,
  CircleAlert,
  CircleCheck,
  ClipboardCheck,
  Clock,
  Layers,
  Trash2,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { useSessionStore } from '@/auth/sessionStore';
import { useFieldApp, useLocalQuery } from '@/FieldAppProvider';
import { FactFields } from '@/features/forms/FactFields';
import { useDictionary, useFactForm } from '@/features/forms/useFactForm';
import { useCommodity } from '@/features/useReference';
import { formatDayTime } from '@/lib/format';
import { showSaved } from '@/lib/navigation';
import { useKeyedState } from '@/lib/useKeyedState';
import {
  Bubble,
  Button,
  Card,
  CheckRow,
  Col,
  ListItem,
  Notice,
  PickerSheet,
  Row,
  Screen,
  Stepper,
  Text,
} from '@/ui/components';
import { colors, radii } from '@/ui/theme';
import { useT } from '@/i18n/language';

export default function GradeScreen() {
  const t = useT();
  const app = useFieldApp();
  const params = useLocalSearchParams<{ code?: string }>();
  const actor = useSessionStore((state) => state.actor);
  const commodity = useCommodity();
  const dictionary = useDictionary();
  const hygiene = useMemo(() => dictionary.select({ groups: ['hygiene'] }), [dictionary]);
  const checks = useMemo(() => hygiene.filter((key) => key.value_type === 'boolean'), [hygiene]);
  const readingKeys = useMemo(
    () => hygiene.filter((key) => key.value_type !== 'boolean'),
    [hygiene],
  );
  const readings = useFactForm(readingKeys);
  const { data: lots = [] } = useLocalQuery((a) => a.batches.open('lot'), ['batches']);
  const { data: origins = [] } = useLocalQuery((a) => a.origins.list(), ['origins']);
  const { data: base } = useLocalQuery(async (a) => (await a.codes.peek('G'))[0], ['codes']);
  const [picked, setCode] = useState<string | null>(null);
  const code = picked ?? params.code ?? lots[0]?.code ?? null;
  const [passed, setPassed] = useState<Record<string, boolean>>({});
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState(false);
  const lot = lots.find((l) => l.code === code) ?? null;
  const input = lot?.quantity ?? 0;
  const [gradeA, setGradeA] = useKeyedState(input, `${code}:${input}`);
  const rejects = Math.max(0, input - gradeA);
  const passedCount = checks.filter((c) => passed[c.key]).length;
  const origin = origins.find((o) => o.id === lot?.origin_id);
  const preview = useMemo(() => (base ? { a: `${base}-A`, r: `${base}-R` } : null), [base]);

  const confirm = async () => {
    const facts = readings.submit();

    if (!lot || !facts) {
      return;
    }

    setBusy(true);

    try {
      const prefix = await app.codes.next('G');

      await app.recorder.record('lot.graded', {
        lot_code: lot.code,
        input_quantity: input,
        outputs: [
          { batch_code: `${prefix}-A`, grade: commodity.grades[0] ?? 'A', quantity: gradeA },
          { batch_code: `${prefix}-R`, grade: commodity.grades[1] ?? 'Reject', quantity: rejects },
        ],
        hygiene: checks.map((c) => ({ key: c.key, label: c.label, passed: !!passed[c.key] })),
        facts,
      });
      showSaved(
        t.t('grade.saved'),
        `${prefix}-A`,
        t.t('grade.savedDetail', {
          count: gradeA,
          grade: commodity.grades[0] ?? 'A',
          rejects,
          code: lot.code,
        }),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      title={t.t('actions.grade')}
      subtitle={
        lot
          ? t.t('grade.subtitle', { code: lot.code, name: actor?.name ?? '' })
          : t.t('common.chooseLot')
      }
      stage={{ label: t.t('stages.processing'), icon: ClipboardCheck }}
      footer={
        <Button
          icon={CircleCheck}
          label={t.t('grade.confirm')}
          disabled={!lot || input < 1}
          busy={busy}
          onPress={confirm}
        />
      }
    >
      <Card padded={false} style={{ paddingHorizontal: 16 }}>
        <ListItem
          icon={Layers}
          bubble={{ background: colors.forest, color: colors.lime, size: 44 }}
          title={
            <Text mono weight="bold" style={{ fontSize: 15 }}>
              {lot?.code ?? t.t('common.noLot')}
            </Text>
          }
          meta={lot ? (origin?.name ?? t.t('custody.mixed')) : t.t('common.tapToChoose')}
          onPress={() => setPicking(true)}
          trailing={
            lot ? (
              <Col style={{ alignItems: 'flex-end' }}>
                <Text style={{ fontSize: 22, lineHeight: 26 }} weight="extrabold">
                  {input}
                </Text>
                <Text variant="caption">{t.t('grade.unitsIn', { unit: commodity.unit })}</Text>
              </Col>
            ) : null
          }
        />
      </Card>

      <Card style={{ paddingVertical: 12 }}>
        <Text variant="eyebrow" style={{ paddingBottom: 4 }}>
          {t.t('grade.checks', { done: passedCount, total: checks.length })}
        </Text>
        {checks.map((check, i) => (
          <CheckRow
            key={check.key}
            label={check.label}
            checked={!!passed[check.key]}
            onToggle={() => setPassed({ ...passed, [check.key]: !passed[check.key] })}
            last={i === checks.length - 1}
          />
        ))}
      </Card>

      {checks.length > 0 && passedCount < checks.length ? (
        <Notice icon={CircleAlert} tone="amber">
          {t.t('grade.unticked')}
        </Notice>
      ) : null}

      {readingKeys.length > 0 ? (
        <Card style={{ gap: 14 }}>
          <Text variant="eyebrow">{t.t('grade.readings')}</Text>
          <FactFields form={readings} />
        </Card>
      ) : null}

      <Card style={{ gap: 10 }}>
        <Text variant="eyebrow">{t.t('grade.result')}</Text>
        <View
          style={{ backgroundColor: colors.limeWash, borderRadius: radii.md, padding: 14, gap: 12 }}
        >
          <Row>
            <Bubble icon={Award} size={40} background={colors.lime} />
            <Col style={{ flex: 1 }}>
              <Text variant="heading">
                {t.t('common.grade', { grade: commodity.grades[0] ?? 'A' })}
              </Text>
              <Text mono variant="caption">
                → {preview?.a ?? '…'}
              </Text>
            </Col>
          </Row>
          <Stepper
            value={gradeA}
            onChange={setGradeA}
            min={0}
            max={input}
            unitLabel={`${t.t('common.grade', { grade: commodity.grades[0] ?? 'A' })} ${commodity.unit}`}
            size="medium"
          />
        </View>
        <Row style={{ backgroundColor: colors.canvas, borderRadius: radii.md, padding: 14 }}>
          <Bubble icon={Trash2} size={40} background={colors.white} color={colors.inkMuted} />
          <Col style={{ flex: 1 }}>
            <Text variant="heading">{t.t('grade.rejects')}</Text>
            <Text mono variant="caption">
              → {preview?.r ?? '…'}
            </Text>
          </Col>
          <Text style={{ fontSize: 24 }} weight="extrabold" color={colors.inkMuted}>
            {rejects}
          </Text>
        </Row>
        <Row gap={6}>
          <CircleCheck size={16} color={colors.leaf} />
          <Text weight="semibold" color={colors.leaf}>
            {t.t('grade.balance', { in: input, out: gradeA + rejects })}
          </Text>
        </Row>
      </Card>

      <Row justify="space-between" style={{ paddingHorizontal: 6, paddingVertical: 4 }}>
        <Row gap={6}>
          <Clock size={14} color={colors.inkMuted} />
          <Text>{formatDayTime(new Date())}</Text>
        </Row>
        <Text>{actor?.site?.name ?? ''}</Text>
      </Row>

      <PickerSheet
        visible={picking}
        title={t.t('common.whichLot')}
        selected={code}
        onSelect={setCode}
        onClose={() => setPicking(false)}
        options={lots.map((l) => ({
          value: l.code,
          title: l.code,
          meta: t.t('common.units', { count: l.quantity, unit: commodity.unit }),
          icon: Layers,
        }))}
        empty={t.t('grade.noLots')}
      />
    </Screen>
  );
}
