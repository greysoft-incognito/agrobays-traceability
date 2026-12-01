import { View } from 'react-native';

import { colors, radii } from '../theme';
import { Text } from './Text';

export function StatTile({
  label,
  value,
  tone = 'canvas',
}: {
  label: string;
  value: string | number;
  tone?: 'canvas' | 'lime';
}) {
  const lime = tone === 'lime';

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: lime ? colors.limeWash : colors.canvas,
        borderRadius: radii.md,
        padding: 12,
        gap: 2,
      }}
    >
      <Text variant="eyebrow" color={lime ? colors.limeInk : undefined}>
        {label}
      </Text>
      <Text style={{ fontSize: 28, lineHeight: 32 }} weight="extrabold">
        {value}
      </Text>
    </View>
  );
}
