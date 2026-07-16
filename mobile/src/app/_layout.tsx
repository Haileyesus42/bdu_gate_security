import { IBMPlexMono_500Medium } from '@expo-google-fonts/ibm-plex-mono';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { Sora_500Medium, Sora_600SemiBold, Sora_700Bold } from '@expo-google-fonts/sora';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';

import { db } from '@/db/client';
import migrations from '@/db/migrations/migrations';
import { useAuthStore } from '@/stores/auth';
import { useRosterStore } from '@/stores/roster';
import { useScansStore } from '@/stores/scans';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Sora_500Medium,
    Sora_600SemiBold,
    Sora_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    IBMPlexMono_500Medium,
  });
  const { success: migrationsReady, error: migrationsError } = useMigrations(db, migrations);
  const authStatus = useAuthStore((s) => s.status);
  const hydrate = useAuthStore((s) => s.hydrate);
  const loadRosterFromDb = useRosterStore((s) => s.loadFromDb);
  const loadScansFromDb = useScansStore((s) => s.loadFromDb);
  const syncRoster = useRosterStore((s) => s.syncRoster);
  const syncOutbox = useScansStore((s) => s.syncOutbox);

  useEffect(() => {
    if (!migrationsReady) return;
    // Local-first reads come from SQLite immediately on cold start, before any
    // network sync has a chance to run (ARCHITECTURE.md §3).
    loadRosterFromDb();
    loadScansFromDb();
    hydrate();
  }, [migrationsReady, loadRosterFromDb, loadScansFromDb, hydrate]);

  useEffect(() => {
    // Roster sync + outbox flush on sign-in: refreshes the local-first reads
    // (student ID lookups, laptop lookups, scan history) as soon as there's a
    // session, per ARCHITECTURE.md §3 — not on every screen mount.
    if (migrationsReady && authStatus === 'signedIn') {
      syncRoster();
      syncOutbox();
    }
  }, [migrationsReady, authStatus, syncRoster, syncOutbox]);

  useEffect(() => {
    if (fontsLoaded && migrationsReady && authStatus !== 'loading') {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, migrationsReady, authStatus]);

  if (migrationsError) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text>Database setup failed: {migrationsError.message}</Text>
      </View>
    );
  }

  if (!fontsLoaded || !migrationsReady || authStatus === 'loading') {
    return null;
  }

  const signedIn = authStatus === 'signedIn';

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(app)" />
          <Stack.Screen
            name="scan"
            options={{
              presentation: 'formSheet',
              sheetAllowedDetents: [0.75],
              sheetCornerRadius: 24,
              sheetGrabberVisible: true,
              sheetExpandsWhenScrolledToEdge: false,
            }}
          />
        </Stack.Protected>
      </Stack>
    </>
  );
}
