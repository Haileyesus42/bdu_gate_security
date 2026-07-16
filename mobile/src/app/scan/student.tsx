import { CameraView, scanFromURLAsync, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CameraPermissionPrompt } from '@/components/camera/CameraPermissionPrompt';
import { FloatingPill } from '@/components/camera/FloatingPill';
import { FocusMask } from '@/components/camera/FocusMask';
import { ScanHeader } from '@/components/camera/ScanHeader';
import { ShutterButton } from '@/components/camera/ShutterButton';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { IdCard } from '@/components/ui/IdCard';
import { InputField } from '@/components/ui/InputField';
import { Sheet } from '@/components/ui/Sheet';
import { Colors, Spacing } from '@/constants/theme';
import type { Student } from '@/data/types';
import { useRosterStore } from '@/stores/roster';

const BARCODE_TYPES = ['code128', 'qr', 'pdf417'] as const;

export default function ScanStudentIdScreen() {
  const insets = useSafeAreaInsets();
  const findStudent = useRosterStore((s) => s.findStudent);
  const syncRoster = useRosterStore((s) => s.syncRoster);
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [matched, setMatched] = useState<Student | null>(null);
  const [manualEntry, setManualEntry] = useState(false);
  const [manualId, setManualId] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [noBarcodeFound, setNoBarcodeFound] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [lookingUp, setLookingUp] = useState(false);

  /** A miss against the local roster cache could be a real "not registered" —
   * or it could be a student registered moments ago on this device (or another
   * one) whose write hasn't made it into this device's local cache yet. Rather
   * than surface "not found" on what might just be a stale cache, sync once and
   * re-check before giving up. Harmless/no-op if genuinely offline or genuinely
   * not registered — just costs one extra local lookup. */
  async function handleMatch(studentId: string) {
    const normalized = studentId.trim().toUpperCase();
    let student = findStudent(normalized);
    if (!student) {
      setLookingUp(true);
      try {
        await syncRoster();
      } catch {
        // no connectivity — fall through to the local (still possibly stale) result
      } finally {
        setLookingUp(false);
      }
      student = findStudent(normalized);
    }
    if (student) {
      setMatched(student);
      setNotFound(false);
      setNoBarcodeFound(false);
    } else {
      setNotFound(true);
    }
  }

  /** Manual fallback for when continuous live detection (onBarcodeScanned below)
   * isn't picking up the barcode — glare, angle, a card that won't sit still.
   * Takes a still photo and runs the same decoder against it directly. */
  async function handleCapture() {
    if (!cameraRef.current) return;
    setCapturing(true);
    setNoBarcodeFound(false);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      if (!photo) return;
      const results = await scanFromURLAsync(photo.uri, [...BARCODE_TYPES]);
      if (results.length > 0) {
        await handleMatch(results[0].data);
      } else {
        setNoBarcodeFound(true);
      }
    } finally {
      setCapturing(false);
    }
  }

  function reset() {
    setMatched(null);
    setNotFound(false);
    setManualEntry(false);
    setManualId('');
  }

  function confirm() {
    if (!matched) return;
    router.replace({ pathname: '/scan/laptop', params: { studentId: matched.studentId } });
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      {permission?.granted ? (
        // Overlay UI (mask, header, controls, sheets) has to render as CameraView's
        // *children*, not as siblings positioned on top of it — on Android, the
        // native camera preview surface ignores normal React Native sibling
        // z-order and always paints above sibling views, which is what was
        // making the whole panel show raw camera feed instead of our chrome.
        // CameraView is specifically built to composite JS children above itself.
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          barcodeScannerSettings={{ barcodeTypes: [...BARCODE_TYPES] }}
          onBarcodeScanned={({ data }) => {
            if (!matched) handleMatch(data);
          }}>
          <FocusMask />
          <ScanHeader title="Align ID barcode" subtitle="Between the guide lines" />

          {!matched && !manualEntry && (
            <View style={[styles.bottomFloating, { bottom: insets.bottom + Spacing.six }]}>
              {notFound ? (
                <View style={styles.toast}>
                  <Icon name="alert-circle-outline" size={16} color={Colors.danger} />
                  <AppText variant="caption" color={Colors.danger} style={styles.toastText}>
                    No student found for that ID.
                  </AppText>
                </View>
              ) : null}
              {noBarcodeFound ? (
                <View style={styles.toast}>
                  <Icon name="alert-circle-outline" size={16} color={Colors.danger} />
                  <AppText variant="caption" color={Colors.danger} style={styles.toastText}>
                    No barcode found in that photo. Try again.
                  </AppText>
                </View>
              ) : null}
              <FloatingPill
                icon="create-outline"
                label="Enter ID number manually"
                onPress={() => setManualEntry(true)}
              />
              <ShutterButton onPress={handleCapture} busy={capturing} />
            </View>
          )}

          {!matched && manualEntry && (
            <Sheet>
              <InputField
                label="Student ID"
                icon="card-outline"
                placeholder="BIT2024001"
                autoCapitalize="characters"
                autoFocus
                value={manualId}
                onChangeText={setManualId}
              />
              {notFound ? (
                <AppText variant="caption" color={Colors.danger} style={styles.sheetError}>
                  No student found for that ID. Try again.
                </AppText>
              ) : null}
              <View style={styles.btnRow}>
                <Button
                  label="Cancel"
                  variant="ghost"
                  onPress={() => {
                    setManualEntry(false);
                    setNotFound(false);
                  }}
                  style={styles.flexBtn}
                />
                <Button
                  label="Look up"
                  onPress={() => handleMatch(manualId)}
                  loading={lookingUp}
                  style={styles.flexBtn}
                />
              </View>
            </Sheet>
          )}

          {matched && (
            <Sheet>
              <View style={styles.verified}>
                <Icon name="checkmark-circle" size={20} color={Colors.success} />
                <AppText variant="bodyMedium" color={Colors.success}>
                  Student identified
                </AppText>
              </View>
              <View style={styles.idCardWrap}>
                <IdCard
                  fullName={matched.fullName}
                  subtitle={`${matched.studentId} · ${matched.department}`}
                  tone="default"
                />
              </View>
              <View style={styles.btnRow}>
                <Button label="Rescan" variant="ghost" onPress={reset} style={styles.flexBtn} />
                <Button label="Confirm" onPress={confirm} style={styles.flexBtn} />
              </View>
            </Sheet>
          )}
        </CameraView>
      ) : (
        <>
          <CameraPermissionPrompt
            message="Point the camera at a student's Align ID card to scan the barcode."
            onRequest={requestPermission}
          />
          <ScanHeader title="Align ID barcode" subtitle="Between the guide lines" />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.paper },
  bottomFloating: { position: 'absolute', left: 0, right: 0, alignItems: 'center', gap: Spacing.five },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.dangerTint,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    shadowColor: Colors.ink,
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  toastText: { fontWeight: '600' },
  sheetError: { marginTop: -Spacing.two, marginBottom: Spacing.three },
  verified: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.three, marginBottom: Spacing.four },
  idCardWrap: { marginBottom: Spacing.four },
  btnRow: { flexDirection: 'row', gap: Spacing.three },
  flexBtn: { flex: 1 },
});
