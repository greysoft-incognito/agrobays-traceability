import { Crosshair, Footprints, MapPin, Save, Undo2 } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';

import type { GeoPoint } from '@/domain/events';
import { FactFields } from '@/features/forms/FactFields';
import { useDictionary, useFactForm } from '@/features/forms/useFactForm';
import { useFieldApp } from '@/FieldAppProvider';
import { BoundaryMap } from '@/geo/BoundaryMap';
import { BoundaryWalk } from '@/geo/BoundaryWalk';
import { formatAccuracy, formatDistance, useGps } from '@/geo/useGps';
import type { Translator } from '@/i18n/Translator';
import { showSaved } from '@/lib/navigation';
import {
  Bubble,
  Button,
  Card,
  Col,
  Notice,
  Row,
  Screen,
  StatusChip,
  Text,
  TextField,
} from '@/ui/components';
import { colors } from '@/ui/theme';
import { useT } from '@/i18n/language';

export default function OriginScreen() {
  const t = useT();
  const app = useFieldApp();
  const { width } = useWindowDimensions();
  const gps = useGps();
  const [walk, setWalk] = useState(BoundaryWalk.start());
  const [name, setName] = useState('');
  const dictionary = useDictionary();
  const factKeys = useMemo(() => dictionary.select({ subject: 'origin' }), [dictionary]);
  const facts = useFactForm(factKeys);
  const [busy, setBusy] = useState(false);
  const mapWidth = Math.min(width, 520) - 32;
  const toStart = gps.position ? walk.distanceToStart(gps.position) : null;
  const hint = useMemo(() => walkHint(walk, toStart, t), [walk, toStart, t]);

  const drop = () => {
    if (gps.position) {
      setWalk(walk.add(gps.position));
    }
  };

  const save = async () => {
    const values = facts.submit();

    if (!values) {
      return;
    }

    setBusy(true);

    try {
      const code = await app.codes.next('ORG');

      await app.recorder.record('origin.registered', {
        origin_id: code,
        name: name.trim(),
        kind: 'polygon',
        geometry: walk.points as GeoPoint[],
        accuracy_m: walk.accuracyMeters,
        area_ha: Number(walk.areaHectares.toFixed(2)),
        capture_method: 'gps_walk',
        facts: values,
      });
      showSaved(
        t.t('origin.saved'),
        code,
        t.t('origin.savedDetail', {
          name: name.trim(),
          area: walk.areaHectares.toFixed(1),
          points: walk.points.length,
        }),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      title={t.t('origin.title')}
      subtitle={
        name.trim() ? t.t('origin.newPlotNamed', { name: name.trim() }) : t.t('origin.newPlot')
      }
      stage={{ label: t.t('stages.origin'), icon: MapPin }}
      status={
        <StatusChip
          icon={Crosshair}
          tone={gps.status === 'live' ? 'good' : 'warn'}
          label={
            gps.status === 'live'
              ? `GPS ${formatAccuracy(gps.position)}`
              : gps.status === 'denied'
                ? t.t('origin.gpsOff')
                : t.t('origin.findingGps')
          }
        />
      }
      footer={
        walk.closed ? (
          <Row gap={10}>
            <Button
              tone="soft"
              icon={Undo2}
              accessibilityLabel={t.t('origin.reopen')}
              onPress={() => setWalk(walk.undo())}
            />
            <Button
              icon={Save}
              label={t.t('origin.save')}
              style={{ flex: 1 }}
              disabled={!name.trim()}
              busy={busy}
              onPress={save}
            />
          </Row>
        ) : (
          <Row gap={10}>
            <Button
              tone="soft"
              icon={Undo2}
              accessibilityLabel={t.t('origin.undo')}
              disabled={walk.points.length === 0}
              onPress={() => setWalk(walk.undo())}
            />
            <Button
              icon={Crosshair}
              label={t.t('origin.drop')}
              style={{ flex: 1 }}
              disabled={!gps.position}
              onPress={drop}
            />
          </Row>
        )
      }
    >
      <Card padded={false} style={{ overflow: 'hidden' }}>
        <View style={{ borderTopLeftRadius: 22, borderTopRightRadius: 22, overflow: 'hidden' }}>
          <BoundaryMap walk={walk} position={gps.position} width={mapWidth} />
        </View>
        <Row justify="space-between" style={{ paddingHorizontal: 16, paddingVertical: 14 }}>
          <Metric
            label={walk.closed ? t.t('origin.area') : t.t('origin.areaSoFar')}
            value={`${walk.areaHectares.toFixed(1)} ha`}
          />
          <Metric label={t.t('origin.points')} value={String(walk.points.length)} />
          <Metric label={t.t('origin.walked')} value={formatDistance(walk.walkedMeters)} />
        </Row>
      </Card>

      {gps.status === 'denied' ? (
        <Notice icon={Crosshair} tone="amber">
          {t.t('origin.locationOff')}
        </Notice>
      ) : (
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Bubble icon={Footprints} background={colors.limeWash} color={colors.leaf} />
          <Col style={{ flex: 1 }}>
            <Text variant="heading">{hint.title}</Text>
            <Text>{hint.detail}</Text>
          </Col>
          {walk.canClose && !walk.closed ? (
            <Button
              compact
              tone="soft"
              label={t.t('origin.close')}
              onPress={() => setWalk(walk.close())}
            />
          ) : null}
        </Card>
      )}

      <Card style={{ gap: 16 }}>
        <TextField
          label={t.t('origin.name')}
          value={name}
          onChangeText={setName}
          placeholder={t.t('origin.namePlaceholder')}
          autoCapitalize="words"
        />
      </Card>

      {factKeys.length > 0 ? (
        <Card style={{ gap: 14 }}>
          <Col>
            <Text variant="heading">{t.t('origin.details')}</Text>
            <Text variant="caption">{t.t('origin.detailsHint')}</Text>
          </Col>
          <FactFields form={facts} />
        </Card>
      ) : null}
    </Screen>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <Col>
      <Text variant="eyebrow">{label}</Text>
      <Text style={{ fontSize: 24, lineHeight: 28 }} weight="extrabold">
        {value}
      </Text>
    </Col>
  );
}

function walkHint(
  walk: BoundaryWalk,
  toStart: number | null,
  t: Translator,
): { title: string; detail: string } {
  if (walk.closed) {
    return {
      title: t.t('origin.hints.closed'),
      detail: t.t('origin.hints.closedDetail'),
    };
  }

  if (walk.points.length === 0) {
    return {
      title: t.t('origin.hints.start'),
      detail: t.t('origin.hints.startDetail'),
    };
  }

  if (walk.points.length < 3) {
    return { title: t.t('origin.hints.keep'), detail: t.t('origin.hints.keepDetail') };
  }

  return {
    title: t.t('origin.hints.back'),
    detail:
      toStart !== null
        ? t.t('origin.hints.backDistance', {
            distance: formatDistance(toStart),
            within: BoundaryWalk.closeWithinMeters,
          })
        : t.t('origin.hints.backDetail', { within: BoundaryWalk.closeWithinMeters }),
  };
}
