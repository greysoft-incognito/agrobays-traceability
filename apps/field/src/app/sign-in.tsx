import { router } from 'expo-router';
import { ArrowRight, Phone } from 'lucide-react-native';
import { useState } from 'react';

import { useFieldApp } from '@/FieldAppProvider';
import { ApiError } from '@/sync/types';
import { AuthLayout, Bubble, Button, Card, InputBox, OfflineNote, Text } from '@/ui/components';
import { colors } from '@/ui/theme';

export default function SignInScreen() {
  const app = useFieldApp();
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ready = phone.replace(/\D/g, '').length >= 10;

  const submit = async () => {
    setBusy(true);
    setError(null);

    try {
      await app.auth.requestCode(phone);
      router.push('/verify');
    } catch (e) {
      setError(
        e instanceof ApiError && e.isNetwork
          ? 'No signal. Sign-in needs a connection the first time.'
          : e instanceof Error
            ? e.message
            : 'Something went wrong',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title={'Sign in with\nyour phone'}
      subtitle="We'll text you a 6-digit code. No password needed."
      footer={
        <Button
          label="Text me a code"
          iconAfter={ArrowRight}
          onPress={submit}
          busy={busy}
          disabled={!ready}
        />
      }
    >
      <Card style={{ gap: 14, padding: 22 }}>
        <Text variant="eyebrow" nativeID="phone-label">
          Phone number
        </Text>
        <InputBox
          accessibilityLabelledBy="phone-label"
          height={58}
          fontSize={18}
          invalid={!!error}
          prefix={
            <Text weight="bold" color={colors.inkMuted} style={{ fontSize: 18 }}>
              +234
            </Text>
          }
          value={phone}
          onChangeText={setPhone}
          placeholder="803 000 0000"
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          autoComplete="tel"
          autoFocus
          onSubmitEditing={() => ready && submit()}
        />
        {error ? (
          <Text weight="semibold" color={colors.danger} accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : null}
      </Card>

      <Card tone="lime" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Bubble icon={Phone} background={colors.lime} />
        <Text style={{ flex: 1 }} color={colors.limeInk}>
          Use the number your supervisor registered for you.
        </Text>
      </Card>

      <OfflineNote />
    </AuthLayout>
  );
}
