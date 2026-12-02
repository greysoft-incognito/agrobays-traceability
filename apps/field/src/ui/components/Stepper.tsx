import { Minus, Plus } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { colors, radii, tapTarget } from '../theme';
import { Text } from './Text';
import { useT } from '@/i18n/language';

type Props = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  caption?: string;
  unitLabel: string;
  size?: 'large' | 'medium';
};

export function Stepper({
  value,
  onChange,
  min = 0,
  max = 100000,
  caption,
  unitLabel,
  size = 'large',
}: Props) {
  const large = size === 'large';
  const t = useT();

  return (
    <View
      accessibilityRole="adjustable"
      accessibilityLabel={unitLabel}
      accessibilityValue={{ min, max, now: value }}
      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
    >
      <StepButton
        label={t.t('common.oneLess', { unit: unitLabel })}
        onPress={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
      />

      <View style={{ alignItems: 'center' }}>
        <Text
          style={{ fontSize: large ? 56 : 40, lineHeight: large ? 60 : 44, letterSpacing: -1.5 }}
          weight="extrabold"
        >
          {value}
        </Text>
        {caption ? <Text>{caption}</Text> : null}
      </View>

      <StepButton
        primary
        label={t.t('common.oneMore', { unit: unitLabel })}
        onPress={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
      />
    </View>
  );
}

function StepButton({
  label,
  onPress,
  disabled,
  primary,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  primary?: boolean;
}) {
  const Icon = primary ? Plus : Minus;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => ({
        width: tapTarget,
        height: tapTarget,
        borderRadius: radii.lg,
        backgroundColor: primary ? colors.forest : colors.mist,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
      })}
    >
      <Icon size={22} color={primary ? colors.lime : colors.forest} strokeWidth={2.5} />
    </Pressable>
  );
}
