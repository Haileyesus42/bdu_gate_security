import type { Gatekeeper, Laptop, ScanEvent, Student } from '@/data/types';

import { apiRequest } from './client';

// Mirrors backend/api/app/schemas.py exactly (ARCHITECTURE.md §4) — same camelCase
// field names both sides, so no translation layer is needed between the two.

export type LoginResponse = { token: string; refreshToken: string; gatekeeper: Gatekeeper };

export function login(gatekeeperId: string, pin: string): Promise<LoginResponse> {
  return apiRequest('/auth/login', { method: 'POST', body: { gatekeeperId, pin }, auth: false });
}

export function logout(): Promise<void> {
  return apiRequest('/auth/logout', { method: 'POST' });
}

export function startShift(): Promise<{ shiftStartedAt: string | null }> {
  return apiRequest('/shifts/start', { method: 'POST' });
}

export function endShift(): Promise<{ shiftStartedAt: string | null }> {
  return apiRequest('/shifts/end', { method: 'POST' });
}

export type RosterSyncResponse = { students: Student[]; laptops: Laptop[]; cursor: string };

export function syncRoster(since: string | null): Promise<RosterSyncResponse> {
  const query = since ? `?since=${encodeURIComponent(since)}` : '';
  return apiRequest(`/sync/roster${query}`);
}

export function createStudent(student: Omit<Student, 'registeredAt'>): Promise<Student> {
  return apiRequest('/students', { method: 'POST', body: student });
}

export function createLaptop(laptop: Laptop): Promise<Laptop> {
  return apiRequest('/laptops', { method: 'POST', body: laptop });
}

export type ScanBatchResponse = { accepted: string[]; rejected: { id: string; reason: string }[] };

export function submitScans(scans: ScanEvent[]): Promise<ScanBatchResponse> {
  return apiRequest('/scans/batch', { method: 'POST', body: { scans } });
}

export type ScanListResponse = { scans: ScanEvent[]; cursor: string };

export function listScans(since: string | null, gateStation?: string): Promise<ScanListResponse> {
  const params = new URLSearchParams();
  if (since) params.set('since', since);
  if (gateStation) params.set('gateStation', gateStation);
  const query = params.toString() ? `?${params.toString()}` : '';
  return apiRequest(`/scans${query}`);
}

export type ScanSummaryResponse = { total: number; matches: number; mismatches: number };

export function scanSummary(gatekeeperId?: string, date?: string): Promise<ScanSummaryResponse> {
  const params = new URLSearchParams();
  if (gatekeeperId) params.set('gatekeeperId', gatekeeperId);
  if (date) params.set('date', date);
  const query = params.toString() ? `?${params.toString()}` : '';
  return apiRequest(`/scans/summary${query}`);
}

export type OcrSerialResponse = {
  serialNumber: string | null;
  confidence: number;
  rawText: string;
  belowConfidenceThreshold: boolean;
};

/** photoUri is a local file:// URI from expo-camera's takePictureAsync. */
export function recognizeSerial(photoUri: string): Promise<OcrSerialResponse> {
  const formData = new FormData();
  formData.append('image', {
    uri: photoUri,
    name: 'capture.jpg',
    type: 'image/jpeg',
  } as unknown as Blob);
  return apiRequest('/ocr/serial', { method: 'POST', formData });
}
