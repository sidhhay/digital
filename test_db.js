const oracledb = require('oracledb');
require('dotenv').config({ path: '.env.local' });

async function run() {
  try {
    let connection = await oracledb.getConnection({
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      connectString: process.env.DB_CONNECT_STRING
    });
    console.log("Connected to local Oracle DB!", await connection.execute("SELECT 1 FROM DUAL"));
    await connection.close();
  } catch (err) {
    console.error("Connection error:", err.message);
  }
}
run();
