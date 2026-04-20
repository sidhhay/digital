import oracledb from "oracledb";

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
oracledb.autoCommit = true;

export const dbConfig = {
  user: process.env.ORACLE_USER || "your_oracle_username",
  password: process.env.ORACLE_PASSWORD || "your_oracle_password",
  connectString: process.env.ORACLE_CONNECTION_STRING || "localhost:1521/XEPDB1",
};

export async function getDbConnection() {
  try {
    const connection = await oracledb.getConnection(dbConfig);
    return connection;
  } catch (error) {
    console.error("Error connecting to Oracle DB:", error);
    throw error;
  }
}
