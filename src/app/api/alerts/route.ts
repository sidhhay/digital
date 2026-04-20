import { NextResponse } from 'next/server';
import { getDbConnection } from '@/lib/db';

const normalizeRow = (row: any) =>
  Object.fromEntries(Object.entries(row).map(([key, value]) => [key.toLowerCase(), value]));

export async function GET() {
  let connection;
  try {
    connection = await getDbConnection();
    const result = await connection.execute(
      `SELECT * FROM Alert ORDER BY created_at DESC`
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
