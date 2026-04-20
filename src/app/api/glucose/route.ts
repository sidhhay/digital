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
    let query = `SELECT * FROM Glucose_Reading`;
    let params: any[] = [];

    if (patientId) {
      query += ` WHERE patient_id = :1 ORDER BY reading_time DESC`;
      params = [Number(patientId)];
    } else {
      query += ` ORDER BY reading_time DESC`;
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

export async function POST(request: Request) {
  let connection;
  try {
    const body = await request.json();
    const { patient_id, glucose_level } = body;

    connection = await getDbConnection();

    // Get the next reading_id
    const maxIdResult = await connection.execute(
      `SELECT COALESCE(MAX(reading_id), 0) + 1 AS MAX_ID FROM Glucose_Reading`
    );
    const nextRows: any = maxIdResult.rows;
    // Oracle object notation from OUT_FORMAT_OBJECT
    const nextId = nextRows && nextRows.length > 0 ? (nextRows[0].MAX_ID || nextRows[0].max_id) : 1;

    // Insert new reading
    const result = await connection.execute(
      `INSERT INTO Glucose_Reading (reading_id, patient_id, glucose_level, reading_time)
       VALUES (:1, :2, :3, CURRENT_TIMESTAMP)`,
      [Number(nextId), Number(patient_id), Number(glucose_level)]
    );

    // Super simple risk assessment trigger mock for MVP
    let risk_level = "Normal";
    if (glucose_level > 180) risk_level = "High Risk";
    else if (glucose_level < 70) risk_level = "Critical";

    if (risk_level !== "Normal") {
       // Insert a risk assessment
       const maxRiskIdResult = await connection.execute(`SELECT COALESCE(MAX(risk_id), 0) + 1 AS MAX_ID FROM Risk_Assessment`);
       const riskRows: any = maxRiskIdResult.rows;
       const nextRiskId = riskRows && riskRows.length > 0 ? (riskRows[0].MAX_ID || riskRows[0].max_id) : 1;

       await connection.execute(`
          INSERT INTO Risk_Assessment (risk_id, patient_id, avg_glucose, risk_level, assessment_date)
          VALUES (:1, :2, :3, :4, CURRENT_TIMESTAMP)`,
          [Number(nextRiskId), Number(patient_id), Number(glucose_level), risk_level]
       );
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  } finally {
    if (connection) {
      try { await connection.close(); } catch (err) {}
    }
  }
}
