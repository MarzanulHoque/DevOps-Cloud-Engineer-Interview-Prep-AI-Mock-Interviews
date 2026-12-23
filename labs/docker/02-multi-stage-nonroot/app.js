'use strict';

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const port = Number.parseInt(process.env.PORT || '3000', 10);
const host = '0.0.0.0';

function readBuildManifest() {
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'build', 'manifest.json'), 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

const buildManifest = readBuildManifest();

const server = http.createServer((req, res) => {
  if (req.url === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('ok\n');
    return;
  }

  const payload = {
    service: 'docker-lab-multi-stage-nonroot',
    status: 'ok',
    pid: process.pid,
    uid: typeof process.getuid === 'function' ? process.getuid() : null,
    gid: typeof process.getgid === 'function' ? process.getgid() : null,
    node: process.version,
    build: buildManifest,
  };

  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(`${JSON.stringify(payload, null, 2)}\n`);
});

function shutdown(signal) {
  console.log(`[app] Received ${signal}. Closing HTTP server...`);
  if (typeof server.closeAllConnections === 'function') {
    server.closeAllConnections();
  }
  server.close(() => {
    console.log('[app] Shutdown complete.');
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 2000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

server.listen(port, host, () => {
  const uid = typeof process.getuid === 'function' ? process.getuid() : 'n/a';
  console.log(`[app] Listening on http://${host}:${port} | PID=${process.pid} UID=${uid}`);
});
