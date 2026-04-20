import { NextResponse } from 'next/server';
import { getDbConnection } from '@/lib/db';

export async function GET(request: Request) {
  let connection;
  try {
    const { searchParams } = new URL(request.url);
    const patientId = searchParams.get('patientId');

    if (!patientId) {
      return NextResponse.json({ error: 'patientId is required.' }, { status: 400 });
    }

    connection = await getDbConnection();
    
    // Call the get_avg_glucose function
    const result = await connection.execute(
      `SELECT get_avg_glucose(:1) AS avg_glucose FROM DUAL`,
      [Number(patientId)]
    );

    const rows: any = result.rows;
    const avgGlucose = rows && rows.length > 0 ? rows[0].AVG_GLUCOSE || rows[0].avg_glucose : null;

    return NextResponse.json({ 
      patient_id: Number(patientId),
      avg_glucose: avgGlucose
    });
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
