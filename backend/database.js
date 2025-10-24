// database.js
const mysql = require('mysql2/promise');
require('dotenv').config();

const {
  DB_HOST = '127.0.0.1',
  DB_PORT = '3306',
  DB_USER = 'root',
  DB_PASSWORD = '',
  DB_NAME = '',
} = process.env;

// Optional pool (good to keep for later real queries)
const pool = mysql.createPool({
  host: DB_HOST,
  port: Number(DB_PORT),
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Health check against the pool (used at server boot)
async function testConnection() {
  const conn = await pool.getConnection();
  try {
    await conn.ping();
  } finally {
    conn.release();
  }
}

// --- Session connection you can open/close on demand ---
let sessionConn = null;

async function openSessionConnection() {
  if (sessionConn) {
    return { alreadyOpen: true, threadId: sessionConn.threadId ?? null };
  }
  sessionConn = await mysql.createConnection({
    host: DB_HOST,
    port: Number(DB_PORT),
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
  });
  await sessionConn.connect();
  // quick verify
  await sessionConn.ping();
  return { alreadyOpen: false, threadId: sessionConn.threadId ?? null };
}

async function closeSessionConnection() {
  if (!sessionConn) return { alreadyClosed: true };
  try {
    await sessionConn.end();
    return { alreadyClosed: false };
  } finally {
    sessionConn = null;
  }
}

function isSessionConnected() {
  // mysql2 doesn't expose a perfect state API; we track our own handle.
  return Boolean(sessionConn);
}

module.exports = {
  // pool utils
  pool,
  testConnection,

  // session controls
  openSessionConnection,
  closeSessionConnection,
  isSessionConnected,
};
