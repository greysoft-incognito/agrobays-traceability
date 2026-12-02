import { useState } from 'react';
import { PanResponder, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, radii } from '../theme';
import { Button } from './Button';
import { Text } from './Text';
import { useT } from '@/i18n/language';

type Props = { onDone: (svgPath: string) => void; onCancel: () => void };

/** Finger signature captured as an SVG path, stored with the handover event. */
export function SignaturePad({ onDone, onCancel }: Props) {
  const t = useT();
  const [strokes, setStrokes] = useState<string[]>([]);
  const [drawing, setDrawing] = useState('');
  const [stroke] = useState(() => ({ current: '' }));

  const [responder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (event) => {
        const { locationX, locationY } = event.nativeEvent;

        stroke.current = `M${locationX.toFixed(1)},${locationY.toFixed(1)}`;
        setDrawing(stroke.current);
      },
      onPanResponderMove: (event) => {
        const { locationX, locationY } = event.nativeEvent;

        stroke.current += ` L${locationX.toFixed(1)},${locationY.toFixed(1)}`;
        setDrawing(stroke.current);
      },
      onPanResponderRelease: () => {
        const finished = stroke.current;

        stroke.current = '';
        setDrawing('');
        setStrokes((existing) => [...existing, finished]);
      },
    }),
  );

  const paths = [...strokes, drawing].filter(Boolean);

  return (
    <View style={{ gap: 12 }}>
      <View
        {...responder.panHandlers}
        accessibilityLabel={t.t('signature.area')}
        style={{
          height: 200,
          borderRadius: radii.card,
          backgroundColor: colors.canvas,
          overflow: 'hidden',
        }}
      >
        <Svg width="100%" height="100%">
          {paths.map((d, i) => (
            <Path
              key={i}
              d={d}
              stroke={colors.forest}
              strokeWidth={3}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </Svg>
        {paths.length === 0 ? (
          <View
            pointerEvents="none"
            style={{ position: 'absolute', left: 0, right: 0, bottom: 20, alignItems: 'center' }}
          >
            <Text variant="caption">{t.t('signature.hint')}</Text>
          </View>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button
          tone="soft"
          label={strokes.length ? t.t('signature.clear') : t.t('common.cancel')}
          onPress={() => (strokes.length ? setStrokes([]) : onCancel())}
          style={{ flex: 1 }}
        />
        <Button
          label={t.t('common.done')}
          disabled={strokes.length === 0}
          onPress={() => onDone(strokes.join(' '))}
          style={{ flex: 1.4 }}
        />
      </View>
    </View>
  );
}
