import * as ImagePicker from 'expo-image-picker';
import {
  Camera,
  ChevronRight,
  CircleCheck,
  Clock,
  Egg,
  MapPin,
  MapPinOff,
  Sprout,
  Tractor,
} from 'lucide-react-native';
import { useState } from 'react';
import { Image, TextInput } from 'react-native';

import { useSessionStore } from '@/auth/sessionStore';
import { useFieldApp, useLocalQuery } from '@/FieldAppProvider';
import { useCommodity } from '@/features/useReference';
import { BoundaryWalk } from '@/geo/BoundaryWalk';
import { formatAccuracy, formatDistance, useGps } from '@/geo/useGps';
import { formatDayTime, formatNumber } from '@/lib/format';
import { showSaved } from '@/lib/navigation';
import {
  Bubble,
  Button,
  Card,
  Col,
  PickerSheet,
  PressableCard,
  Row,
  Screen,
  SelectCard,
  Stepper,
  Text,
} from '@/ui/components';
import { colors, fonts, noOutline, radii } from '@/ui/theme';

const nearFarmMeters = 300;

export default function CollectScreen() {
  const app = useFieldApp();
  const actor = useSessionStore((state) => state.actor);
  const commodity = useCommodity();
  const gps = useGps();
  const { data: origins = [] } = useLocalQuery((a) => a.origins.list(), ['origins']);
  const { data: nextCode } = useLocalQuery(async (a) => (await a.codes.peek('H'))[0], ['codes']);
  const [pickedOrigin, setOriginId] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [crates, setCrates] = useState(30);
  const [setAside, setSetAside] = useState('0');
  const [photo, setPhoto] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const originId = pickedOrigin ?? origins[0]?.id ?? null;
  const origin = origins.find((o) => o.id === originId) ?? null;
  const distance =
    origin?.geometry.length && gps.position
      ? Math.min(...origin.geometry.map((p) => BoundaryWalk.distance(p, gps.position!)))
      : null;

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      return;
    }

    const result = await ImagePicker.launchCameraAsync({ quality: 0.5 });

    if (!result.canceled) {
      setPhoto(result.assets[0].uri);
    }
  };

  const save = async () => {
    if (!origin) {
      return;
    }

    setBusy(true);

    try {
      const code = await app.codes.next('H');
      const kept = photo ? await app.photos.keep(photo) : null;

      await app.recorder.record(
        'harvest.collected',
        {
          batch_code: code,
          origin_id: origin.id,
          quantity: crates,
          unit: commodity.unit,
          pieces_per_unit: commodity.pieces_per_unit,
          set_aside_pieces: Number(setAside) || 0,
          location: gps.position,
          photo_uri: kept,
        },
        { photos: kept ? [kept] : [] },
      );
      showSaved('Collection saved', code, `${crates} ${commodity.unit}s from ${origin.name}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      title="Record collection"
      subtitle={origin ? `${origin.name} · ${origin.code}` : 'Choose the farm'}
      stage={{ label: 'Harvest · stage 3', icon: Sprout }}
      footer={
        <>
          <Button
            icon={CircleCheck}
            label="Save collection"
            disabled={!origin || crates < 1}
            busy={busy}
            onPress={save}
          />
          <Text variant="caption" style={{ textAlign: 'center' }}>
            Creates batch{' '}
            <Text mono variant="caption" color={colors.ink}>
              {nextCode ?? '…'}
            </Text>{' '}
            on this phone
          </Text>
        </>
      }
    >
      <SelectCard
        label="Farm"
        icon={Tractor}
        value={origin?.name ?? null}
        meta={origin ? `${origin.code}${origin.actor_name ? ` · ${origin.actor_name}` : ''}` : null}
        onPress={() => setPicking(true)}
        placeholder="Choose a farm"
      />

      <LocationCard
        distance={distance}
        status={gps.status}
        accuracy={formatAccuracy(gps.position)}
        coords={
          gps.position
            ? `${gps.position.latitude.toFixed(6)}, ${gps.position.longitude.toFixed(6)}`
            : null
        }
      />

      <Card style={{ gap: 14 }}>
        <Text variant="eyebrow">
          {commodity.unit}s collected · {commodity.pieces_per_unit} {commodity.piece_name}s each
        </Text>
        <Stepper
          value={crates}
          onChange={setCrates}
          min={0}
          unitLabel={commodity.unit}
          caption={`${formatNumber(crates * commodity.pieces_per_unit)} ${commodity.piece_name}s`}
        />
      </Card>

      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Bubble icon={Egg} background={colors.amberSoft} color={colors.amber} />
        <Col style={{ flex: 1 }}>
          <Text variant="heading">Cracked, set aside</Text>
          <Text>Not counted in the {commodity.unit}s</Text>
        </Col>
        <TextInput
          accessibilityLabel={`Cracked ${commodity.piece_name}s set aside`}
          value={setAside}
          onChangeText={(text) => setSetAside(text.replace(/\D/g, ''))}
          keyboardType="number-pad"
          selectTextOnFocus
          style={{
            width: 72,
            height: 48,
            borderRadius: radii.sm,
            backgroundColor: colors.canvas,
            fontFamily: fonts.extrabold,
            fontSize: 18,
            textAlign: 'center',
            color: colors.ink,
            ...noOutline,
          }}
        />
      </Card>

      <PressableCard
        onPress={takePhoto}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
      >
        {photo ? (
          <Image
            source={{ uri: photo }}
            style={{ width: 44, height: 44, borderRadius: radii.sm }}
          />
        ) : (
          <Bubble icon={Camera} background={colors.forest} color={colors.lime} />
        )}
        <Col style={{ flex: 1 }}>
          <Text variant="heading">{photo ? 'Photo added' : 'Photo of the crates'}</Text>
          <Text>{photo ? 'Tap to retake' : 'Optional, helps if a count is questioned'}</Text>
        </Col>
        <ChevronRight size={20} color={colors.inkFaint} />
      </PressableCard>

      <Row justify="space-between" style={{ paddingHorizontal: 6, paddingVertical: 4 }}>
        <Row gap={6}>
          <Clock size={14} color={colors.inkMuted} />
          <Text>{formatDayTime(new Date())}</Text>
        </Row>
        <Text>By {actor?.name ?? 'you'}</Text>
      </Row>

      <PickerSheet
        visible={picking}
        title="Which farm?"
        selected={originId}
        onSelect={setOriginId}
        onClose={() => setPicking(false)}
        options={origins.map((o) => ({
          value: o.id,
          title: o.name,
          meta: `${o.code}${o.area_ha ? ` · ${o.area_ha} ha` : ''}${o.actor_name ? ` · ${o.actor_name}` : ''}`,
          icon: Tractor,
        }))}
        empty="No farms yet. Walk a boundary first."
      />
    </Screen>
  );
}

function LocationCard({
  distance,
  status,
  accuracy,
  coords,
}: {
  distance: number | null;
  status: string;
  accuracy: string;
  coords: string | null;
}) {
  if (status !== 'live') {
    return (
      <Card tone="amber" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Bubble icon={MapPinOff} background={colors.amberBubble} color={colors.amber} />
        <Col style={{ flex: 1 }}>
          <Text variant="heading">
            {status === 'denied' ? 'Location is off' : 'Finding your location…'}
          </Text>
          <Text color={colors.amberInk}>The collection still saves without it.</Text>
        </Col>
      </Card>
    );
  }

  const away = distance !== null && distance > nearFarmMeters;

  return (
    <Card
      tone={away ? 'amber' : 'lime'}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
    >
      <Bubble
        icon={MapPin}
        background={away ? colors.amberBubble : colors.lime}
        color={away ? colors.amber : colors.forest}
      />
      <Col style={{ flex: 1 }}>
        <Text variant="heading">
          {away
            ? `${formatDistance(distance!)} from the farm`
            : `${distance === null ? 'Location captured' : 'At the farm'} · ${accuracy}`}
        </Text>
        <Text mono variant="caption">
          {coords}
        </Text>
      </Col>
      {away ? null : <CircleCheck size={22} color={colors.leaf} />}
    </Card>
  );
}
