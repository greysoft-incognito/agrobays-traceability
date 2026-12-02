import { useLocalSearchParams } from 'expo-router';
import {
  Award,
  CircleCheck,
  Clock,
  Layers,
  MapPin,
  Snowflake,
  Thermometer,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable } from 'react-native';

import { useSessionStore } from '@/auth/sessionStore';
import { Dictionary, type DictionaryKey } from '@/domain/Dictionary';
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
  InputBox,
  ListItem,
  PickerSheet,
  Row,
  Screen,
  Text,
} from '@/ui/components';
import { colors, radii } from '@/ui/theme';
import { useT } from '@/i18n/language';

const recentLimit = 6;

const temperatureKey: DictionaryKey = {
  key: 'temperature_c',
  label: 'Temperature',
  group: 'storage',
  value_type: 'number',
  unit: '°C',
  options: [],
  subjects: ['batch'],
  help: null,
};

export default function StorageScreen() {
  const t = useT();
  const app = useFieldApp();
  const params = useLocalSearchParams<{ code?: string }>();
  const actor = useSessionStore((state) => state.actor);
  const dictionary = useDictionary();
  const keys = useMemo(
    () => dictionary.select({ subject: 'batch', groups: ['storage'] }),
    [dictionary],
  );
  const form = useFactForm(keys);
  const { data: batches = [] } = useLocalQuery(
    async (a) => [...(await a.batches.open('lot')), ...(await a.batches.open('graded'))],
    ['batches'],
  );
  const { data: recent = [] } = useLocalQuery(
    (a) => a.kv.get<string[]>('storage_locations').then((list) => list ?? []),
    ['reference'],
  );
  const [picked, setPicked] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [typedLocation, setLocation] = useState<string | null>(null);
  const [temperature, setTemperature] = useState('');
  const [busy, setBusy] = useState(false);
  const code = picked ?? params.code ?? batches[0]?.code ?? null;
  const batch = batches.find((b) => b.code === code) ?? null;
  const location = typedLocation ?? recent[0] ?? '';
  const reading = Dictionary.parse(temperatureKey, temperature);

  const save = async () => {
    const facts = form.submit();

    if (!batch || !facts || !location.trim() || reading.error) {
      return;
    }

    setBusy(true);

    try {
      const place = location.trim();
      const temperatureC = typeof reading.value === 'number' ? reading.value : null;

      await app.recorder.record('storage.recorded', {
        batch_code: batch.code,
        location: place,
        temperature_c: temperatureC,
        facts,
      });
      await app.kv.set(
        'storage_locations',
        [place, ...recent.filter((item) => item !== place)].slice(0, recentLimit),
      );
      showSaved(
        t.t('storage.saved'),
        batch.code,
        temperatureC !== null
          ? t.t('storage.savedAt', { place, temperature: temperatureC })
          : t.t('storage.savedIn', { place }),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      title={t.t('actions.storage')}
      subtitle={
        batch
          ? `${batch.code} · ${t.t('common.units', { count: batch.quantity, unit: batch.unit })}`
          : t.t('common.chooseBatch')
      }
      stage={{ label: t.t('stages.storage'), icon: Snowflake }}
      footer={
        <Button
          icon={CircleCheck}
          label={t.t('storage.save')}
          disabled={!batch || !location.trim()}
          busy={busy}
          onPress={save}
        />
      }
    >
      <Card padded={false} style={{ paddingHorizontal: 16 }}>
        <ListItem
          icon={batch?.kind === 'graded' ? Award : Layers}
          bubble={{ background: colors.forest, color: colors.lime, size: 44 }}
          title={
            <Text mono weight="bold" style={{ fontSize: 15 }}>
              {batch?.code ?? t.t('common.noBatch')}
            </Text>
          }
          meta={
            batch
              ? batch.grade
                ? t.t('common.grade', { grade: batch.grade })
                : t.t('storage.receivedLot')
              : t.t('storage.tapToChoose')
          }
          onPress={() => setPicking(true)}
          trailing={
            batch ? (
              <Col style={{ alignItems: 'flex-end' }}>
                <Text style={{ fontSize: 22, lineHeight: 26 }} weight="extrabold">
                  {batch.quantity}
                </Text>
                <Text variant="caption">{batch.unit}s</Text>
              </Col>
            ) : null
          }
          chevron
        />
      </Card>

      <Card tone="dark" style={{ gap: 14 }}>
        <Row>
          <Bubble icon={Thermometer} background={colors.lime} />
          <Col style={{ flex: 1 }}>
            <Text variant="eyebrow" color={colors.onDarkMuted}>
              {t.t('storage.temperature')}
            </Text>
            <Text variant="caption" color={colors.onDarkMuted}>
              {t.t('storage.temperatureHint')}
            </Text>
          </Col>
        </Row>
        <InputBox
          accessibilityLabel={t.t('storage.temperature')}
          value={temperature}
          onChangeText={setTemperature}
          keyboardType="decimal-pad"
          placeholder="18.5"
          height={72}
          fontSize={32}
          invalid={!!reading.error}
          tone="white"
          suffix={
            <Text weight="extrabold" style={{ fontSize: 22 }} color={colors.inkMuted}>
              °C
            </Text>
          }
        />
        {reading.error ? (
          <Text variant="caption" weight="semibold" color={colors.lime}>
            {t.t(`forms.errors.${reading.error}`)}
          </Text>
        ) : null}
      </Card>

      <Card style={{ gap: 12 }}>
        <Row>
          <Bubble icon={MapPin} size={40} background={colors.limeWash} color={colors.leaf} />
          <Col style={{ flex: 1 }}>
            <Text variant="heading">{t.t('storage.where')}</Text>
            <Text variant="caption">{t.t('storage.whereHint')}</Text>
          </Col>
        </Row>
        <InputBox
          accessibilityLabel={t.t('storage.location')}
          value={location}
          onChangeText={(text) => setLocation(text.slice(0, 120))}
          placeholder={t.t('storage.locationPlaceholder')}
          autoCapitalize="sentences"
        />
        {recent.length > 0 ? (
          <Row gap={8} style={{ flexWrap: 'wrap' }}>
            {recent.map((place) => {
              const selected = place === location;

              return (
                <Pressable
                  key={place}
                  accessibilityRole="button"
                  onPress={() => setLocation(place)}
                  style={{
                    minHeight: 40,
                    paddingHorizontal: 14,
                    justifyContent: 'center',
                    borderRadius: radii.pill,
                    backgroundColor: selected ? colors.forest : colors.canvas,
                  }}
                >
                  <Text weight="bold" color={selected ? colors.lime : colors.ink}>
                    {place}
                  </Text>
                </Pressable>
              );
            })}
          </Row>
        ) : null}
      </Card>

      {keys.length > 0 ? (
        <Card style={{ gap: 14 }}>
          <Text variant="eyebrow">{t.t('storage.checks')}</Text>
          <FactFields form={form} />
        </Card>
      ) : null}

      <Row justify="space-between" style={{ paddingHorizontal: 6, paddingVertical: 4 }}>
        <Row gap={6}>
          <Clock size={14} color={colors.inkMuted} />
          <Text>{formatDayTime(new Date())}</Text>
        </Row>
        <Text>{actor?.site?.name ?? ''}</Text>
      </Row>

      <PickerSheet
        visible={picking}
        title={t.t('common.whichBatch')}
        selected={code}
        onSelect={setPicked}
        onClose={() => setPicking(false)}
        options={batches.map((b) => ({
          value: b.code,
          title: b.code,
          meta: `${t.t('common.units', { count: b.quantity, unit: b.unit })}${b.grade ? ` · ${t.t('common.grade', { grade: b.grade })}` : ''}`,
          icon: b.kind === 'graded' ? Award : Layers,
        }))}
        empty={t.t('storage.empty')}
      />
    </Screen>
  );
}
