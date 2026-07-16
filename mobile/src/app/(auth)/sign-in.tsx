import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { InputField } from '@/components/ui/InputField';
import { Colors, Spacing } from '@/constants/theme';
import { useAuthStore } from '@/stores/auth';

// Matches backend/api/app/seed.py's seeded gatekeeper — lets dev builds skip typing
// credentials while still exercising the real /auth/login endpoint, not a stub.
const DEV_GATEKEEPER_ID = 'GK-2024-008';
const DEV_PIN = '123456';

export default function SignInScreen() {
  const signIn = useAuthStore((s) => s.signIn);
  const [gatekeeperId, setGatekeeperId] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function attemptSignIn(id: string, pinValue: string) {
    setError(null);
    setSubmitting(true);
    const result = await signIn(id, pinValue);
    setSubmitting(false);
    if (!result.ok) setError(result.error);
  }

  const handleSubmit = () => attemptSignIn(gatekeeperId, pin);
  const handleDevSignIn = () => attemptSignIn(DEV_GATEKEEPER_ID, DEV_PIN);

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <View style={styles.content}>
          <View style={styles.brandmark}>
            <Icon name="laptop-outline" size={26} color={Colors.white} />
          </View>
          <AppText variant="display" style={styles.title}>
            Gatekeeper sign in
          </AppText>
          <AppText variant="caption" style={styles.subtitle}>
            Use the credentials issued by your admin
          </AppText>

          <InputField
            label="Gatekeeper ID"
            icon="key-outline"
            placeholder="GK-2024-008"
            autoCapitalize="characters"
            value={gatekeeperId}
            onChangeText={setGatekeeperId}
          />
          <InputField
            label="PIN"
            icon="lock-closed-outline"
            placeholder="Enter your 6-digit PIN"
            secureTextEntry
            keyboardType="number-pad"
            maxLength={6}
            value={pin}
            onChangeText={setPin}
          />

          {error ? (
            <AppText variant="caption" color={Colors.danger} style={styles.error}>
              {error}
            </AppText>
          ) : null}

          <Button label="Sign in" onPress={handleSubmit} loading={submitting} style={styles.submit} />

          {__DEV__ ? (
            <Button
              label="Dev quick sign-in"
              variant="ghost"
              onPress={handleDevSignIn}
              loading={submitting}
              style={styles.devButton}
            />
          ) : null}

          <AppText variant="caption" style={styles.footer}>
            Lost your PIN?{' '}
            <Pressable hitSlop={8}>
              <AppText variant="caption" color={Colors.accent} style={styles.link}>
                Contact your admin
              </AppText>
            </Pressable>
          </AppText>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.paper },
  flex: { flex: 1 },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: Spacing.six },
  brandmark: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: Colors.navy,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.five,
  },
  title: { textAlign: 'center', marginBottom: 4 },
  subtitle: { textAlign: 'center', marginBottom: Spacing.six },
  error: { textAlign: 'center', marginBottom: Spacing.three },
  submit: { marginTop: Spacing.three },
  devButton: { marginTop: Spacing.three },
  footer: { textAlign: 'center', marginTop: Spacing.six },
  link: { fontWeight: '600' },
});
