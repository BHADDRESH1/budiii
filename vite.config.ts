import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin } from 'vite';

function giftSyncPlugin(): Plugin {
  return {
    name: 'gift-sync-middleware',
    configureServer(server) {
      const bundleDir = path.resolve(server.config.root, 'public', 'gift-bundle');

      server.middlewares.use('/__gift-sync', (req, res, next) => {
        const url = new URL(req.url || '/', 'http://localhost');

        if (req.method === 'GET' && url.pathname === '/ping') {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: true }));
          return;
        }

        if (req.method === 'POST' && url.pathname === '/reset') {
          fs.rmSync(bundleDir, { recursive: true, force: true });
          fs.mkdirSync(bundleDir, { recursive: true });
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: true }));
          return;
        }

        if (req.method === 'POST' && url.pathname === '/file') {
          const rawName = url.searchParams.get('name') || '';
          const safeName = path.basename(rawName).replace(/[^a-zA-Z0-9._-]/g, '_');
          if (!safeName || safeName === '.' || safeName === '..') {
            res.statusCode = 400;
            res.end('Invalid filename');
            return;
          }

          fs.mkdirSync(bundleDir, { recursive: true });
          const destPath = path.join(bundleDir, safeName);
          const stream = fs.createWriteStream(destPath);
          req.pipe(stream);

          stream.on('finish', () => {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true, url: `/gift-bundle/${safeName}` }));
          });
          stream.on('error', (err) => {
            res.statusCode = 500;
            res.end(err.message);
          });
          return;
        }

        if (req.method === 'POST' && url.pathname === '/manifest') {
          const chunks: Buffer[] = [];
          req.on('data', (chunk: Buffer) => chunks.push(chunk));
          req.on('end', () => {
            try {
              fs.mkdirSync(bundleDir, { recursive: true });
              const rawJson = Buffer.concat(chunks).toString('utf8');
              JSON.parse(rawJson); // validate JSON
              fs.writeFileSync(path.join(bundleDir, 'manifest.json'), rawJson, 'utf8');
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: true }));
            } catch (err) {
              res.statusCode = 400;
              res.end(err instanceof Error ? err.message : 'Invalid JSON');
            }
          });
          return;
        }

        next();
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), giftSyncPlugin()],
});
