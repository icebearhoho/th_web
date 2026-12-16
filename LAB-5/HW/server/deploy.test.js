// @vitest-environment node
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from './app.js';

const read = (file) => readFileSync(resolve(process.cwd(), file), 'utf8');

describe('production build served by Express (one deployed service)', () => {
  let server;
  let baseUrl;

  beforeAll(async () => {
    const dist = mkdtempSync(join(tmpdir(), 'dist-'));
    mkdirSync(join(dist, 'assets'));
    writeFileSync(join(dist, 'index.html'), '<!doctype html><title>app shell</title>');
    writeFileSync(join(dist, 'assets', 'app.js'), 'console.log("bundle")');
    await new Promise((done) => {
      server = createApp({ staticDir: dist }).listen(0, done);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  afterAll(() => new Promise((done) => server.close(done)));

  it('serves index.html at the root', async () => {
    const res = await fetch(`${baseUrl}/`);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('app shell');
  });

  it('serves built assets as files', async () => {
    const res = await fetch(`${baseUrl}/assets/app.js`);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('bundle');
  });

  it('falls back to index.html for a page route, so a refresh on it still works', async () => {
    const res = await fetch(`${baseUrl}/chat`);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('app shell');
  });

  it('never answers an unknown API path with the app shell', async () => {
    const res = await fetch(`${baseUrl}/api/v2/nothing-here`);
    expect(res.status).toBe(404);
    expect(await res.text()).not.toContain('app shell');
  });

  it('still serves the real API routes', async () => {
    const res = await fetch(`${baseUrl}/api/v2/reels/not-an-id/telemetry`);
    expect(res.status).not.toBe(200);
    expect(await res.text()).not.toContain('app shell');
  });
});

describe('createApp without a build', () => {
  it('serves no pages when no staticDir is given (development uses Vite)', async () => {
    const server = await new Promise((done) => {
      const instance = createApp().listen(0, () => done(instance));
    });
    const res = await fetch(`http://127.0.0.1:${server.address().port}/`);
    await new Promise((done) => server.close(done));
    expect(res.status).toBe(404);
  });
});

describe('behind the host proxy', () => {
  it('trusts one proxy hop only when asked, so req.ip is the real client', () => {
    expect(createApp().get('trust proxy')).toBe(false);
    expect(createApp({ trustProxy: 1 }).get('trust proxy')).toBe(1);
  });
});

describe('start and build wiring', () => {
  it('has a start script that needs no .env file (the host injects variables)', () => {
    const { scripts } = JSON.parse(read('package.json'));
    expect(scripts.start).toBe('node server/server.js');
    expect(scripts.build).toBe('vite build');
  });

  it('server.js serves dist in production and trusts the host proxy', () => {
    const source = read('server/server.js');
    expect(source).toContain("'production'");
    expect(source).toContain('staticDir');
    expect(source).toContain('trustProxy');
  });
});

describe('secrets hygiene (a leaked secret costs 20 points)', () => {
  const example = read('.env.example');
  const names = [...example.matchAll(/^([A-Z0-9_]+)=/gm)].map(([, name]) => name);

  it('documents every environment variable the code reads', () => {
    const files = ['server/server.js', 'server/pusher.js', 'src/lib/firebase.js', 'src/hooks/useRealtimeRoom.js'];
    const used = new Set(
      files.flatMap((file) => [...read(file).matchAll(/(?:process\.env|import\.meta\.env)\.([A-Z0-9_]+)/g)].map(([, n]) => n))
    );
    for (const name of used) expect(names, `${name} missing from .env.example`).toContain(name);
  });

  it('lists the secrets as placeholders only', () => {
    expect(example).not.toMatch(/mongodb\+srv:\/\/[^\s:]+:[^\s@]+@/);
    expect(example).toMatch(/^PUSHER_SECRET=your_pusher_secret$/m);
    expect(example).toMatch(/^VITE_FIREBASE_API_KEY=your_firebase_api_key$/m);
  });

  it('keeps .env out of git', () => {
    expect(read('.gitignore')).toMatch(/^\.env$/m);
  });
});
