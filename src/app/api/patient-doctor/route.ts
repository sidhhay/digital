import { NextResponse } from 'next/server';
import { getDbConnection } from '@/lib/db';

const normalizeRow = (row: any) =>
  Object.fromEntries(Object.entries(row).map(([key, value]) => [key.toLowerCase(), value]));

export async function GET(request: Request) {
  let connection;
  try {
    const { searchParams } = new URL(request.url);
    const doctorId = searchParams.get('doctorId');
    const patientId = searchParams.get('patientId');

    if (!doctorId && !patientId) {
      return NextResponse.json({ error: 'doctorId or patientId is required.' }, { status: 400 });
    }

    connection = await getDbConnection();

    if (doctorId) {
      const result = await connection.execute(
        `SELECT p.*, pd.doctor_id FROM Patient p JOIN Patient_Doctor pd ON p.patient_id = pd.patient_id WHERE pd.doctor_id = :1 ORDER BY p.patient_id`,
        [Number(doctorId)]
      );
      return NextResponse.json((result.rows || []).map(normalizeRow));
    }

    const result = await connection.execute(
      `SELECT d.* FROM Doctor d JOIN Patient_Doctor pd ON d.doctor_id = pd.doctor_id WHERE pd.patient_id = :1 ORDER BY d.doctor_id`,
      [Number(patientId)]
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

export async function POST(request: Request) {
  let connection;
  try {
    const body = await request.json();
    const { patient_id, doctor_id } = body;

    if (!patient_id || !doctor_id) {
      return NextResponse.json({ error: 'Patient and doctor must be selected.' }, { status: 400 });
    }

    connection = await getDbConnection();
    await connection.execute(
      `INSERT INTO Patient_Doctor (patient_id, doctor_id) VALUES (:1, :2)`,
      [Number(patient_id), Number(doctor_id)]
    );

    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message && err.message.includes('ORA-00001')) {
      return NextResponse.json({ success: true, message: 'This patient is already linked to the selected doctor.' });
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
