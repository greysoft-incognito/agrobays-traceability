import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { colors, radii } from '../theme';

type Props = {
  icon: LucideIcon;
  background?: string;
  color?: string;
  size?: number;
};

export function Bubble({
  icon: Icon,
  background = colors.canvas,
  color = colors.ink,
  size = 44,
}: Props) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: radii.sm,
        backgroundColor: background,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon size={Math.round(size * 0.45)} color={color} strokeWidth={2} />
    </View>
  );
}
