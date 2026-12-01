import {
  JetBrainsMono_500Medium,
  JetBrainsMono_600SemiBold,
} from '@expo-google-fonts/jetbrains-mono';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useSessionStore } from '@/auth/sessionStore';
import { FieldAppProvider } from '@/FieldAppProvider';
import { colors } from '@/ui/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
    JetBrainsMono_500Medium,
    JetBrainsMono_600SemiBold,
  });

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <FieldAppProvider fallback={<Splash />}>
        {fontsLoaded ? <Navigator /> : <Splash />}
      </FieldAppProvider>
    </SafeAreaProvider>
  );
}

function Navigator() {
  const status = useSessionStore((state) => state.status);

  useEffect(() => {
    if (status !== 'loading') {
      void SplashScreen.hideAsync();
    }
  }, [status]);

  if (status === 'loading') {
    return <Splash />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.canvas },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Protected guard={status === 'signedIn'}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="origin" />
        <Stack.Screen name="production" />
        <Stack.Screen name="collect" />
        <Stack.Screen name="storage" />
        <Stack.Screen name="receive" />
        <Stack.Screen name="grade" />
        <Stack.Screen name="pack" />
        <Stack.Screen name="dispatch" />
        <Stack.Screen name="deliver" />
        <Stack.Screen name="crate/[code]" />
        <Stack.Screen name="correct/[eventId]" />
        <Stack.Screen name="saved" options={{ animation: 'fade', gestureEnabled: false }} />
      </Stack.Protected>
      <Stack.Protected guard={status === 'signedOut'}>
        <Stack.Screen name="sign-in" />
        <Stack.Screen name="verify" />
      </Stack.Protected>
    </Stack>
  );
}

function Splash() {
  return <View style={{ flex: 1, backgroundColor: colors.forest }} />;
}
