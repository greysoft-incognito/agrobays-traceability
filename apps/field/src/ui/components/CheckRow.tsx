import { Check } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { colors, radii } from '../theme';
import { Text } from './Text';

type Props = { label: string; checked: boolean; onToggle: () => void; last?: boolean };

export function CheckRow({ label, checked, onToggle, last }: Props) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onToggle}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 56,
        borderBottomWidth: last ? 0 : 1,
        borderColor: colors.mist,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <View
        style={{
          width: 28,
          height: 28,
          borderRadius: radii.sm - 4,
          backgroundColor: checked ? colors.forest : colors.white,
          borderWidth: checked ? 0 : 2,
          borderColor: colors.inkFaint,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {checked ? <Check size={18} color={colors.lime} strokeWidth={3} /> : null}
      </View>
      <Text weight="semibold" style={{ flex: 1, fontSize: 14 }} color={colors.ink}>
        {label}
      </Text>
    </Pressable>
  );
}

export function RadioRow({
  label,
  selected,
  onSelect,
}: {
  label: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onSelect}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 56,
        paddingHorizontal: 14,
        borderRadius: radii.md,
        backgroundColor: selected ? colors.limeWash : colors.canvas,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: 11,
          borderWidth: selected ? 7 : 2,
          borderColor: selected ? colors.forest : colors.inkFaint,
          backgroundColor: colors.white,
        }}
      />
      <Text weight="semibold" style={{ flex: 1, fontSize: 14 }} color={colors.ink}>
        {label}
      </Text>
    </Pressable>
  );
}
