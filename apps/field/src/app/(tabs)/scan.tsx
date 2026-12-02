import { router } from 'expo-router';
import { History, ScanLine } from 'lucide-react-native';

import { useLocalQuery } from '@/FieldAppProvider';
import { Scanner } from '@/features/scanner/Scanner';
import { Card, ListItem, Screen, Text } from '@/ui/components';
import { colors } from '@/ui/theme';
import { useT } from '@/i18n/language';

export default function ScanScreen() {
  const t = useT();
  const { data: recent = [] } = useLocalQuery((app) => app.batches.open('crate', 5), ['batches']);
  const open = (code: string) => router.push({ pathname: '/crate/[code]', params: { code } });

  return (
    <Screen
      back={false}
      title={t.t('scan.title')}
      subtitle={t.t('scan.subtitle')}
      stage={{ label: t.t('scan.trace'), icon: ScanLine }}
    >
      <Card padded={false} style={{ padding: 10 }}>
        <Scanner onCode={open} />
      </Card>
      {recent.length > 0 ? (
        <Card style={{ paddingVertical: 12 }}>
          <Text variant="eyebrow">{t.t('scan.recent')}</Text>
          {recent.map((crate) => (
            <ListItem
              key={crate.code}
              icon={History}
              bubble={{ background: colors.canvas, size: 36 }}
              title={
                <Text mono weight="bold" style={{ fontSize: 14 }}>
                  {crate.code}
                </Text>
              }
              meta={t.t('scan.recentMeta', {
                grade: crate.grade ?? '—',
                source: crate.parents[0] ?? '—',
              })}
              onPress={() => open(crate.code)}
              chevron
            />
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}
