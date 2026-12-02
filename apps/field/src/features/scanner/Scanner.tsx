import { CameraView, useCameraPermissions } from 'expo-camera';
import { Camera, Keyboard } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { View } from 'react-native';

import { Button, InputBox, Row, Text } from '@/ui/components';
import { colors, radii } from '@/ui/theme';
import { parseCode } from './parseCode';
import { useT } from '@/i18n/language';

type Props = { onCode: (code: string) => void; height?: number };

/** Camera QR scanner with a typed fallback for damaged labels or phones without a camera. */
export function Scanner({ onCode, height = 280 }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const [manual, setManual] = useState(false);
  const [typed, setTyped] = useState('');
  const [error, setError] = useState<string | null>(null);
  const t = useT();
  const last = useRef<{ code: string; at: number } | null>(null);
  const cameraReady = !!permission?.granted && !manual;

  const accept = (raw: string) => {
    const code = parseCode(raw);

    if (!code) {
      setError(t.t('scan.notOurs', { code: raw }));

      return;
    }

    if (last.current && last.current.code === code && Date.now() - last.current.at < 2500) {
      return;
    }

    last.current = { code, at: Date.now() };
    setError(null);
    onCode(code);
  };

  const submitTyped = () => {
    accept(typed);
    setTyped('');
  };

  return (
    <View style={{ gap: 10 }}>
      <View
        style={{
          height,
          borderRadius: radii.card,
          overflow: 'hidden',
          backgroundColor: colors.forest,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {cameraReady ? (
          <CameraView
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={(result) => accept(result.data)}
          />
        ) : manual ? (
          <View style={{ alignSelf: 'stretch', padding: 20, gap: 12 }}>
            <Text variant="eyebrow" color={colors.onDarkMuted}>
              Type the code on the label
            </Text>
            <InputBox
              tone="white"
              height={58}
              fontSize={22}
              mono
              value={typed}
              onChangeText={setTyped}
              autoCapitalize="characters"
              autoCorrect={false}
              autoFocus
              placeholder="AB-2291"
              onSubmitEditing={submitTyped}
              accessibilityLabel={t.t('scan.crateCode')}
            />
            <Button
              tone="lime"
              label={t.t('scan.lookUp')}
              onPress={submitTyped}
              disabled={!typed.trim()}
            />
          </View>
        ) : (
          <View style={{ alignItems: 'center', gap: 14, padding: 24 }}>
            <Camera size={36} color={colors.lime} />
            <Text style={{ textAlign: 'center' }} color={colors.onDarkMuted}>
              {permission?.canAskAgain === false ? t.t('scan.cameraOff') : t.t('scan.allowCamera')}
            </Text>
            {permission?.canAskAgain !== false ? (
              <Button tone="lime" label={t.t('scan.allow')} onPress={requestPermission} />
            ) : null}
          </View>
        )}
        {cameraReady ? <ScanFrame /> : null}
      </View>
      <Row justify="space-between">
        <Text variant="caption" color={error ? colors.danger : undefined} style={{ flex: 1 }}>
          {error ?? (cameraReady ? t.t('scan.pointAt') : ' ')}
        </Text>
        <Button
          compact
          tone="soft"
          icon={manual ? Camera : Keyboard}
          label={manual ? t.t('scan.useCamera') : t.t('scan.typeCode')}
          onPress={() => setManual(!manual)}
        />
      </Row>
    </View>
  );
}

function ScanFrame() {
  const corner = { position: 'absolute' as const, width: 36, height: 36, borderColor: colors.lime };

  return (
    <View pointerEvents="none" style={{ width: 200, height: 200 }}>
      <View
        style={{
          ...corner,
          top: 0,
          left: 0,
          borderTopWidth: 4,
          borderLeftWidth: 4,
          borderTopLeftRadius: 16,
        }}
      />
      <View
        style={{
          ...corner,
          top: 0,
          right: 0,
          borderTopWidth: 4,
          borderRightWidth: 4,
          borderTopRightRadius: 16,
        }}
      />
      <View
        style={{
          ...corner,
          bottom: 0,
          left: 0,
          borderBottomWidth: 4,
          borderLeftWidth: 4,
          borderBottomLeftRadius: 16,
        }}
      />
      <View
        style={{
          ...corner,
          bottom: 0,
          right: 0,
          borderBottomWidth: 4,
          borderRightWidth: 4,
          borderBottomRightRadius: 16,
        }}
      />
    </View>
  );
}
