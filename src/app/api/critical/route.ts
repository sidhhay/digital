import { NextResponse } from 'next/server';
import { getDbConnection } from '@/lib/db';

const normalizeRow = (row: any) =>
  Object.fromEntries(Object.entries(row).map(([key, value]) => [key.toLowerCase(), value]));

export async function GET() {
  let connection;
  try {
    connection = await getDbConnection();
    const result = await connection.execute(
      `SELECT r.risk_id, r.patient_id, r.avg_glucose, r.risk_level, r.assessment_date, p.first_name, p.last_name, p.blood_type
       FROM Risk_Assessment r
       JOIN Patient p ON r.patient_id = p.patient_id
       WHERE r.risk_level IN ('High Risk', 'Critical')
       ORDER BY CASE WHEN r.risk_level = 'Critical' THEN 1 WHEN r.risk_level = 'High Risk' THEN 2 ELSE 3 END, r.assessment_date DESC`
    );
    return NextResponse.json((result.rows || []).map(normalizeRow));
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
