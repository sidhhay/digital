import oracledb from "oracledb";

// Ensure responses are provided as JSON objects and automatically committed
oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
oracledb.autoCommit = true;

// Best practice: pool configuration for Next.js API usage
export const dbConfig = {
  user: process.env.ORACLE_USER || "your_oracle_username",
  password: process.env.ORACLE_PASSWORD || "your_oracle_password",
  connectString: process.env.ORACLE_CONNECTION_STRING || "localhost:1521/XEPDB1",
};

// Next.js dev server reloads could exhaust connection pools if we don't handle caching
let poolPromise: Promise<any> | null = null;

export async function getDbConnection() {
  if (!poolPromise) {
    poolPromise = oracledb.createPool({
      ...dbConfig,
      poolMin: 1,
      poolMax: 5,
      poolIncrement: 1,
    });
  }
  await poolPromise;
  return await oracledb.getConnection();
}
