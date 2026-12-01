import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { colors, radii } from '../theme';
import { Text } from './Text';

type Props = {
  label: string;
  icon?: LucideIcon;
  background?: string;
  color?: string;
  height?: number;
};

export function Pill({
  label,
  icon: Icon,
  background = colors.canvas,
  color = colors.inkMuted,
  height = 26,
}: Props) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: 6,
        height,
        paddingHorizontal: 10,
        borderRadius: radii.pill,
        backgroundColor: background,
      }}
    >
      {Icon ? <Icon size={12} color={color} strokeWidth={2.2} /> : null}
      <Text variant="caption" weight="bold" color={color}>
        {label}
      </Text>
    </View>
  );
}
