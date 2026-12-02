import { router } from 'expo-router';
import { ChevronLeft, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radii, shadows } from '../theme';
import { NetStatus } from './NetStatus';
import { Text } from './Text';
import { useT } from '@/i18n/language';

type Props = {
  title: string;
  subtitle?: ReactNode;
  stage?: { label: string; icon: LucideIcon };
  status?: ReactNode;
  back?: boolean;
  footer?: ReactNode;
  children: ReactNode;
};

export function Screen({ title, subtitle, stage, status, back = true, footer, children }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.canvas }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View
        style={{
          backgroundColor: colors.forest,
          paddingTop: insets.top + 18,
          paddingHorizontal: 20,
          paddingBottom: 64,
          gap: 14,
        }}
      >
        <View
          style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
        >
          {back ? <BackButton /> : <View />}
          {status ?? <NetStatus />}
        </View>

        <View style={{ gap: 8 }}>
          {stage ? <StageChip {...stage} /> : null}
          <Text variant="title" color={colors.white} accessibilityRole="header">
            {title}
          </Text>
          {typeof subtitle === 'string' ? (
            <Text color={colors.onDarkMuted}>{subtitle}</Text>
          ) : (
            subtitle
          )}
        </View>
      </View>

      <ScrollView
        style={{ flex: 1, marginTop: -44 }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, gap: 12 }}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>

      {footer ? <Footer>{footer}</Footer> : null}
    </KeyboardAvoidingView>
  );
}

export function Footer({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        backgroundColor: colors.white,
        borderTopLeftRadius: radii.sheet,
        borderTopRightRadius: radii.sheet,
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: Math.max(insets.bottom, 12) + 14,
        gap: 8,
        ...shadows.sheet,
      }}
    >
      {children}
    </View>
  );
}

export function StageChip({ label, icon: Icon }: { label: string; icon: LucideIcon }) {
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        height: 28,
        paddingHorizontal: 12,
        borderRadius: radii.pill,
        backgroundColor: colors.lime,
      }}
    >
      <Icon size={14} color={colors.forest} strokeWidth={2.2} />
      <Text variant="caption" weight="bold">
        {label}
      </Text>
    </View>
  );
}

function BackButton() {
  const t = useT();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.t('common.back')}
      hitSlop={8}
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        borderRadius: radii.sm,
        backgroundColor: pressed ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.08)',
        alignItems: 'center',
        justifyContent: 'center',
      })}
    >
      <ChevronLeft size={22} color={colors.white} />
    </Pressable>
  );
}
