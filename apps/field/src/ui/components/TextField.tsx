import { TextInput, View, type TextInputProps } from 'react-native';

import { colors, fonts, noOutline, radii } from '../theme';
import { Text } from './Text';

type Props = TextInputProps & { label: string; hint?: string; error?: string | null };

export function TextField({ label, hint, error, style, ...rest }: Props) {
  return (
    <View style={{ gap: 8 }}>
      <Text variant="eyebrow">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.inkFaint}
        {...rest}
        style={[
          {
            height: 52,
            paddingHorizontal: 16,
            borderRadius: radii.md,
            backgroundColor: colors.canvas,
            fontFamily: fonts.bold,
            fontSize: 16,
            color: colors.ink,
            minWidth: 0,
            borderWidth: error ? 2 : 0,
            borderColor: colors.danger,
          },
          noOutline,
          style,
        ]}
      />
      {error ? (
        <Text variant="caption" weight="semibold" color={colors.danger}>
          {error}
        </Text>
      ) : hint ? (
        <Text variant="caption">{hint}</Text>
      ) : null}
    </View>
  );
}
