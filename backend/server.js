// server.js
const express = require('express');
require('dotenv').config();

const {
  pool,
  testConnection,
  openSessionConnection,
  closeSessionConnection,
  isSessionConnected,
} = require('./database');

const app = express();
app.use(express.json());

// server.js
const cors = require("cors");
app.use(cors({ origin: "http://localhost:5173" }));


const PORT = Number(process.env.PORT || 5000);

// --- endpoints ---
// Open a dedicated session connection
app.post('/db/connect', async (req, res) => {
  try {
    const { alreadyOpen, threadId } = await openSessionConnection();
    if (alreadyOpen) {
      return res.status(200).json({ ok: true, message: 'Already connected', threadId });
    }
    return res.status(201).json({ ok: true, message: 'Connection opened', threadId });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// Close the dedicated session connection
app.post('/db/disconnect', async (req, res) => {
  try {
    const { alreadyClosed } = await closeSessionConnection();
    if (alreadyClosed) {
      return res.status(200).json({ ok: true, message: 'Already disconnected' });
    }
    return res.status(200).json({ ok: true, message: 'Connection closed' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// Optional: status
app.get('/db/status', (req, res) => {
  return res.json({ ok: true, connected: isSessionConnected() });
});

// --- boot only if base pool is healthy ---
(async () => {
  try {
    await testConnection();
    console.log('[DB] Pool reachable.');
    const server = app.listen(PORT, () => {
      console.log(`[HTTP] Listening on http://localhost:${PORT}`);
    });

    // Graceful shutdown
    const shutdown = async (signal) => {
      console.log(`\n[SYS] ${signal} received. Shutting down...`);
      try {
        await closeSessionConnection();
        await pool.end();
        console.log('[DB] Pool closed.');
      } catch (err) {
        console.error('[DB] Error during shutdown:', err);
      } finally {
        server.close(() => process.exit(0));
      }
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('[DB] Startup check failed:', err.message);
    process.exit(1);
  }
})();
