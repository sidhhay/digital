import { NextResponse } from 'next/server';
import { getDbConnection } from '@/lib/db';

const normalizeRow = (row: any) =>
  Object.fromEntries(Object.entries(row).map(([key, value]) => [key.toLowerCase(), value]));

export async function GET() {
  let connection;
  try {
    connection = await getDbConnection();
    const result = await connection.execute(`SELECT * FROM Doctor ORDER BY doctor_id`);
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

export async function POST(request: Request) {
  let connection;
  try {
    const body = await request.json();
    const { name, specialization } = body;

    if (!name || !specialization) {
      return NextResponse.json({ error: 'Name and specialization are required.' }, { status: 400 });
    }

    connection = await getDbConnection();
    const maxIdResult = await connection.execute(`SELECT COALESCE(MAX(doctor_id), 0) + 1 AS MAX_ID FROM Doctor`);
    const nextRows: any = maxIdResult.rows;
    const nextId = nextRows && nextRows.length > 0 ? (nextRows[0].MAX_ID || nextRows[0].max_id) : 1;

    await connection.execute(
      `INSERT INTO Doctor (doctor_id, name, specialization) VALUES (:1, :2, :3)`,
      [Number(nextId), name, specialization]
    );

    return NextResponse.json({ success: true, doctor_id: nextId });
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
