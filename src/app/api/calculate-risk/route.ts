import { NextResponse } from 'next/server';
import { getDbConnection } from '@/lib/db';

export async function GET(request: Request) {
  let connection;
  try {
    const { searchParams } = new URL(request.url);
    const avgGlucose = searchParams.get('avgGlucose');

    if (!avgGlucose) {
      return NextResponse.json({ error: 'avgGlucose is required.' }, { status: 400 });
    }

    connection = await getDbConnection();
    
    // Call the calculate_risk function
    const result = await connection.execute(
      `SELECT calculate_risk(:1) AS risk_level FROM DUAL`,
      [Number(avgGlucose)]
    );

    const rows: any = result.rows;
    const riskLevel = rows && rows.length > 0 ? rows[0].RISK_LEVEL || rows[0].risk_level : null;

    return NextResponse.json({ 
      avg_glucose: Number(avgGlucose),
      risk_level: riskLevel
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
