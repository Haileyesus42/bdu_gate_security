import { create } from 'zustand';

import * as api from '@/api/endpoints';
import type { ScanEvent } from '@/data/types';
import * as queries from '@/db/queries/scans';

export type ScanStats = { total: number; matches: number; mismatches: number; matchRate: number };

/** Plain function, not a store method: a Zustand selector like
 * `useScansStore((s) => s.stats())` returns a brand-new object every call, which
 * breaks useSyncExternalStore's reference-equality check and causes an infinite
 * render loop ("getSnapshot should be cached"). Compute this in the component with
 * useMemo instead — see (app)/index.tsx, history/index.tsx, profile.tsx. */
export function computeScanStats(scans: ScanEvent[]): ScanStats {
  const total = scans.length;
  const matches = scans.filter((s) => s.result === 'verified').length;
  const mismatches = total - matches;
  return { total, matches, mismatches, matchRate: total === 0 ? 0 : (matches / total) * 100 };
}

type ScansState = {
  scans: ScanEvent[];
  syncingOutbox: boolean;
  loadFromDb: () => void;
  /** ARCHITECTURE.md §3: every verification writes to SQLite first (this is what
   * Home and History read from) — syncing to the server happens after, best-effort. */
  addScan: (scan: Omit<ScanEvent, 'syncedAt'>) => void;
  /** Pushes any scan still missing syncedAt. Safe to call repeatedly / on reconnect —
   * POST /scans/batch is idempotent on the scan's id. */
  syncOutbox: () => Promise<void>;
};

export const useScansStore = create<ScansState>((set, get) => ({
  scans: [],
  syncingOutbox: false,

  loadFromDb: () => {
    set({ scans: queries.getAllScans() });
  },

  addScan: (scan) => {
    const record: ScanEvent = { ...scan, syncedAt: null };
    queries.insertScan(record);
    set((state) => ({ scans: [record, ...state.scans] }));
    get().syncOutbox();
  },

  syncOutbox: async () => {
    if (get().syncingOutbox) return;
    const pending = queries.getPendingScans();
    if (pending.length === 0) return;

    set({ syncingOutbox: true });
    try {
      const { accepted } = await api.submitScans(pending);
      if (accepted.length > 0) {
        const syncedAt = new Date().toISOString();
        queries.markScansSynced(accepted, syncedAt);
        set({ scans: queries.getAllScans() });
      }
    } catch {
      // No connectivity or the server's unreachable — the scan stays in the
      // outbox (syncedAt: null) and the next syncOutbox() call retries it.
    } finally {
      set({ syncingOutbox: false });
    }
  },
}));
