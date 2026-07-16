import { CameraView, useCameraPermissions } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { recognizeSerial as apiRecognizeSerial } from '@/api/endpoints';
import { CameraPermissionPrompt } from '@/components/camera/CameraPermissionPrompt';
import { FloatingPill } from '@/components/camera/FloatingPill';
import { FocusMask } from '@/components/camera/FocusMask';
import { ScanHeader } from '@/components/camera/ScanHeader';
import { ShutterButton } from '@/components/camera/ShutterButton';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { InputField } from '@/components/ui/InputField';
import { Sheet } from '@/components/ui/Sheet';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { useAuthStore } from '@/stores/auth';
import { useRosterStore } from '@/stores/roster';
import { useScansStore } from '@/stores/scans';

/**
 * Serial recognition is PaddleOCR-VLM, run server-side (ARCHITECTURE.md §6.1) via
 * POST /ocr/serial. Any failure — no connectivity, ocr-service down, low-confidence
 * read — falls through to manual entry (the offline path stays the only path when
 * OCR isn't available, rather than blocking the gate check).
 */
async function recognizeSerial(photoUri: string): Promise<string | null> {
  try {
    const result = await apiRecognizeSerial(photoUri);
    if (!result.serialNumber || result.belowConfidenceThreshold) return null;
    return result.serialNumber;
  } catch {
    return null;
  }
}

export default function ScanLaptopSerialScreen() {
  const insets = useSafeAreaInsets();
  const { studentId } = useLocalSearchParams<{ studentId?: string }>();
  const findStudent = useRosterStore((s) => s.findStudent);
  const findLaptopByStudent = useRosterStore((s) => s.findLaptopByStudent);
  const syncRoster = useRosterStore((s) => s.syncRoster);
  const gatekeeper = useAuthStore((s) => s.gatekeeper);
  const addScan = useScansStore((s) => s.addScan);

  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [serial, setSerial] = useState('');
  const [recognizing, setRecognizing] = useState(false);
  const [manualEntry, setManualEntry] = useState(false);
  const [result, setResult] = useState<'verified' | 'mismatch' | null>(null);
  const [checking, setChecking] = useState(false);

  const student = studentId ? findStudent(studentId) : undefined;

  async function handleCapture() {
    if (!cameraRef.current) return;
    setRecognizing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.6 });
      if (photo) {
        const recognized = await recognizeSerial(photo.uri);
        if (recognized) {
          setSerial(recognized);
          await evaluate(recognized);
        } else {
          setManualEntry(true);
        }
      }
    } finally {
      setRecognizing(false);
    }
  }

  /** Same reasoning as scan/student.tsx's handleMatch: a local miss on the
   * student's registered laptop might just be a roster cache that hasn't picked
   * up a very recent registration yet — sync once and re-check before deciding
   * it's a real mismatch. */
  async function evaluate(value: string) {
    let expected = student ? findLaptopByStudent(student.studentId) : undefined;
    if (!expected && student) {
      setChecking(true);
      try {
        await syncRoster();
      } catch {
        // no connectivity — fall through to the local (still possibly stale) result
      } finally {
        setChecking(false);
      }
      expected = findLaptopByStudent(student.studentId);
    }
    const matches = expected?.serialNumber.toUpperCase() === value.trim().toUpperCase();
    setResult(matches ? 'verified' : 'mismatch');
  }

  async function handleManualSubmit() {
    if (!serial.trim()) return;
    await evaluate(serial);
  }

  function finish() {
    if (!result || !student || !gatekeeper) {
      router.back();
      return;
    }
    addScan({
      id: `sc-${Date.now()}`,
      studentId: student.studentId,
      laptopSerial: serial.trim().toUpperCase(),
      result,
      scannedAt: new Date().toISOString(),
      gatekeeperId: gatekeeper.id,
      gateStation: gatekeeper.gateStation,
    });
    router.dismissTo('/');
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      {permission?.granted ? (
        // Overlay UI has to render as CameraView's *children*, not as siblings on
        // top of it — on Android, the native camera preview surface ignores normal
        // React Native sibling z-order and always paints above sibling views.
        // CameraView is specifically built to composite JS children above itself.
        <CameraView ref={cameraRef} style={StyleSheet.absoluteFill}>
          <FocusMask />
          <ScanHeader title="Align serial number" subtitle="Between the guide lines" />

          {!result && !manualEntry && (
            <View style={[styles.bottomFloating, { bottom: insets.bottom + Spacing.six }]}>
              <FloatingPill
                icon="create-outline"
                label="Enter serial manually"
                onPress={() => setManualEntry(true)}
              />
              <ShutterButton onPress={handleCapture} busy={recognizing} />
            </View>
          )}

          {!result && manualEntry && (
            <Sheet>
              <InputField
                label="Serial number"
                icon="barcode-outline"
                placeholder="SN-ABC123XYZ"
                autoCapitalize="characters"
                autoFocus
                value={serial}
                onChangeText={setSerial}
              />
              <View style={styles.btnRow}>
                <Button label="Cancel" variant="ghost" onPress={() => setManualEntry(false)} style={styles.flexBtn} />
                <Button
                  label="Verify"
                  onPress={handleManualSubmit}
                  loading={checking}
                  disabled={!serial.trim()}
                  style={styles.flexBtn}
                />
              </View>
            </Sheet>
          )}

          {result && (
            <Sheet>
              <View style={styles.verified}>
                <Icon
                  name={result === 'verified' ? 'checkmark-circle' : 'close-circle'}
                  size={20}
                  color={result === 'verified' ? Colors.success : Colors.danger}
                />
                <AppText variant="bodyMedium" color={result === 'verified' ? Colors.success : Colors.danger}>
                  {result === 'verified' ? 'Verified' : 'Mismatch'}
                </AppText>
              </View>
              <View style={styles.serialBox}>
                <AppText variant="monoLg">{serial.trim().toUpperCase()}</AppText>
                <AppText variant="caption">Laptop serial number</AppText>
              </View>
              <View style={styles.btnRow}>
                <Button
                  label="Scan again"
                  variant="ghost"
                  onPress={() => {
                    setResult(null);
                    setSerial('');
                    setManualEntry(false);
                  }}
                  style={styles.flexBtn}
                />
                <Button label="Done" onPress={finish} style={styles.flexBtn} />
              </View>
            </Sheet>
          )}
        </CameraView>
      ) : (
        <>
          <CameraPermissionPrompt
            message="Point the camera at the laptop's serial number sticker to photograph it."
            onRequest={requestPermission}
          />
          <ScanHeader title="Align serial number" subtitle="Between the guide lines" />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.paper },
  bottomFloating: { position: 'absolute', left: 0, right: 0, alignItems: 'center', gap: Spacing.five },
  verified: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    marginBottom: Spacing.four,
  },
  serialBox: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.lg,
    padding: Spacing.four,
    alignItems: 'center',
    marginBottom: Spacing.four,
  },
  btnRow: { flexDirection: 'row', gap: Spacing.three },
  flexBtn: { flex: 1 },
});
