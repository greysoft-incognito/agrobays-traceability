import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../theme';
import { Brand } from './Brand';
import { Footer } from './Screen';
import { Text } from './Text';

type Props = { title: string; subtitle: ReactNode; footer: ReactNode; children: ReactNode };

export function AuthLayout({ title, subtitle, footer, children }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.canvas }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <LinearGradient
        colors={[colors.forestRaised, colors.forest, colors.forest]}
        locations={[0, 0.55, 1]}
        start={{ x: 1, y: 0 }}
        end={{ x: 0.2, y: 1 }}
        style={{ paddingTop: insets.top + 28, paddingHorizontal: 24, paddingBottom: 90, gap: 28 }}
      >
        <Brand />
        <View style={{ gap: 10 }}>
          <Text variant="display" color={colors.white} accessibilityRole="header">
            {title}
          </Text>
          {typeof subtitle === 'string' ? (
            <Text style={{ fontSize: 14 }} color={colors.onDarkMuted}>
              {subtitle}
            </Text>
          ) : (
            subtitle
          )}
        </View>
      </LinearGradient>

      <ScrollView
        style={{ flex: 1, marginTop: -56 }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, gap: 12 }}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>

      <Footer>{footer}</Footer>
    </KeyboardAvoidingView>
  );
}
