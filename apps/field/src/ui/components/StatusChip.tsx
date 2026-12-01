import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { colors, radii } from '../theme';
import { Text } from './Text';

type Tone = 'good' | 'warn';

const tones: Record<Tone, { bg: string; fg: string }> = {
  good: { bg: 'rgba(196,235,107,0.14)', fg: colors.lime },
  warn: { bg: colors.offlineBg, fg: colors.offlineInk },
};

export function StatusChip({
  label,
  icon: Icon,
  tone = 'good',
}: {
  label: string;
  icon: LucideIcon;
  tone?: Tone;
}) {
  const { bg, fg } = tones[tone];

  return (
    <View
      accessibilityRole="text"
      accessibilityLiveRegion="polite"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        height: 28,
        paddingHorizontal: 12,
        borderRadius: radii.pill,
        backgroundColor: bg,
      }}
    >
      <Icon size={14} color={fg} strokeWidth={2.2} />
      <Text variant="caption" weight="semibold" color={fg}>
        {label}
      </Text>
    </View>
  );
}
