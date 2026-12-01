import { ChevronDown, type LucideIcon } from 'lucide-react-native';

import { colors } from '../theme';
import { Bubble } from './Bubble';
import { PressableCard } from './Card';
import { Col } from './Row';
import { Text } from './Text';

type Props = {
  label: string;
  value: string | null;
  meta?: string | null;
  icon: LucideIcon;
  onPress: () => void;
  placeholder?: string;
};

export function SelectCard({ label, value, meta, icon, onPress, placeholder = 'Choose' }: Props) {
  return (
    <PressableCard
      onPress={onPress}
      accessibilityLabel={`${label}: ${value ?? placeholder}`}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
    >
      <Bubble icon={icon} background={colors.forest} color={colors.lime} />
      <Col style={{ flex: 1 }}>
        <Text variant="eyebrow">{label}</Text>
        <Text variant="heading" color={value ? undefined : colors.inkFaint}>
          {value ?? placeholder}
        </Text>
        {meta ? <Text variant="caption">{meta}</Text> : null}
      </Col>
      <ChevronDown size={20} color={colors.inkFaint} />
    </PressableCard>
  );
}
