import { create } from 'zustand';

import * as api from '@/api/endpoints';
import type { Laptop, Student } from '@/data/types';
import * as queries from '@/db/queries/roster';
import { getSetting, setSetting } from '@/db/queries/settings';

const ROSTER_CURSOR_KEY = 'rosterCursor';

type RosterState = {
  students: Student[];
  laptops: Laptop[];
  syncing: boolean;
  loaded: boolean;
  /** Loads whatever's already in SQLite into memory — instant, no network — so the
   * UI has data on cold start before syncRoster() gets a chance to run. */
  loadFromDb: () => void;
  /** ARCHITECTURE.md §3: the roster is synced ahead of time so student/laptop
   * lookups during a scan are always local — never a live request per scan. */
  syncRoster: () => Promise<void>;
  findStudent: (studentId: string) => Student | undefined;
  findLaptopBySerial: (serial: string) => Laptop | undefined;
  findLaptopByStudent: (studentId: string) => Laptop | undefined;
  registerStudent: (input: { studentId: string; fullName: string; department: string }) => Promise<Student>;
  registerLaptop: (input: Laptop) => Promise<Laptop>;
};

export const useRosterStore = create<RosterState>((set, get) => ({
  students: [],
  laptops: [],
  syncing: false,
  loaded: false,

  loadFromDb: () => {
    set({ students: queries.getAllStudents(), laptops: queries.getAllLaptops(), loaded: true });
  },

  syncRoster: async () => {
    if (get().syncing) return;
    set({ syncing: true });
    try {
      const cursor = getSetting(ROSTER_CURSOR_KEY);
      const { students, laptops, cursor: nextCursor } = await api.syncRoster(cursor);
      queries.upsertStudents(students);
      queries.upsertLaptops(laptops);
      setSetting(ROSTER_CURSOR_KEY, nextCursor);
      set({ students: queries.getAllStudents(), laptops: queries.getAllLaptops() });
    } finally {
      set({ syncing: false });
    }
  },

  // Reads go straight to SQLite rather than the in-memory copy — cheap (indexed
  // primary-key lookups) and always consistent with what registerStudent/Laptop or
  // the last sync just wrote, without needing every write path to also patch state.
  findStudent: (studentId) => queries.findStudent(studentId),
  findLaptopBySerial: (serial) => queries.findLaptopBySerial(serial),
  findLaptopByStudent: (studentId) => queries.findLaptopByStudent(studentId),

  registerStudent: async (input) => {
    const student = await api.createStudent(input);
    queries.upsertStudents([student]);
    set({ students: queries.getAllStudents() });
    return student;
  },

  registerLaptop: async (input) => {
    const laptop = await api.createLaptop(input);
    queries.upsertLaptops([laptop]);
    set({ laptops: queries.getAllLaptops() });
    return laptop;
  },
}));
