#!/usr/bin/env node
'use strict';

/**
 * MEP Water Master Pro — Local Web Server Launcher for Windows .exe
 * Serves the embedded Vite production build (dist/) on http://127.0.0.1:<port>
 * and opens the user's default browser automatically.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const net = require('net');
const { exec } = require('child_process');

const DIST_DIR = path.join(__dirname, '..', 'dist');
const START_PORT = 3456;
const HOST = '127.0.0.1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
};

function findAvailablePort(port) {
  return new Promise((resolve, reject) => {
    const tester = net.createServer();
    tester.once('error', (err) => {
      if (err.code === 'EADDRINUSE' && port < START_PORT + 100) {
        resolve(findAvailablePort(port + 1));
      } else {
        reject(err);
      }
    });
    tester.once('listening', () => {
      tester.close(() => resolve(port));
    });
    tester.listen(port, HOST);
  });
}

function openBrowser(url) {
  const platform = process.platform;
  if (platform === 'win32') {
    exec(`cmd /c start "" "${url}"`);
  } else if (platform === 'darwin') {
    exec(`open "${url}"`);
  } else {
    exec(`xdg-open "${url}"`);
  }
}

function resolveSafeFile(urlPathname) {
  const decoded = decodeURIComponent((urlPathname || '/').split('?')[0]);
  const normalized = path.posix.normalize(decoded).replace(/^(\.\.(\/|\\|$))+/, '');
  const relativePath = normalized === '/' ? 'index.html' : normalized.replace(/^\/+/, '');
  const fullPath = path.join(DIST_DIR, relativePath);

  if (!fullPath.startsWith(DIST_DIR)) {
    return path.join(DIST_DIR, 'index.html');
  }

  try {
    if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
      return fullPath;
    }
  } catch {
    // Fall back to SPA index.html
  }
  return path.join(DIST_DIR, 'index.html');
}

async function start() {
  const indexHtml = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtml)) {
    console.error('[LOI] Khong tim thay thu muc dist/. Hay chay "npm run build" truoc khi dong goi .exe.');
    process.exit(1);
  }

  const port = await findAvailablePort(START_PORT);
  const url = `http://${HOST}:${port}`;

  const server = http.createServer((req, res) => {
    const filePath = resolveSafeFile(req.url || '/');
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 - Khong tim thay tep yeu cau');
        return;
      }
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable',
      });
      res.end(data);
    });
  });

  server.listen(port, HOST, () => {
    console.log('==============================================================');
    console.log('  MEP WATER MASTER PRO — MAY CHU WEB LOCAL');
    console.log('==============================================================');
    console.log(`  Dia chi truy cap : ${url}`);
    console.log('  Trang thai       : Dang chay (Hoan toan offline, khong can mang)');
    console.log('  De thoat         : Nhan Ctrl + C hoac dong cua so nay.');
    console.log('==============================================================');
    openBrowser(url);
  });

  process.on('SIGINT', () => {
    server.close(() => process.exit(0));
  });
}

start().catch((err) => {
  console.error('[LOI KHOI DONG]', err.message);
  process.exit(1);
});
