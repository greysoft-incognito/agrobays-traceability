import { useState, type ReactNode } from 'react';
import { TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';

import { colors, fonts, noOutline, radii } from '../theme';

type Props = Omit<TextInputProps, 'style'> & {
  height?: number;
  fontSize?: number;
  mono?: boolean;
  invalid?: boolean;
  /** Fixed content before the text, such as a country code. */
  prefix?: ReactNode;
  /** Fixed content after the text, such as a unit. */
  suffix?: ReactNode;
  tone?: 'canvas' | 'white';
  style?: ViewStyle;
};

/** Text input in a rounded box that never outgrows its row and shows its own focus ring. */
export function InputBox({
  height = 52,
  fontSize = 16,
  mono = false,
  invalid = false,
  prefix,
  suffix,
  tone = 'canvas',
  style,
  onFocus,
  onBlur,
  ...rest
}: Props) {
  const [focused, setFocused] = useState(false);
  const ring = invalid ? colors.danger : focused ? colors.leaf : 'transparent';

  return (
    <View
      style={[
        {
          height,
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'stretch',
          minWidth: 0,
          overflow: 'hidden',
          borderRadius: radii.md,
          borderWidth: 2,
          borderColor: ring,
          backgroundColor: tone === 'white' ? colors.white : colors.canvas,
        },
        style,
      ]}
    >
      {prefix ? <View style={{ paddingLeft: 14, paddingRight: 4 }}>{prefix}</View> : null}
      <TextInput
        placeholderTextColor={colors.inkFaint}
        {...rest}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[
          {
            flex: 1,
            width: '100%',
            minWidth: 0,
            height: '100%',
            paddingHorizontal: prefix ? 8 : 14,
            borderWidth: 0,
            fontFamily: mono ? fonts.monoBold : fonts.bold,
            fontSize,
            color: colors.ink,
          },
          noOutline,
        ]}
      />
      {suffix ? <View style={{ paddingRight: 14, paddingLeft: 4 }}>{suffix}</View> : null}
    </View>
  );
}
