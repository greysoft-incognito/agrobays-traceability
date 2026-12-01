import {
  Pressable,
  View,
  type PressableProps,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from 'react-native';

import { colors, radii, shadows } from '../theme';

type Tone = 'raised' | 'flat' | 'dark' | 'lime' | 'amber' | 'ghost';

const tones: Record<Tone, ViewStyle> = {
  raised: { backgroundColor: colors.white, ...shadows.card },
  flat: { backgroundColor: colors.white },
  dark: { backgroundColor: colors.forest, ...shadows.card },
  lime: { backgroundColor: colors.limeWash },
  amber: { backgroundColor: colors.amberWash },
  ghost: { backgroundColor: 'transparent' },
};

export type CardProps = ViewProps & { tone?: Tone; padded?: boolean };

export function Card({ tone = 'raised', padded = true, style, ...rest }: CardProps) {
  return <View {...rest} style={[base(padded), tones[tone], style]} />;
}

export type PressableCardProps = Omit<PressableProps, 'style'> & {
  tone?: Tone;
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function PressableCard({
  tone = 'raised',
  padded = true,
  style,
  ...rest
}: PressableCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      style={({ pressed }) => [
        base(padded),
        tones[tone],
        pressed && { opacity: 0.88, transform: [{ scale: 0.99 }] },
        style,
      ]}
    />
  );
}

function base(padded: boolean): ViewStyle {
  return { borderRadius: radii.card, padding: padded ? 16 : 0, overflow: 'visible' };
}
