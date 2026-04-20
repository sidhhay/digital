import { NextResponse } from 'next/server';
import { getDbConnection } from '@/lib/db';

const normalizeRow = (row: any) =>
  Object.fromEntries(Object.entries(row).map(([key, value]) => [key.toLowerCase(), value]));

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const patientId = searchParams.get('patientId');

  let connection;
  try {
    connection = await getDbConnection();
    let query = `
      SELECT r.risk_id, r.patient_id, r.avg_glucose, r.risk_level, r.assessment_date, p.first_name, p.last_name
      FROM Risk_Assessment r
      JOIN Patient p ON r.patient_id = p.patient_id
    `;
    let params: any[] = [];

    if (patientId) {
      query += ` WHERE r.patient_id = :1 ORDER BY r.assessment_date DESC`;
      params = [Number(patientId)];
    } else {
      query += ` ORDER BY r.assessment_date DESC`;
    }

    const result = await connection.execute(query, params);
    return NextResponse.json((result.rows || []).map(normalizeRow));
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  } finally {
    if (connection) {
      try { await connection.close(); } catch (err) {}
    }
  }
}
