import { Check, X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radii } from '../theme';
import { Bubble } from './Bubble';
import { Col, Row } from './Row';
import { Text } from './Text';
import type { LucideIcon } from 'lucide-react-native';
import { useT } from '@/i18n/language';

type SheetProps = {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
};

export function Sheet({ visible, title, onClose, children, footer }: SheetProps) {
  const t = useT();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        accessibilityLabel={t.t('common.close')}
        onPress={onClose}
        style={{ flex: 1, backgroundColor: 'rgba(15,42,31,0.45)' }}
      />
      <View
        style={{
          backgroundColor: colors.white,
          borderTopLeftRadius: radii.sheet,
          borderTopRightRadius: radii.sheet,
          paddingTop: 10,
          paddingBottom: Math.max(insets.bottom, 12) + 12,
          maxHeight: '80%',
        }}
      >
        <View
          style={{
            alignSelf: 'center',
            width: 40,
            height: 5,
            borderRadius: 3,
            backgroundColor: colors.mist,
            marginBottom: 6,
          }}
        />
        <Row justify="space-between" style={{ paddingHorizontal: 20, paddingVertical: 8 }}>
          <Text variant="heading" style={{ fontSize: 18 }} accessibilityRole="header">
            {title}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.t('common.close')}
            onPress={onClose}
            hitSlop={10}
            style={{
              width: 44,
              height: 44,
              borderRadius: radii.sm,
              backgroundColor: colors.canvas,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={20} color={colors.ink} />
          </Pressable>
        </Row>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 8, gap: 8 }}>
          {children}
        </ScrollView>
        {footer ? <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>{footer}</View> : null}
      </View>
    </Modal>
  );
}

export type PickerOption<T extends string> = {
  value: T;
  title: string;
  meta?: string;
  icon: LucideIcon;
};

type PickerProps<T extends string> = {
  visible: boolean;
  title: string;
  options: PickerOption<T>[];
  selected: T | null;
  onSelect: (value: T) => void;
  onClose: () => void;
  empty?: string;
};

export function PickerSheet<T extends string>({
  visible,
  title,
  options,
  selected,
  onSelect,
  onClose,
  empty,
}: PickerProps<T>) {
  const t = useT();

  return (
    <Sheet visible={visible} title={title} onClose={onClose}>
      {options.length === 0 ? (
        <Text style={{ padding: 12 }}>{empty ?? t.t('common.nothingToChoose')}</Text>
      ) : null}
      {options.map((option) => {
        const active = option.value === selected;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            onPress={() => {
              onSelect(option.value);
              onClose();
            }}
            style={({ pressed }) => ({
              borderRadius: 18,
              padding: 12,
              backgroundColor: active ? colors.limeWash : pressed ? colors.canvas : colors.white,
            })}
          >
            <Row>
              <Bubble
                icon={option.icon}
                size={40}
                background={active ? colors.lime : colors.canvas}
              />
              <Col style={{ flex: 1 }}>
                <Text weight="bold" style={{ fontSize: 15 }}>
                  {option.title}
                </Text>
                {option.meta ? <Text variant="caption">{option.meta}</Text> : null}
              </Col>
              {active ? <Check size={20} color={colors.leaf} /> : null}
            </Row>
          </Pressable>
        );
      })}
    </Sheet>
  );
}
