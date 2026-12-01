import type { ReactNode } from 'react';
import { View, type ViewProps } from 'react-native';

export function Row({
  gap = 12,
  align = 'center',
  justify,
  style,
  ...rest
}: ViewProps & {
  gap?: number;
  align?: 'center' | 'flex-start' | 'flex-end' | 'baseline';
  justify?: 'space-between' | 'center' | 'flex-end';
}) {
  return (
    <View
      {...rest}
      style={[{ flexDirection: 'row', alignItems: align, justifyContent: justify, gap }, style]}
    />
  );
}

export function Col({
  gap = 2,
  style,
  ...rest
}: ViewProps & { gap?: number; children?: ReactNode }) {
  return (
    <View {...rest} style={[{ flexDirection: 'column', gap, minWidth: 0, flexShrink: 1 }, style]} />
  );
}
