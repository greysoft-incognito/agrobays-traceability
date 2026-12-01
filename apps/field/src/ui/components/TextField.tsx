import { View, type TextInputProps } from 'react-native';

import { colors } from '../theme';
import { InputBox } from './InputBox';
import { Text } from './Text';

type Props = Omit<TextInputProps, 'style'> & {
  label: string;
  hint?: string;
  error?: string | null;
};

export function TextField({ label, hint, error, ...rest }: Props) {
  return (
    <View style={{ gap: 8 }}>
      <Text variant="eyebrow">{label}</Text>
      <InputBox accessibilityLabel={label} invalid={!!error} {...rest} />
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
