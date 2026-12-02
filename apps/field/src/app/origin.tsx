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

export default function OriginScreen() {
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
  const hint = useMemo(() => walkHint(walk, toStart), [walk, toStart]);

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
        'Farm registered',
        code,
        `${name.trim()} · ${walk.areaHectares.toFixed(1)} ha · ${walk.points.length} points`,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      title="Walk the boundary"
      subtitle={name.trim() ? `${name.trim()} · new plot` : 'New farm or plot'}
      stage={{ label: 'Origin · stage 1', icon: MapPin }}
      status={
        <StatusChip
          icon={Crosshair}
          tone={gps.status === 'live' ? 'good' : 'warn'}
          label={
            gps.status === 'live'
              ? `GPS ${formatAccuracy(gps.position)}`
              : gps.status === 'denied'
                ? 'GPS off'
                : 'Finding GPS…'
          }
        />
      }
      footer={
        walk.closed ? (
          <Row gap={10}>
            <Button
              tone="soft"
              icon={Undo2}
              accessibilityLabel="Reopen boundary"
              onPress={() => setWalk(walk.undo())}
            />
            <Button
              icon={Save}
              label="Save boundary"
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
              accessibilityLabel="Undo last point"
              disabled={walk.points.length === 0}
              onPress={() => setWalk(walk.undo())}
            />
            <Button
              icon={Crosshair}
              label="Drop a point here"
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
            label={walk.closed ? 'Area' : 'Area so far'}
            value={`${walk.areaHectares.toFixed(1)} ha`}
          />
          <Metric label="Points" value={String(walk.points.length)} />
          <Metric label="Walked" value={formatDistance(walk.walkedMeters)} />
        </Row>
      </Card>

      {gps.status === 'denied' ? (
        <Notice icon={Crosshair} tone="amber">
          Location is off for Agrobays Field. Turn it on in your phone settings to walk a boundary.
        </Notice>
      ) : (
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Bubble icon={Footprints} background={colors.limeWash} color={colors.leaf} />
          <Col style={{ flex: 1 }}>
            <Text variant="heading">{hint.title}</Text>
            <Text>{hint.detail}</Text>
          </Col>
          {walk.canClose && !walk.closed ? (
            <Button compact tone="soft" label="Close" onPress={() => setWalk(walk.close())} />
          ) : null}
        </Card>
      )}

      <Card style={{ gap: 16 }}>
        <TextField
          label="Farm name"
          value={name}
          onChangeText={setName}
          placeholder="e.g. Danjuma Layers Farm"
          autoCapitalize="words"
        />
      </Card>

      {factKeys.length > 0 ? (
        <Card style={{ gap: 14 }}>
          <Col>
            <Text variant="heading">Farm details</Text>
            <Text variant="caption">
              Fill in what you know. Anything left blank can be added later.
            </Text>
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

function walkHint(walk: BoundaryWalk, toStart: number | null): { title: string; detail: string } {
  if (walk.closed) {
    return {
      title: 'Boundary closed',
      detail: 'Name the farm and save. You can reopen it to add points.',
    };
  }

  if (walk.points.length === 0) {
    return {
      title: 'Stand at a corner',
      detail: 'Drop the first point, then walk the edge and drop one at each turn.',
    };
  }

  if (walk.points.length < 3) {
    return { title: 'Keep walking the edge', detail: 'Drop a point wherever the boundary turns.' };
  }

  return {
    title: 'Walk back to the first point',
    detail:
      toStart !== null
        ? `${formatDistance(toStart)} to go. It closes on its own within ${BoundaryWalk.closeWithinMeters} m.`
        : `It closes on its own within ${BoundaryWalk.closeWithinMeters} m.`,
  };
}
