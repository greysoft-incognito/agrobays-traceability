import {
  Building2,
  Check,
  Languages,
  LogOut,
  MapPin,
  ShieldCheck,
  Smartphone,
} from 'lucide-react-native';
import { Pressable } from 'react-native';

import { useSessionStore } from '@/auth/sessionStore';
import { useFieldApp } from '@/FieldAppProvider';
import { languages, useLanguageStore, useT } from '@/i18n/language';
import { config } from '@/lib/config';
import { Bubble, Button, Card, Col, ListItem, Row, Screen, Text } from '@/ui/components';
import { colors, radii } from '@/ui/theme';

export default function MeScreen() {
  const app = useFieldApp();
  const t = useT();
  const setLanguage = useLanguageStore((state) => state.setLanguage);
  const actor = useSessionStore((state) => state.actor);
  const deviceId = useSessionStore((state) => state.deviceId);

  return (
    <Screen
      back={false}
      title={actor?.name ?? t.t('tabs.me')}
      subtitle={actor?.roles.map((role) => role.replace(/_/g, ' ')).join(' · ')}
    >
      <Card style={{ paddingVertical: 6 }}>
        <ListItem
          icon={Building2}
          title={actor?.tenant.name ?? t.t('me.noWorkspace')}
          meta={t.t('me.workspace')}
        />
        <ListItem
          icon={MapPin}
          title={actor?.site?.name ?? t.t('me.noSite')}
          meta={actor?.site?.locality ?? t.t('me.site')}
        />
        <ListItem
          icon={ShieldCheck}
          title={t.t('me.offlineDays', { days: config.offlineGraceDays })}
          meta={t.t('me.afterSignIn')}
          bubble={{ background: colors.limeWash, color: colors.leaf }}
        />
        <ListItem
          icon={Smartphone}
          title={t.t('me.device', { id: deviceId?.slice(-8) ?? '' })}
          meta={config.useMockApi ? t.t('me.demoServer') : config.apiUrl}
        />
      </Card>
      <Card style={{ gap: 12 }}>
        <Row>
          <Bubble icon={Languages} size={40} background={colors.limeWash} color={colors.leaf} />
          <Col style={{ flex: 1 }}>
            <Text variant="heading">{t.t('me.language')}</Text>
            <Text variant="caption">{t.t('me.languageHint')}</Text>
          </Col>
        </Row>
        <Row gap={8}>
          {languages.map((language) => {
            const selected = language.value === t.language;

            return (
              <Pressable
                key={language.value}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => {
                  setLanguage(language.value);
                  void app.kv.set('language', language.value);
                }}
                style={{
                  flex: 1,
                  minHeight: 52,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  borderRadius: radii.md,
                  backgroundColor: selected ? colors.forest : colors.canvas,
                }}
              >
                {selected ? <Check size={18} color={colors.lime} /> : null}
                <Text weight="bold" color={selected ? colors.lime : colors.ink}>
                  {language.name}
                </Text>
              </Pressable>
            );
          })}
        </Row>
      </Card>
      <Button
        tone="soft"
        icon={LogOut}
        label={t.t('me.signOut')}
        onPress={() => app.auth.signOut()}
      />
      <Text variant="caption" style={{ textAlign: 'center' }}>
        {t.t('me.signOutNote')}
      </Text>
    </Screen>
  );
}
