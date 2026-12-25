// Starts the NestJS API (internal port) and the Next.js frontend (public $PORT) in one process tree.
const { spawn, spawnSync } = require('child_process');
const path = require('path');

const PUBLIC_PORT = process.env.PORT || '3000';
const API_PORT = process.env.API_PORT || '3001';
const root = __dirname;
const env = { ...process.env, NODE_ENV: 'production' };

// Create/update tables (idempotent)
const push = spawnSync('npx', ['prisma', 'db', 'push', '--skip-generate'], {
  cwd: path.join(root, 'backend'), env, stdio: 'inherit', shell: true,
});
if (push.status !== 0) console.error('[nera] prisma db push failed - check DATABASE_URL');

const api = spawn('node', ['dist/src/main'], {
  cwd: path.join(root, 'backend'),
  env: { ...env, PORT: API_PORT, CORS_ORIGIN: env.CORS_ORIGIN || env.APP_URL || '' },
  stdio: 'inherit',
});
const web = spawn('node', [path.join('node_modules', 'next', 'dist', 'bin', 'next'), 'start', '-p', PUBLIC_PORT, '-H', '0.0.0.0'], {
  cwd: path.join(root, 'frontend'),
  env: { ...env, BACKEND_URL: `http://127.0.0.1:${API_PORT}` },
  stdio: 'inherit',
});

const stop = () => { api.kill(); web.kill(); };
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
api.on('exit', (c) => { console.error('[nera] api exited', c); stop(); process.exit(c || 1); });
web.on('exit', (c) => { console.error('[nera] web exited', c); stop(); process.exit(c || 1); });
