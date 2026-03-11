const mysql = require('mysql2');

const pool = mysql.createPool({
  host:               process.env.DB_HOST     || 'localhost',
  user:               process.env.DB_USER     || 'root',
  password:           process.env.DB_PASSWORD || '',
  database:           process.env.DB_NAME     || 'surprise_event',
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
});

const db = pool.promise();

const connectDB = async () => {
  try {
    const conn = await db.getConnection();
    console.log('✅ MySQL Connected');
    conn.release();
  } catch (err) {
    console.error('❌ MySQL Error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
module.exports.db = db;