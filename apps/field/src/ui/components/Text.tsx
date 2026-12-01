import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from 'react-native';

import { colors, fonts, type FontWeight } from '../theme';

type Variant = 'display' | 'title' | 'heading' | 'body' | 'caption' | 'eyebrow' | 'stat';

export type TextProps = RNTextProps & {
  variant?: Variant;
  weight?: FontWeight;
  mono?: boolean;
  color?: string;
};

const variants: Record<Variant, TextStyle> = {
  display: { fontSize: 32, lineHeight: 36, letterSpacing: -0.6, fontFamily: fonts.extrabold },
  title: { fontSize: 26, lineHeight: 31, letterSpacing: -0.5, fontFamily: fonts.extrabold },
  heading: { fontSize: 15, lineHeight: 20, fontFamily: fonts.bold },
  body: { fontSize: 13, lineHeight: 18, fontFamily: fonts.regular, color: colors.inkMuted },
  caption: { fontSize: 12, lineHeight: 16, fontFamily: fonts.regular, color: colors.inkMuted },
  eyebrow: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    fontFamily: fonts.bold,
    color: colors.inkFaint,
  },
  stat: { fontSize: 26, lineHeight: 30, letterSpacing: -0.4, fontFamily: fonts.extrabold },
};

export function Text({ variant = 'body', weight, mono, color, style, ...rest }: TextProps) {
  const family = mono
    ? weight === 'bold' || weight === 'extrabold'
      ? fonts.monoBold
      : fonts.mono
    : weight
      ? fonts[weight]
      : undefined;

  return (
    <RNText
      {...rest}
      style={[
        { color: colors.ink },
        variants[variant],
        family ? { fontFamily: family } : null,
        color ? { color } : null,
        style,
      ]}
    />
  );
}
