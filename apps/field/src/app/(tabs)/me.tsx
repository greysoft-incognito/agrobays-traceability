import { Building2, LogOut, MapPin, ShieldCheck, Smartphone } from 'lucide-react-native';

import { useSessionStore } from '@/auth/sessionStore';
import { useFieldApp } from '@/FieldAppProvider';
import { config } from '@/lib/config';
import { Button, Card, ListItem, Screen, Text } from '@/ui/components';
import { colors } from '@/ui/theme';

export default function MeScreen() {
  const app = useFieldApp();
  const actor = useSessionStore((state) => state.actor);
  const deviceId = useSessionStore((state) => state.deviceId);

  return (
    <Screen
      back={false}
      title={actor?.name ?? 'Me'}
      subtitle={actor?.roles.map((role) => role.replace(/_/g, ' ')).join(' · ')}
    >
      <Card style={{ paddingVertical: 6 }}>
        <ListItem icon={Building2} title={actor?.tenant.name ?? 'No workspace'} meta="Workspace" />
        <ListItem
          icon={MapPin}
          title={actor?.site?.name ?? 'No site'}
          meta={actor?.site?.locality ?? 'Site'}
        />
        <ListItem
          icon={ShieldCheck}
          title={`Works offline for ${config.offlineGraceDays} days`}
          meta="After each sign-in"
          bubble={{ background: colors.limeWash, color: colors.leaf }}
        />
        <ListItem
          icon={Smartphone}
          title={`Device ${deviceId?.slice(-8) ?? ''}`}
          meta={config.useMockApi ? 'Demo server' : config.apiUrl}
        />
      </Card>
      <Button tone="soft" icon={LogOut} label="Sign out" onPress={() => app.auth.signOut()} />
      <Text variant="caption" style={{ textAlign: 'center' }}>
        Signing out keeps unsynced entries on this phone.
      </Text>
    </Screen>
  );
}
