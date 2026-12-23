'use strict';

const http = require('node:http');

const port = Number.parseInt(process.env.PORT || '3000', 10);
const host = '0.0.0.0';

const server = http.createServer((req, res) => {
  const payload = {
    status: 'ok',
    pid: process.pid,
    ppid: process.ppid,
    path: req.url,
    uptimeSeconds: Number(process.uptime().toFixed(2)),
  };

  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(`${JSON.stringify(payload)}\n`);
});

function shutdown(signal) {
  console.log(`[server] Received ${signal} (PID ${process.pid}). Shutting down gracefully...`);

  // Close active keep-alive sockets so `docker stop` finishes in <1s.
  if (typeof server.closeAllConnections === 'function') {
    server.closeAllConnections();
  }

  server.close((err) => {
    if (err) {
      console.error('[server] Error during shutdown:', err);
      process.exit(1);
    }
    console.log(`[server] Clean shutdown complete (PID ${process.pid}). Exiting 0.`);
    process.exit(0);
  });

  // Safety net if an unexpected handle keeps the event loop alive.
  setTimeout(() => process.exit(0), 2000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

server.listen(port, host, () => {
  console.log(`[server] Listening on http://${host}:${port} | PID=${process.pid} PPID=${process.ppid}`);
  if (process.pid === 1) {
    console.log('[server] Running as PID 1 — will receive SIGTERM directly on `docker stop`.');
  } else {
    console.log('[server] NOT running as PID 1 — a parent shell (/bin/sh) may swallow SIGTERM!');
  }
});
