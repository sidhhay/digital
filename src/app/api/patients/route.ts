import { NextResponse } from 'next/server';
import { getDbConnection } from '@/lib/db';

const normalizeRow = (row: any) =>
  Object.fromEntries(Object.entries(row).map(([key, value]) => [key.toLowerCase(), value]));

export async function GET() {
  let connection;
  try {
    connection = await getDbConnection();
    const result = await connection.execute(
      `SELECT * FROM Patient ORDER BY patient_id`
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
        console.error("Failed to close DB connection", err);
      }
    }
  }
}

export async function POST(request: Request) {
  let connection;
  try {
    const body = await request.json();
    const {
      first_name,
      last_name,
      age,
      gender,
      blood_type,
      diabetes_type,
    } = body;

    if (!first_name || !last_name || !age || !gender || !blood_type || !diabetes_type) {
      return NextResponse.json({ error: 'All patient fields are required.' }, { status: 400 });
    }

    connection = await getDbConnection();
    const maxIdResult = await connection.execute(`SELECT COALESCE(MAX(patient_id), 0) + 1 AS MAX_ID FROM Patient`);
    const nextRows: any = maxIdResult.rows;
    const nextId = nextRows && nextRows.length > 0 ? (nextRows[0].MAX_ID || nextRows[0].max_id) : 1;

    await connection.execute(
      `INSERT INTO Patient (patient_id, first_name, last_name, age, gender, blood_type, diabetes_type) VALUES (:1, :2, :3, :4, :5, :6, :7)`,
      [Number(nextId), first_name, last_name, Number(age), gender, blood_type, diabetes_type]
    );

    return NextResponse.json({ success: true, patient_id: nextId });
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

export async function PUT(request: Request) {
  let connection;
  try {
    const body = await request.json();
    const {
      patient_id,
      first_name,
      last_name,
      age,
      gender,
      blood_type,
      diabetes_type,
    } = body;

    if (!patient_id) {
      return NextResponse.json({ error: 'patient_id is required.' }, { status: 400 });
    }

    const updates: string[] = [];
    const params: any[] = [];

    if (first_name !== undefined) {
      updates.push(`first_name = :${params.length + 1}`);
      params.push(first_name);
    }
    if (last_name !== undefined) {
      updates.push(`last_name = :${params.length + 1}`);
      params.push(last_name);
    }
    if (age !== undefined) {
      updates.push(`age = :${params.length + 1}`);
      params.push(Number(age));
    }
    if (gender !== undefined) {
      updates.push(`gender = :${params.length + 1}`);
      params.push(gender);
    }
    if (blood_type !== undefined) {
      updates.push(`blood_type = :${params.length + 1}`);
      params.push(blood_type);
    }
    if (diabetes_type !== undefined) {
      updates.push(`diabetes_type = :${params.length + 1}`);
      params.push(diabetes_type);
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: 'No patient fields provided for update.' }, { status: 400 });
    }

    params.push(Number(patient_id));
    const sql = `UPDATE Patient SET ${updates.join(', ')} WHERE patient_id = :${params.length}`;

    connection = await getDbConnection();
    await connection.execute(sql, params);

    return NextResponse.json({ success: true });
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
