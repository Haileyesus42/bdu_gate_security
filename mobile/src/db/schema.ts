import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

/** Mirrors backend/api/app/models.py (ARCHITECTURE.md §3/§4) — the local roster and
 * scan log this schema stores are what makes gate verification work with zero
 * connectivity: reads never hit the network, only the outbox push does. */

export const students = sqliteTable('students', {
  studentId: text('student_id').primaryKey(),
  fullName: text('full_name').notNull(),
  department: text('department').notNull(),
  registeredAt: text('registered_at').notNull(),
});

export const laptops = sqliteTable('laptops', {
  serialNumber: text('serial_number').primaryKey(),
  brand: text('brand').notNull(),
  model: text('model').notNull(),
  studentId: text('student_id').notNull(),
});

export const scans = sqliteTable('scans', {
  id: text('id').primaryKey(),
  studentId: text('student_id').notNull(),
  laptopSerial: text('laptop_serial').notNull(),
  result: text('result', { enum: ['verified', 'mismatch'] }).notNull(),
  scannedAt: text('scanned_at').notNull(),
  gatekeeperId: text('gatekeeper_id').notNull(),
  gateStation: text('gate_station').notNull(),
  // null == still in the outbox, not yet acknowledged by the server.
  syncedAt: text('synced_at'),
});

/** Single-row-per-key settings table — currently just the roster sync cursor, but a
 * natural place for other small persisted client state later. */
export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});
