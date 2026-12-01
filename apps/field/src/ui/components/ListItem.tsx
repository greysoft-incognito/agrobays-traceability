import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { colors } from '../theme';
import { Bubble } from './Bubble';
import { Col, Row } from './Row';
import { Text } from './Text';

type Props = {
  icon: LucideIcon;
  title: ReactNode;
  meta?: ReactNode;
  bubble?: { background?: string; color?: string; size?: number };
  trailing?: ReactNode;
  onPress?: () => void;
  chevron?: boolean;
  dark?: boolean;
};

export function ListItem({ icon, title, meta, bubble, trailing, onPress, chevron, dark }: Props) {
  const content = (
    <Row style={{ paddingVertical: 10, minHeight: 56 }}>
      <Bubble
        icon={icon}
        size={bubble?.size ?? 40}
        background={bubble?.background}
        color={bubble?.color}
      />
      <Col style={{ flex: 1 }}>
        {typeof title === 'string' ? (
          <Text weight="bold" style={{ fontSize: 14 }} color={dark ? colors.white : undefined}>
            {title}
          </Text>
        ) : (
          title
        )}
        {typeof meta === 'string' ? (
          <Text variant="caption" color={dark ? colors.onDarkMuted : undefined}>
            {meta}
          </Text>
        ) : (
          meta
        )}
      </Col>
      {trailing}
      {chevron ? <ChevronRight size={20} color={colors.inkFaint} /> : null}
    </Row>
  );

  if (!onPress) {
    return content;
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      {content}
    </Pressable>
  );
}

export function Notice({
  icon,
  children,
  tone = 'lime',
}: {
  icon: LucideIcon;
  children: ReactNode;
  tone?: 'lime' | 'amber';
}) {
  const lime = tone === 'lime';

  return (
    <View
      style={{
        flexDirection: 'row',
        gap: 12,
        alignItems: 'flex-start',
        padding: 16,
        borderRadius: 22,
        backgroundColor: lime ? colors.limeWash : colors.amberWash,
      }}
    >
      <Bubble
        icon={icon}
        size={40}
        background={lime ? colors.lime : colors.amberBubble}
        color={lime ? colors.forest : colors.amber}
      />
      <Text style={{ flex: 1, fontSize: 13 }} color={lime ? colors.limeInk : colors.amberInk}>
        {children}
      </Text>
    </View>
  );
}
