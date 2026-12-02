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
import { useT } from '@/i18n/language';

const nearFarmMeters = 300;

export default function CollectScreen() {
  const t = useT();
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
      showSaved(
        t.t('collect.saved'),
        code,
        t.t('collect.savedDetail', { count: crates, unit: commodity.unit, origin: origin.name }),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      title={t.t('actions.collect')}
      subtitle={origin ? `${origin.name} · ${origin.code}` : t.t('common.chooseFarm')}
      stage={{ label: t.t('stages.harvest'), icon: Sprout }}
      footer={
        <>
          <Button
            icon={CircleCheck}
            label={t.t('collect.save')}
            disabled={!origin || crates < 1}
            busy={busy}
            onPress={save}
          />
          <Text variant="caption" style={{ textAlign: 'center' }}>
            {t.t('collect.createsBatch')}{' '}
            <Text mono variant="caption" color={colors.ink}>
              {nextCode ?? '…'}
            </Text>
          </Text>
        </>
      }
    >
      <SelectCard
        label={t.t('common.farm')}
        icon={Tractor}
        value={origin?.name ?? null}
        meta={origin ? `${origin.code}${origin.actor_name ? ` · ${origin.actor_name}` : ''}` : null}
        onPress={() => setPicking(true)}
        placeholder={t.t('common.chooseAFarm')}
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
          {t.t('collect.unitsCollected', {
            unit: commodity.unit,
            pieces: commodity.pieces_per_unit,
            piece: commodity.piece_name,
          })}
        </Text>
        <Stepper
          value={crates}
          onChange={setCrates}
          min={0}
          unitLabel={commodity.unit}
          caption={t.t('collect.pieces', {
            count: formatNumber(crates * commodity.pieces_per_unit),
            piece: commodity.piece_name,
          })}
        />
      </Card>

      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Bubble icon={Egg} background={colors.amberSoft} color={colors.amber} />
        <Col style={{ flex: 1 }}>
          <Text variant="heading">{t.t('collect.setAside')}</Text>
          <Text>{t.t('collect.notCounted', { unit: commodity.unit })}</Text>
        </Col>
        <TextInput
          accessibilityLabel={t.t('collect.setAsideLabel', { piece: commodity.piece_name })}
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
          <Text variant="heading">{photo ? t.t('collect.photoAdded') : t.t('collect.photo')}</Text>
          <Text>{photo ? t.t('collect.retake') : t.t('collect.photoHint')}</Text>
        </Col>
        <ChevronRight size={20} color={colors.inkFaint} />
      </PressableCard>

      <Row justify="space-between" style={{ paddingHorizontal: 6, paddingVertical: 4 }}>
        <Row gap={6}>
          <Clock size={14} color={colors.inkMuted} />
          <Text>{formatDayTime(new Date())}</Text>
        </Row>
        <Text>{t.t('common.by', { name: actor?.name ?? t.t('common.you') })}</Text>
      </Row>

      <PickerSheet
        visible={picking}
        title={t.t('common.whichFarm')}
        selected={originId}
        onSelect={setOriginId}
        onClose={() => setPicking(false)}
        options={origins.map((o) => ({
          value: o.id,
          title: o.name,
          meta: `${o.code}${o.area_ha ? ` · ${o.area_ha} ha` : ''}${o.actor_name ? ` · ${o.actor_name}` : ''}`,
          icon: Tractor,
        }))}
        empty={t.t('common.noFarms')}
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
  const t = useT();

  if (status !== 'live') {
    return (
      <Card tone="amber" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Bubble icon={MapPinOff} background={colors.amberBubble} color={colors.amber} />
        <Col style={{ flex: 1 }}>
          <Text variant="heading">
            {status === 'denied' ? t.t('collect.locationOff') : t.t('collect.findingLocation')}
          </Text>
          <Text color={colors.amberInk}>{t.t('collect.savesWithout')}</Text>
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
            ? t.t('collect.fromFarm', { distance: formatDistance(distance!) })
            : `${distance === null ? t.t('collect.locationCaptured') : t.t('collect.atFarm')} · ${accuracy}`}
        </Text>
        <Text mono variant="caption">
          {coords}
        </Text>
      </Col>
      {away ? null : <CircleCheck size={22} color={colors.leaf} />}
    </Card>
  );
}
