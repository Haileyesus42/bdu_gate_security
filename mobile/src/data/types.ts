/** Mirrors the DTOs in ARCHITECTURE.md §4. Kept here so the mock data layer and the
 * future Drizzle schema / API client all agree on one shape. */

export type Gatekeeper = {
  id: string;
  name: string;
  gateStation: string;
  onDuty: boolean;
  shiftStartedAt: string | null;
};

export type Student = {
  studentId: string;
  fullName: string;
  department: string;
  registeredAt: string;
};

export type Laptop = {
  serialNumber: string;
  brand: string;
  model: string;
  studentId: string;
};

export type ScanResult = 'verified' | 'mismatch';

export type ScanEvent = {
  id: string;
  studentId: string;
  laptopSerial: string;
  result: ScanResult;
  scannedAt: string;
  gatekeeperId: string;
  gateStation: string;
  syncedAt: string | null;
};
