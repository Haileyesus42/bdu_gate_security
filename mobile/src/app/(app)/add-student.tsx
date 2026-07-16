import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiError } from '@/api/client';
import { ScreenHeader } from '@/components/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InputField } from '@/components/ui/InputField';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { useRosterStore } from '@/stores/roster';

export default function AddStudentScreen() {
  const registerStudent = useRosterStore((s) => s.registerStudent);
  const registerLaptop = useRosterStore((s) => s.registerLaptop);

  const [studentId, setStudentId] = useState('');
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('');
  const [serial, setSerial] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = [studentId, fullName, department, serial, brand, model].every(
    (v) => v.trim().length > 0
  );

  async function handleSubmit() {
    setError(null);
    setSubmitting(true);
    try {
      const student = await registerStudent({
        studentId: studentId.trim().toUpperCase(),
        fullName: fullName.trim(),
        department: department.trim(),
      });
      await registerLaptop({
        serialNumber: serial.trim().toUpperCase(),
        brand: brand.trim(),
        model: model.trim(),
        studentId: student.studentId,
      });
      router.back();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not register student — check your connection');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader title="Register student" />
      <ScrollView contentContainerStyle={styles.content}>
        <Card title="Student information">
          <InputField
            label="Student ID"
            icon="card-outline"
            placeholder="BIT2024001"
            autoCapitalize="characters"
            value={studentId}
            onChangeText={setStudentId}
          />
          <InputField
            label="Full name"
            icon="person-outline"
            placeholder="Mekdes Tesfaye"
            value={fullName}
            onChangeText={setFullName}
          />
          <InputField
            label="Department"
            icon="business-outline"
            placeholder="Computer science"
            value={department}
            onChangeText={setDepartment}
            containerStyle={styles.lastField}
          />
        </Card>

        <Card title="Laptop information">
          <InputField
            label="Serial number"
            icon="barcode-outline"
            placeholder="SN-ABC123XYZ"
            autoCapitalize="characters"
            value={serial}
            onChangeText={setSerial}
          />
          <View style={styles.grid2}>
            <InputField
              label="Brand"
              icon="pricetag-outline"
              placeholder="Dell"
              value={brand}
              onChangeText={setBrand}
              containerStyle={styles.gridInput}
            />
            <InputField
              label="Model"
              icon="laptop-outline"
              placeholder="XPS 13"
              value={model}
              onChangeText={setModel}
              containerStyle={styles.gridInput}
            />
          </View>
        </Card>

        <View style={styles.notice}>
          <AppText variant="caption" color={Colors.navy} style={styles.noticeText}>
            The serial number is used for gate verification. Confirm it matches the physical sticker before saving.
          </AppText>
        </View>

        {error ? (
          <AppText variant="caption" color={Colors.danger} style={styles.error}>
            {error}
          </AppText>
        ) : null}

        <Button
          label="Register student"
          onPress={handleSubmit}
          loading={submitting}
          disabled={!canSubmit}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.paper },
  content: { padding: Spacing.five, paddingBottom: Spacing.seven },
  lastField: { marginBottom: 0 },
  grid2: { flexDirection: 'row', gap: Spacing.three },
  gridInput: { flex: 1, marginBottom: 0 },
  notice: {
    backgroundColor: Colors.accentTint,
    borderRadius: Radii.sm,
    padding: Spacing.four,
    marginBottom: Spacing.four,
  },
  noticeText: { lineHeight: 16 },
  error: { textAlign: 'center', marginBottom: Spacing.three },
});
