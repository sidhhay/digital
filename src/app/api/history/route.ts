import { NextResponse } from 'next/server';
import { getDbConnection } from '@/lib/db';

const normalizeRow = (row: any) =>
  Object.fromEntries(Object.entries(row).map(([key, value]) => [key.toLowerCase(), value]));

export async function GET(request: Request) {
  let connection;
  try {
    const { searchParams } = new URL(request.url);
    const patientId = searchParams.get('patientId');

    if (!patientId) {
      return NextResponse.json({ error: 'patientId is required.' }, { status: 400 });
    }

    connection = await getDbConnection();
    const result = await connection.execute(
      `SELECT * FROM Medical_History WHERE patient_id = :1 ORDER BY diagnosis_date DESC`,
      [Number(patientId)]
    );
    return NextResponse.json((result.rows || []).map(normalizeRow));
  } catch (err: any) {
    // If table doesn't exist, return empty array instead of error
    if (err.code === 'ORA-00942') {
      return NextResponse.json([]);
    }
    console.error(err);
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

export async function POST(request: Request) {
  let connection;
  try {
    const body = await request.json();
    const { patient_id, condition, diagnosis_date, notes } = body;

    if (!patient_id || !condition || !diagnosis_date) {
      return NextResponse.json({ error: 'patient_id, condition, and diagnosis_date are required.' }, { status: 400 });
    }

    connection = await getDbConnection();
    const maxIdResult = await connection.execute(`SELECT COALESCE(MAX(history_id), 0) + 1 AS MAX_ID FROM Medical_History`);
    const nextRows: any = maxIdResult.rows;
    const nextId = nextRows && nextRows.length > 0 ? (nextRows[0].MAX_ID || nextRows[0].max_id) : 1;

    await connection.execute(
      `INSERT INTO Medical_History (history_id, patient_id, condition, diagnosis_date, notes) VALUES (:1, :2, :3, TO_DATE(:4, 'YYYY-MM-DD'), :5)`,
      [Number(nextId), Number(patient_id), condition, diagnosis_date, notes || '']
    );

    return NextResponse.json({ success: true, history_id: nextId });
  } catch (err: any) {
    console.error(err);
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