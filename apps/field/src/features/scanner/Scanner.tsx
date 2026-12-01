import { CameraView, useCameraPermissions } from 'expo-camera';
import { Camera, Keyboard } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { TextInput, View } from 'react-native';

import { Button, Row, Text } from '@/ui/components';
import { colors, fonts, noOutline, radii } from '@/ui/theme';
import { parseCode } from './parseCode';

type Props = { onCode: (code: string) => void; height?: number };

/** Camera QR scanner with a typed fallback for damaged labels or phones without a camera. */
export function Scanner({ onCode, height = 280 }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const [manual, setManual] = useState(false);
  const [typed, setTyped] = useState('');
  const [error, setError] = useState<string | null>(null);
  const last = useRef<{ code: string; at: number } | null>(null);
  const cameraReady = !!permission?.granted && !manual;

  const accept = (raw: string) => {
    const code = parseCode(raw);

    if (!code) {
      setError(`"${raw}" isn't an Agrobays code`);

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
            <TextInput
              value={typed}
              onChangeText={setTyped}
              autoCapitalize="characters"
              autoCorrect={false}
              autoFocus
              placeholder="AB-2291"
              placeholderTextColor={colors.inkFaint}
              onSubmitEditing={submitTyped}
              accessibilityLabel="Crate code"
              style={{
                height: 58,
                borderRadius: radii.md,
                backgroundColor: colors.white,
                paddingHorizontal: 16,
                fontFamily: fonts.monoBold,
                fontSize: 22,
                color: colors.ink,
                ...noOutline,
              }}
            />
            <Button tone="lime" label="Look up" onPress={submitTyped} disabled={!typed.trim()} />
          </View>
        ) : (
          <View style={{ alignItems: 'center', gap: 14, padding: 24 }}>
            <Camera size={36} color={colors.lime} />
            <Text style={{ textAlign: 'center' }} color={colors.onDarkMuted}>
              {permission?.canAskAgain === false
                ? 'Camera access is off. Turn it on in settings, or type the code.'
                : 'Allow the camera to scan crate labels.'}
            </Text>
            {permission?.canAskAgain !== false ? (
              <Button tone="lime" label="Allow camera" onPress={requestPermission} />
            ) : null}
          </View>
        )}
        {cameraReady ? <ScanFrame /> : null}
      </View>
      <Row justify="space-between">
        <Text variant="caption" color={error ? colors.danger : undefined} style={{ flex: 1 }}>
          {error ?? (cameraReady ? 'Point at the QR code on the label' : ' ')}
        </Text>
        <Button
          compact
          tone="soft"
          icon={manual ? Camera : Keyboard}
          label={manual ? 'Use camera' : 'Type code'}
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
