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

export default function ProductionScreen() {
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
          title="Record production"
          subtitle="Choose the farm"
          stage={{ label: 'Production · stage 2', icon: Bird }}
        >
          <SelectCard
            label="Farm"
            icon={Tractor}
            value={null}
            onPress={() => setPicking(true)}
            placeholder="Choose a farm"
          />
        </Screen>
      )}
      <PickerSheet
        visible={picking}
        title="Which farm?"
        selected={originId}
        onSelect={setPicked}
        onClose={() => setPicking(false)}
        options={origins.map((o) => ({
          value: o.id,
          title: o.name,
          meta: `${o.code}${o.actor_name ? ` · ${o.actor_name}` : ''}`,
          icon: Tractor,
        }))}
        empty="No farms on this phone yet. Walk a boundary first."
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
        'Production recorded',
        origin.code,
        `${Object.keys(changed).length} updated for ${origin.name}`,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      title="Record production"
      subtitle={`${origin.name} · ${origin.code}`}
      stage={{ label: 'Production · stage 2', icon: Bird }}
      footer={
        <Button
          icon={CircleCheck}
          label="Save production"
          disabled={keys.length === 0}
          busy={busy}
          onPress={save}
        />
      }
    >
      <SelectCard
        label="Farm"
        icon={Tractor}
        value={origin.name}
        meta={`${origin.code}${origin.actor_name ? ` · ${origin.actor_name}` : ''}`}
        onPress={onPickOrigin}
      />

      {known.length > 0 ? (
        <Card tone="dark" style={{ gap: 12 }}>
          <Text variant="eyebrow" color={colors.onDarkMuted}>
            On record now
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
                  {display(origin.facts[key.key])}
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
          This workspace has no production facts in its data dictionary yet. An admin can add them
          on the web.
        </Notice>
      ) : (
        <Card style={{ gap: 14 }}>
          <Row>
            <Bubble icon={NotebookPen} size={40} background={colors.limeWash} color={colors.leaf} />
            <Col style={{ flex: 1 }}>
              <Text variant="heading">Update the flock</Text>
              <Text variant="caption">Only what changed is saved, with today’s date.</Text>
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

function display(value: FactValue | undefined): string {
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }

  if (typeof value === 'string') {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  return value === undefined ? '—' : value.toLocaleString();
}
