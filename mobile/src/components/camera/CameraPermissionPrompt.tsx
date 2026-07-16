import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Colors, Spacing } from '@/constants/theme';

export function CameraPermissionPrompt({ message, onRequest }: { message: string; onRequest: () => void }) {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.badge}>
        <Icon name="camera-outline" size={30} color={Colors.white} />
      </View>
      <AppText variant="displaySm" color={Colors.ink} style={styles.title}>
        Camera access needed
      </AppText>
      <AppText variant="bodyMedium" color={Colors.muted} style={styles.message}>
        {message}
      </AppText>
      <Button label="Allow camera access" onPress={onRequest} style={styles.btn} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three, paddingHorizontal: Spacing.six },
  badge: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  title: { textAlign: 'center' },
  message: { textAlign: 'center', marginBottom: Spacing.three },
  btn: { paddingHorizontal: Spacing.seven },
});
