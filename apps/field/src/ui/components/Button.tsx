import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, Pressable, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radii, tapTarget } from '../theme';
import { Text } from './Text';

type Tone = 'primary' | 'lime' | 'soft' | 'white';

type Props = {
  label?: string;
  icon?: LucideIcon;
  iconAfter?: LucideIcon;
  tone?: Tone;
  onPress?: () => void;
  disabled?: boolean;
  busy?: boolean;
  compact?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

const palette: Record<Tone, { bg: string; fg: string }> = {
  primary: { bg: colors.forest, fg: colors.white },
  lime: { bg: colors.lime, fg: colors.forest },
  soft: { bg: colors.mist, fg: colors.forest },
  white: { bg: colors.white, fg: colors.forest },
};

export function Button({
  label,
  icon: Icon,
  iconAfter: After,
  tone = 'primary',
  onPress,
  disabled,
  busy,
  compact,
  accessibilityLabel,
  style,
}: Props) {
  const { bg, fg } = palette[tone];
  const height = compact ? 44 : tapTarget;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: disabled || busy, busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [
        {
          height,
          minWidth: height,
          borderRadius: compact ? radii.sm : radii.lg,
          backgroundColor: bg,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          paddingHorizontal: label ? 18 : 0,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={fg} />
      ) : Icon ? (
        <Icon size={20} color={fg} strokeWidth={2.4} />
      ) : null}
      {label ? (
        <Text weight="bold" style={{ fontSize: compact ? 14 : 16 }} color={fg}>
          {label}
        </Text>
      ) : null}
      {After && !busy ? <After size={20} color={fg} strokeWidth={2.5} /> : null}
    </Pressable>
  );
}
