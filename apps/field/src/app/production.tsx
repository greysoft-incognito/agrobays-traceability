import { useLocalSearchParams } from 'expo-router';
import { Bird, CircleCheck, Clock, NotebookPen, Tractor } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { useSessionStore } from '@/auth/sessionStore';
import type { Origin } from '@/data/OriginRepository';
import type { DictionaryKey, FactInput, FactValue } from '@/domain/Dictionary';
import { FactFields } from '@/features/forms/FactFields';
import { useDictionary, useFactForm } from '@/features/forms/useFactForm';
import { useFieldApp, useLocalQuery } from '@/FieldAppProvider';
import { formatDayTime } from '@/lib/format';
import type { Translator } from '@/i18n/Translator';
import { showSaved } from '@/lib/navigation';
import {
  Bubble,
  Button,
  Card,
  Col,
  Notice,
  PickerSheet,
  Row,
  Screen,
  SelectCard,
  Text,
} from '@/ui/components';
import { colors, radii } from '@/ui/theme';
import { useT } from '@/i18n/language';

export default function ProductionScreen() {
  const t = useT();
  const params = useLocalSearchParams<{ origin?: string }>();
  const dictionary = useDictionary();
  const keys = useMemo(
    () => dictionary.select({ subject: 'origin', groups: ['production'] }),
    [dictionary],
  );
  const { data: origins = [] } = useLocalQuery((a) => a.origins.list(), ['origins']);
  const [picked, setPicked] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const originId = picked ?? params.origin ?? origins[0]?.id ?? null;
  const origin = origins.find((o) => o.id === originId) ?? null;

  return (
    <>
      {origin ? (
        <ProductionForm
          key={`${origin.id}:${keys.length}`}
          origin={origin}
          keys={keys}
          onPickOrigin={() => setPicking(true)}
        />
      ) : (
        <Screen
          title={t.t('actions.production')}
          subtitle={t.t('common.chooseFarm')}
          stage={{ label: t.t('stages.production'), icon: Bird }}
        >
          <SelectCard
            label={t.t('common.farm')}
            icon={Tractor}
            value={null}
            onPress={() => setPicking(true)}
            placeholder={t.t('common.chooseAFarm')}
          />
        </Screen>
      )}
      <PickerSheet
        visible={picking}
        title={t.t('common.whichFarm')}
        selected={originId}
        onSelect={setPicked}
        onClose={() => setPicking(false)}
        options={origins.map((o) => ({
          value: o.id,
          title: o.name,
          meta: `${o.code}${o.actor_name ? ` · ${o.actor_name}` : ''}`,
          icon: Tractor,
        }))}
        empty={t.t('common.noFarms')}
      />
    </>
  );
}

function ProductionForm({
  origin,
  keys,
  onPickOrigin,
}: {
  origin: Origin;
  keys: DictionaryKey[];
  onPickOrigin: () => void;
}) {
  const app = useFieldApp();
  const t = useT();
  const actor = useSessionStore((state) => state.actor);
  const initial = useMemo(() => inputsFrom(keys, origin.facts), [keys, origin.facts]);
  const form = useFactForm(keys, initial);
  const [busy, setBusy] = useState(false);
  const known = keys.filter((key) => origin.facts[key.key] !== undefined);

  const save = async () => {
    const facts = form.submit();

    if (!facts) {
      return;
    }

    const changed = Object.fromEntries(
      Object.entries(facts).filter(([key, value]) => origin.facts[key] !== value),
    );

    if (Object.keys(changed).length === 0) {
      return;
    }

    setBusy(true);

    try {
      await app.recorder.record('production.recorded', { origin_id: origin.id, facts: changed });
      showSaved(
        t.t('production.saved'),
        origin.code,
        t.plural('production.savedDetail', Object.keys(changed).length, { name: origin.name }),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      title={t.t('actions.production')}
      subtitle={`${origin.name} · ${origin.code}`}
      stage={{ label: t.t('stages.production'), icon: Bird }}
      footer={
        <Button
          icon={CircleCheck}
          label={t.t('production.save')}
          disabled={keys.length === 0}
          busy={busy}
          onPress={save}
        />
      }
    >
      <SelectCard
        label={t.t('common.farm')}
        icon={Tractor}
        value={origin.name}
        meta={`${origin.code}${origin.actor_name ? ` · ${origin.actor_name}` : ''}`}
        onPress={onPickOrigin}
      />

      {known.length > 0 ? (
        <Card tone="dark" style={{ gap: 12 }}>
          <Text variant="eyebrow" color={colors.onDarkMuted}>
            {t.t('production.onRecord')}
          </Text>
          <Row gap={8} style={{ flexWrap: 'wrap' }}>
            {known.map((key) => (
              <View
                key={key.key}
                style={{
                  flexGrow: 1,
                  minWidth: '30%',
                  backgroundColor: colors.forestRaised,
                  borderRadius: radii.md,
                  padding: 12,
                  gap: 2,
                }}
              >
                <Text variant="caption" color={colors.onDarkMuted}>
                  {key.label}
                </Text>
                <Text weight="extrabold" style={{ fontSize: 18 }} color={colors.white}>
                  {display(origin.facts[key.key], t)}
                  {key.unit ? (
                    <Text weight="semibold" color={colors.lime}>
                      {' '}
                      {key.unit}
                    </Text>
                  ) : null}
                </Text>
              </View>
            ))}
          </Row>
        </Card>
      ) : null}

      {keys.length === 0 ? (
        <Notice icon={NotebookPen} tone="amber">
          {t.t('production.noKeys')}
        </Notice>
      ) : (
        <Card style={{ gap: 14 }}>
          <Row>
            <Bubble icon={NotebookPen} size={40} background={colors.limeWash} color={colors.leaf} />
            <Col style={{ flex: 1 }}>
              <Text variant="heading">{t.t('production.update')}</Text>
              <Text variant="caption">{t.t('production.updateHint')}</Text>
            </Col>
          </Row>
          <FactFields form={form} />
        </Card>
      )}

      <Row justify="space-between" style={{ paddingHorizontal: 6, paddingVertical: 4 }}>
        <Row gap={6}>
          <Clock size={14} color={colors.inkMuted} />
          <Text>{formatDayTime(new Date())}</Text>
        </Row>
        <Text>{actor?.name ?? ''}</Text>
      </Row>
    </Screen>
  );
}

function inputsFrom(keys: DictionaryKey[], facts: Record<string, FactValue>) {
  const inputs: Record<string, FactInput> = {};

  for (const key of keys) {
    const value = facts[key.key];

    if (value !== undefined) {
      inputs[key.key] = typeof value === 'boolean' ? value : String(value);
    }
  }

  return inputs;
}

function display(value: FactValue | undefined, t: Translator): string {
  if (typeof value === 'boolean') {
    return value ? t.t('common.yes') : t.t('common.no');
  }

  if (typeof value === 'string') {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  return value === undefined ? '—' : value.toLocaleString();
}
