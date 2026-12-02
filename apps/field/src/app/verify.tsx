import { Redirect, router } from 'expo-router';
import { ArrowRight, Clock } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable } from 'react-native';

import { useSessionStore } from '@/auth/sessionStore';
import { useFieldApp } from '@/FieldAppProvider';
import { maskPhone } from '@/lib/format';
import { AuthLayout, Button, Card, OfflineNote, OtpInput, Row, Text } from '@/ui/components';
import { colors } from '@/ui/theme';
import { useT } from '@/i18n/language';

export default function VerifyScreen() {
  const app = useFieldApp();
  const t = useT();
  const phone = useSessionStore((state) => state.pendingPhone);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(45);

  useEffect(() => {
    const timer = setInterval(() => setResendIn((value) => Math.max(0, value - 1)), 1000);

    return () => clearInterval(timer);
  }, []);

  const verify = async (value = code) => {
    setBusy(true);
    setError(null);

    try {
      await app.auth.verify(value);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.t('common.somethingWrong'));
      setCode('');
    } finally {
      setBusy(false);
    }
  };

  const onChange = (value: string) => {
    setCode(value);

    if (value.length === 6) {
      void verify(value);
    }
  };

  const resend = async () => {
    if (!phone) {
      return;
    }

    const result = await app.auth.requestCode(phone);

    setResendIn(result.resend_in);
  };

  if (!phone) {
    return <Redirect href="/sign-in" />;
  }

  return (
    <AuthLayout
      title={t.t('auth.verifyTitle')}
      subtitle={
        <Text style={{ fontSize: 14 }} color={colors.onDarkMuted}>
          {t.t('auth.sentTo')}{' '}
          <Text weight="bold" color={colors.white}>
            {phone ? maskPhone(phone) : t.t('auth.yourPhone')}
          </Text>
        </Text>
      }
      footer={
        <Button
          label={t.t('auth.verify')}
          iconAfter={ArrowRight}
          onPress={() => verify()}
          busy={busy}
          disabled={code.length < 6}
        />
      }
    >
      <Card style={{ gap: 18, padding: 22 }}>
        <Text variant="eyebrow">{t.t('auth.code')}</Text>
        <OtpInput value={code} onChange={onChange} invalid={!!error} />
        {error ? (
          <Text weight="semibold" color={colors.danger} accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : null}
        <Row justify="space-between">
          <Pressable
            accessibilityRole="button"
            disabled={resendIn > 0}
            onPress={resend}
            hitSlop={12}
          >
            <Row gap={6}>
              <Clock size={14} color={colors.inkMuted} />
              <Text>
                {resendIn > 0
                  ? t.t('auth.resendIn', { time: `0:${String(resendIn).padStart(2, '0')}` })
                  : t.t('auth.resend')}
              </Text>
            </Row>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={12}>
            <Text weight="bold" color={colors.leaf}>
              {t.t('auth.changeNumber')}
            </Text>
          </Pressable>
        </Row>
      </Card>

      <OfflineNote />
    </AuthLayout>
  );
}
