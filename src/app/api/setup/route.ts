import { NextResponse } from 'next/server';
import { getDbConnection } from '@/lib/db';
import fs from 'fs';
import path from 'path';

export async function GET() {
  let connection;
  const results = [];
  try {
    connection = await getDbConnection();
    const ddlPath = path.join(process.cwd(), 'sql', 'ddl.sql');

    // Check if the script exists
    if (!fs.existsSync(ddlPath)) {
      return NextResponse.json({ error: `DDL file not found at ${ddlPath}` }, { status: 404 });
    }

    const ddlContent = fs.readFileSync(ddlPath, 'utf8');

    // Split the SQL statements based on semicolons (basic parsing)
    // Filters out empty lines and comments
    const statements = ddlContent
      .replace(/--.*/g, '') // remove line comments
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    for (const stmt of statements) {
      try {
        await connection.execute(stmt);
        results.push({ stmt: stmt.substring(0, 30) + '...', status: 'success' });
      } catch (err: any) {
        // ORA-00955 means name is already used by an existing object (which is fine)
        if (err.message && err.message.includes('ORA-00955')) {
          results.push({ stmt: stmt.substring(0, 30) + '...', status: 'already exists' });
        } else {
          results.push({ stmt: stmt.substring(0, 30) + '...', status: 'error', details: err.message });
        }
      }
    }

    // Optionally: Seed a mockup patient and doctor so the dashboard isn't completely empty
    try {
      await connection.execute(`
        INSERT INTO Patient (patient_id, first_name, last_name, age, gender, blood_type, diabetes_type)
        VALUES (1, 'John', 'Doe', 45, 'Male', 'O+', 'Type 2')
      `);
      results.push({ stmt: "Seed Mock Patient", status: "success" });
    } catch (err: any) {
      if (err.message && err.message.includes('ORA-00001')) { // Unique constraint violation
        results.push({ stmt: "Seed Mock Patient", status: "already exists" });
      } else {
        results.push({ stmt: "Seed Mock Patient", status: "error", details: err.message });
      }
    }

    try {
      await connection.execute(`
        INSERT INTO Doctor (doctor_id, name, specialization)
        VALUES (101, 'Dr. Smith', 'Endocrinologist')
      `);
      results.push({ stmt: "Seed Mock Doctor", status: "success" });
    } catch (err: any) {
      if (err.message && err.message.includes('ORA-00001')) {
        results.push({ stmt: "Seed Mock Doctor", status: "already exists" });
      } else {
        results.push({ stmt: "Seed Mock Doctor", status: "error", details: err.message });
      }
    }

    // Link them together
    try {
      await connection.execute(`
        INSERT INTO Patient_Doctor (patient_id, doctor_id)
        VALUES (1, 101)
      `);
      results.push({ stmt: "Link Patient & Doctor", status: "success" });
    } catch (err: any) {
      if (err.message && err.message.includes('ORA-00001')) {
        results.push({ stmt: "Link Patient & Doctor", status: "already exists" });
      } else {
        results.push({ stmt: "Link Patient & Doctor", status: "error", details: err.message });
      }
    }

    return NextResponse.json({ message: "Database Setup Processed", results });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
}
