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

export default function GradeScreen() {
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
        'Check and grades saved',
        `${prefix}-A`,
        `${gradeA} Grade A, ${rejects} rejected from ${lot.code}`,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      title="Check and grade"
      subtitle={lot ? `Lot ${lot.code} · Inspector ${actor?.name ?? ''}` : 'Choose a lot'}
      stage={{ label: 'Processing · stage 6', icon: ClipboardCheck }}
      footer={
        <Button
          icon={CircleCheck}
          label="Confirm check and grades"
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
              {lot?.code ?? 'No lot chosen'}
            </Text>
          }
          meta={lot ? (origin?.name ?? 'Mixed farms') : 'Tap to choose'}
          onPress={() => setPicking(true)}
          trailing={
            lot ? (
              <Col style={{ alignItems: 'flex-end' }}>
                <Text style={{ fontSize: 22, lineHeight: 26 }} weight="extrabold">
                  {input}
                </Text>
                <Text variant="caption">{commodity.unit}s in</Text>
              </Col>
            ) : null
          }
        />
      </Card>

      <Card style={{ paddingVertical: 12 }}>
        <Text variant="eyebrow" style={{ paddingBottom: 4 }}>
          Hygiene checks · {passedCount} of {checks.length}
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
          Unticked checks are saved as failed on this lot, so buyers and auditors can see them.
        </Notice>
      ) : null}

      {readingKeys.length > 0 ? (
        <Card style={{ gap: 14 }}>
          <Text variant="eyebrow">Inspection readings</Text>
          <FactFields form={readings} />
        </Card>
      ) : null}

      <Card style={{ gap: 10 }}>
        <Text variant="eyebrow">Grading result</Text>
        <View
          style={{ backgroundColor: colors.limeWash, borderRadius: radii.md, padding: 14, gap: 12 }}
        >
          <Row>
            <Bubble icon={Award} size={40} background={colors.lime} />
            <Col style={{ flex: 1 }}>
              <Text variant="heading">Grade {commodity.grades[0] ?? 'A'}</Text>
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
            unitLabel={`Grade ${commodity.grades[0] ?? 'A'} ${commodity.unit}`}
            size="medium"
          />
        </View>
        <Row style={{ backgroundColor: colors.canvas, borderRadius: radii.md, padding: 14 }}>
          <Bubble icon={Trash2} size={40} background={colors.white} color={colors.inkMuted} />
          <Col style={{ flex: 1 }}>
            <Text variant="heading">Rejects</Text>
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
            {input} in, {gradeA + rejects} out. Quantities balance.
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
        title="Which lot?"
        selected={code}
        onSelect={setCode}
        onClose={() => setPicking(false)}
        options={lots.map((l) => ({
          value: l.code,
          title: l.code,
          meta: `${l.quantity} ${commodity.unit}s`,
          icon: Layers,
        }))}
        empty="No lots waiting. Receive crates first."
      />
    </Screen>
  );
}
