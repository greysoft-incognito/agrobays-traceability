import { useRef } from 'react';
import { Pressable, TextInput, View, type TextInputInstance } from 'react-native';

import { colors, radii } from '../theme';
import { Text } from './Text';
import { useT } from '@/i18n/language';

type Props = {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  invalid?: boolean;
};

/** Six code boxes backed by one hidden input, so paste and SMS autofill work. */
export function OtpInput({ value, onChange, length = 6, invalid }: Props) {
  const input = useRef<TextInputInstance>(null);
  const t = useT();
  const focusIndex = Math.min(value.length, length - 1);

  return (
    <Pressable accessibilityLabel={t.t('auth.oneTimeCode')} onPress={() => input.current?.focus()}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {Array.from({ length }, (_, i) => {
          const active = i === focusIndex;

          return (
            <View
              key={i}
              style={{
                width: 46,
                height: 58,
                borderRadius: radii.md,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: active ? colors.white : colors.canvas,
                borderWidth: active || invalid ? 2 : 0,
                borderColor: invalid ? colors.danger : colors.forest,
              }}
            >
              <Text style={{ fontSize: 24 }} weight="extrabold">
                {value[i] ?? ''}
              </Text>
            </View>
          );
        })}
      </View>
      <TextInput
        ref={input}
        value={value}
        onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        autoFocus
        maxLength={length}
        caretHidden
        style={{ position: 'absolute', opacity: 0, width: '100%', height: '100%' }}
      />
    </Pressable>
  );
}
