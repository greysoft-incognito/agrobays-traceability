import { router, useLocalSearchParams } from 'expo-router';
import { ArrowRight, CircleAlert, CircleCheck, History, PenLine } from 'lucide-react-native';
import { useState } from 'react';

import { describeEvent } from '@/domain/describe';
import type { CorrectableType, CorrectionReason, EventPayloads } from '@/domain/events';
import { QuantityCorrection } from '@/domain/QuantityCorrection';
import { useFieldApp, useLocalQuery } from '@/FieldAppProvider';
import { formatRelative } from '@/lib/format';
import type { MessageKey } from '@/i18n/Translator';
import { useKeyedState } from '@/lib/useKeyedState';
import {
  Button,
  Card,
  Col,
  Notice,
  RadioRow,
  Row,
  Screen,
  Stepper,
  Text,
  TextField,
} from '@/ui/components';
import { colors } from '@/ui/theme';
import { useT } from '@/i18n/language';

const reasons: { value: CorrectionReason; label: MessageKey }[] = [
  { value: 'counting_mistake', label: 'correct.reasons.counting' },
  { value: 'damaged_after', label: 'correct.reasons.damaged' },
  { value: 'other', label: 'correct.reasons.other' },
];

export default function CorrectScreen() {
  const app = useFieldApp();
  const t = useT();
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const { data } = useLocalQuery(
    async (a) => {
      const event = await a.events.find(eventId);

      if (!event || event.type === 'entry.corrected' || !QuantityCorrection.supports(event.type)) {
        return { event, current: null, limit: null };
      }

      const current = (await a.events.effectivePayload(event.id)) as EventPayloads[CorrectableType];
      const limit =
        event.type === 'crates.packed'
          ? await packLimit(a, current as EventPayloads['crates.packed'])
          : event.type === 'lot.graded'
            ? (current as EventPayloads['lot.graded']).input_quantity
            : null;

      return { event, current, limit };
    },
    ['events', 'batches'],
    [eventId],
  );
  const event = data?.event ?? null;
  const type =
    event && event.type !== 'entry.corrected' && QuantityCorrection.supports(event.type)
      ? event.type
      : null;
  const was = type && data?.current ? QuantityCorrection.read(type, data.current as never) : 0;
  const [reason, setReason] = useState<CorrectionReason>('counting_mistake');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const limit = data?.limit ?? null;
  const [value, setValue] = useKeyedState(
    limit !== null ? Math.min(was, limit) : was,
    `${eventId}:${was}:${limit}`,
  );

  const save = async () => {
    if (!event || !type || !data?.current) {
      return;
    }

    setBusy(true);

    try {
      const corrected = await QuantityCorrection.write(
        type,
        data.current as never,
        value,
        app.codes,
      );

      await app.recorder.correct(
        event as never,
        corrected,
        reason,
        reason === 'other' ? note.trim() || null : null,
      );
      await app.sync.refreshCounts();
      router.back();
    } finally {
      setBusy(false);
    }
  };

  if (data && (!event || !type)) {
    return (
      <Screen title={t.t('correct.title')} stage={{ label: t.t('correct.stage'), icon: PenLine }}>
        <Notice icon={CircleAlert} tone="amber">
          {t.t('correct.notHere')}
        </Notice>
      </Screen>
    );
  }

  return (
    <Screen
      title={t.t('correct.title')}
      subtitle={
        event
          ? `${describeEvent(event, t)} · ${t.t('correct.recorded', { when: formatRelative(event.recorded_at) })}`
          : ' '
      }
      stage={{ label: t.t('correct.stage'), icon: PenLine }}
      footer={
        <Button
          icon={CircleCheck}
          label={t.t('correct.save')}
          disabled={!type || value === was || (reason === 'other' && !note.trim())}
          busy={busy}
          onPress={save}
        />
      }
    >
      <Card style={{ gap: 12 }}>
        <Text variant="eyebrow">{type ? t.t(QuantityCorrection.label(type)) : ''}</Text>
        <Row justify="space-between">
          <Col>
            <Text variant="caption">{t.t('correct.was')}</Text>
            <Text
              style={{ fontSize: 30, lineHeight: 34, textDecorationLine: 'line-through' }}
              weight="extrabold"
              color={colors.onDarkMuted}
            >
              {was}
            </Text>
          </Col>
          <ArrowRight size={20} color={colors.inkFaint} />
          <Col style={{ flex: 1, maxWidth: 210 }}>
            <Stepper value={value} onChange={setValue} min={0} unitLabel="crate" size="medium" />
          </Col>
        </Row>
        {limit !== null ? (
          value <= limit ? (
            <Row gap={6}>
              <CircleCheck size={16} color={colors.leaf} />
              <Text weight="semibold" color={colors.leaf}>
                {t.t('correct.fits', { in: limit, out: value })}
              </Text>
            </Row>
          ) : (
            <Row gap={6}>
              <CircleAlert size={16} color={colors.amber} />
              <Text weight="semibold" color={colors.amberInk}>
                {t.t('correct.stillOver', { limit })}
              </Text>
            </Row>
          )
        ) : null}
      </Card>

      <Card style={{ gap: 8 }}>
        <Text variant="eyebrow" style={{ paddingBottom: 4 }}>
          {t.t('correct.why')}
        </Text>
        {reasons.map((option) => (
          <RadioRow
            key={option.value}
            label={t.t(option.label)}
            selected={reason === option.value}
            onSelect={() => setReason(option.value)}
          />
        ))}
        {reason === 'other' ? (
          <TextField
            label={t.t('correct.whatHappened')}
            value={note}
            onChangeText={setNote}
            placeholder={t.t('correct.notePlaceholder')}
          />
        ) : null}
      </Card>

      <Notice icon={History}>{t.t('correct.history')}</Notice>
    </Screen>
  );
}

async function packLimit(
  app: ReturnType<typeof useFieldApp>,
  payload: EventPayloads['crates.packed'],
): Promise<number | null> {
  const source = await app.batches.find(payload.source_code);

  return source ? source.quantity + payload.quantity : null;
}
