import { desc, eq, inArray, isNull } from 'drizzle-orm';

import type { ScanEvent } from '@/data/types';

import { db } from '../client';
import { scans } from '../schema';

export function insertScan(scan: ScanEvent): void {
  db.insert(scans).values(scan).run();
}

export function getAllScans(): ScanEvent[] {
  return db.select().from(scans).orderBy(desc(scans.scannedAt)).all() as ScanEvent[];
}

export function getPendingScans(): ScanEvent[] {
  return db.select().from(scans).where(isNull(scans.syncedAt)).all() as ScanEvent[];
}

export function markScansSynced(ids: string[], syncedAt: string): void {
  if (ids.length === 0) return;
  db.update(scans).set({ syncedAt }).where(inArray(scans.id, ids)).run();
}

export function findScan(id: string): ScanEvent | undefined {
  return db.select().from(scans).where(eq(scans.id, id)).get() as ScanEvent | undefined;
}
