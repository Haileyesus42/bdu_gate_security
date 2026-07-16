import { eq } from 'drizzle-orm';

import type { Laptop, Student } from '@/data/types';

import { db } from '../client';
import { laptops, students } from '../schema';

export function upsertStudents(rows: Student[]): void {
  for (const row of rows) {
    db.insert(students)
      .values(row)
      .onConflictDoUpdate({
        target: students.studentId,
        set: { fullName: row.fullName, department: row.department, registeredAt: row.registeredAt },
      })
      .run();
  }
}

export function upsertLaptops(rows: Laptop[]): void {
  for (const row of rows) {
    db.insert(laptops)
      .values(row)
      .onConflictDoUpdate({
        target: laptops.serialNumber,
        set: { brand: row.brand, model: row.model, studentId: row.studentId },
      })
      .run();
  }
}

export function getAllStudents(): Student[] {
  return db.select().from(students).all();
}

export function getAllLaptops(): Laptop[] {
  return db.select().from(laptops).all();
}

export function findStudent(studentId: string): Student | undefined {
  return db.select().from(students).where(eq(students.studentId, studentId.trim().toUpperCase())).get();
}

export function findLaptopBySerial(serial: string): Laptop | undefined {
  return db.select().from(laptops).where(eq(laptops.serialNumber, serial.trim().toUpperCase())).get();
}

export function findLaptopByStudent(studentId: string): Laptop | undefined {
  return db.select().from(laptops).where(eq(laptops.studentId, studentId)).get();
}
