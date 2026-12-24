#!/usr/bin/env node
// hd: drive a sandboxed copy of the real hum desktop app through WebKit's remote
// inspector, and keep a journal that observer agents read. See scripts/observe/README.md.
//
//   hd up [--fresh]        start vite :5173 + target/debug/hum (sandboxed data, inspector :9333), signed out
//   hd up --with-account   the same with a copy of his sign-in; close the real hum first
//   hd down                stop what `hd up` started
//   hd js '<expr>'         evaluate in the page (promises awaited), print the result
//   hd shot <name>         screenshot the window into shots/NNN-<name>.png, print the path
//   hd click '<target>'    click a CSS selector, or the smallest visible element whose text matches
//   hd type '<sel>' '<t>'  focus an input, set its value, fire input events; add --enter to submit
//   hd key <Key>           dispatch a keydown/keyup on the focused element (Escape, Enter, ArrowDown, " ")
//   hd text                visible text of the page, condensed
//   hd state               the player's state from the live state module
//   hd chapter '<name>'    start a chapter in the journal (observers are fed per chapter)
//   hd note '<text>'       journal entry: what I did, expected, saw
//   hd log [n]             new app-log lines since the last `hd log` (default: all new)
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const SESSION = process.env.HD_SESSION || path.join(REPO, 'observe-sessions', 'current');
const SANDBOX = path.join(SESSION, 'sandbox');
const SHOTS = path.join(SESSION, 'shots');
const JOURNAL = path.join(SESSION, 'journal.md');
const APPLOG = path.join(SESSION, 'app.log');
const STATEF = path.join(SESSION, '.hd-state.json');
const PORT = 9333;

const st = () => (fs.existsSync(STATEF) ? JSON.parse(fs.readFileSync(STATEF, 'utf8')) : {});
const save = (s) => fs.writeFileSync(STATEF, JSON.stringify(s, null, 1));
const now = () => new Date().toTimeString().slice(0, 8);
const append = (t) => fs.appendFileSync(JOURNAL, t);

async function connect() {
  const html = await fetch(`http://127.0.0.1:${PORT}/`).then((r) => r.text()).catch(() => '');
  const m = html.match(/socket\/(\d+)\/(\d+)\/WebPage/);
  if (!m) throw new Error('no inspectable hum page; is `hd up` running?');
  const ws = new WebSocket(`ws://127.0.0.1:${PORT}/socket/${m[1]}/${m[2]}/WebPage`);
  let target, nextId = 1;
  const pending = new Map();
  await new Promise((ok, bad) => {
    ws.onerror = bad;
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.method === 'Target.targetCreated' && !target) { target = msg.params.targetInfo.targetId; ok(); }
      if (msg.method === 'Target.dispatchMessageFromTarget') {
        const inner = JSON.parse(msg.params.message);
        const p = pending.get(inner.id);
        if (p) { pending.delete(inner.id); p(inner); }
      }
    };
  });
  const send = (method, params = {}) => new Promise((ok) => {
    const id = nextId++;
    pending.set(id, ok);
    ws.send(JSON.stringify({ id: 1e6 + id, method: 'Target.sendMessageToTarget',
      params: { targetId: target, message: JSON.stringify({ id, method, params }) } }));
  });
  return { send, close: () => ws.close() };
}

async function evaluate(expr) {
  const c = await connect();
  const wrapped = `(async () => { const __r = await (async () => (${expr}))(); return JSON.stringify(__r === undefined ? null : __r); })()`;
  const p = await c.send('Runtime.evaluate', { expression: wrapped });
  if (p.error) { c.close(); throw new Error(JSON.stringify(p.error)); }
  // WebKit's evaluate has no awaitPromise; await the returned promise separately.
  const r = await c.send('Runtime.awaitPromise', { promiseObjectId: p.result.result.objectId, returnByValue: true });
  c.close();
  if (r.error) throw new Error(JSON.stringify(r.error));
  if (r.result.wasThrown) throw new Error(r.result.result.description || JSON.stringify(r.result.result));
  const v = r.result.result.value;
  return v == null ? null : JSON.parse(v);
}

// Finds a target by CSS selector, else by visible text (exact match first, then substring).
const FIND = `(q) => {
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  try { const all = [...document.querySelectorAll(q)].filter(vis); if (all.length) return all[0]; } catch {}
  const els = [...document.querySelectorAll('body *')].filter(vis);
  const label = (el) => (el.getAttribute('aria-label') || el.getAttribute('title') || el.innerText || el.value || '').trim();
  const exact = els.filter((el) => label(el).toLowerCase() === q.toLowerCase());
  const sub = els.filter((el) => label(el).toLowerCase().includes(q.toLowerCase()));
  const pick = (xs) => xs.sort((a, b) => a.getBoundingClientRect().width * a.getBoundingClientRect().height - b.getBoundingClientRect().width * b.getBoundingClientRect().height)[0];
  return pick(exact) || pick(sub) || null;
}`;

const cmds = {
  async up(flag) {
    fs.mkdirSync(SHOTS, { recursive: true });
    const real = path.join(process.env.HOME, '.local/share/com.melihgurlek.hum');
    const box = path.join(SANDBOX, 'data/com.melihgurlek.hum');
    if (flag === '--fresh' || !fs.existsSync(box)) {
      fs.rmSync(path.join(SANDBOX, 'data'), { recursive: true, force: true });
      fs.mkdirSync(box, { recursive: true });
      if (flag !== '--signed-out') {
        // A copy of his profile: library DB, settings. WebKitCache is left behind (rebuilt).
        for (const f of ['session.json', 'hum.db', 'hum.db-wal', 'hum.db-shm', 'localstorage', 'storage', 'downloads'])
          if (fs.existsSync(path.join(real, f))) fs.cpSync(path.join(real, f), path.join(box, f), { recursive: true });
      }
    }
    // Two hums renewing one sign-in may get it ended by Google, so it's copied only when asked for.
    fs.rmSync(path.join(box, 'account'), { recursive: true, force: true });
    if (process.argv.includes('--with-account') && fs.existsSync(path.join(real, 'account')))
      fs.cpSync(path.join(real, 'account'), path.join(box, 'account'), { recursive: true });
    const out = fs.openSync(APPLOG, 'a');
    const env = { ...process.env, XDG_DATA_HOME: path.join(SANDBOX, 'data'), XDG_CACHE_HOME: path.join(SANDBOX, 'cache'),
      WEBKIT_INSPECTOR_HTTP_SERVER: `127.0.0.1:${PORT}` };
    const vite = spawn(path.join(REPO, 'ui/node_modules/.bin/vite'), ['--port', '5173', '--strictPort'],
      { cwd: path.join(REPO, 'ui'), detached: true, stdio: ['ignore', out, out] });
    await new Promise((r) => setTimeout(r, 2500));
    const app = spawn(path.join(REPO, 'target/debug/hum'), [], { cwd: REPO, env, detached: true, stdio: ['ignore', out, out] });
    vite.unref(); app.unref();
    save({ ...st(), vite: vite.pid, app: app.pid, logLine: 0, shot: st().shot || 0 });
    for (let i = 0; i < 40; i++) {
      await new Promise((r) => setTimeout(r, 500));
      try { if ((await evaluate('document.readyState')) === 'complete') { console.log('up', { vite: vite.pid, app: app.pid }); return; } } catch {}
    }
    throw new Error('app did not come up; see ' + APPLOG);
  },
  async down() {
    const s = st();
    for (const p of [s.app, s.vite]) if (p) try { process.kill(-p); } catch { try { process.kill(p); } catch {} }
    save({ ...s, app: null, vite: null });
    console.log('down');
  },
  async js(expr) { console.log(JSON.stringify(await evaluate(expr), null, 1)); },
  async shot(name = 'shot') {
    const c = await connect();
    const dims = await c.send('Runtime.evaluate', { expression: 'innerWidth+"x"+innerHeight', returnByValue: true });
    const [w, h] = dims.result.result.value.split('x').map(Number);
    const r = await c.send('Page.snapshotRect', { x: 0, y: 0, width: w, height: h, coordinateSystem: 'Viewport' });
    c.close();
    const s = st(); s.shot = (s.shot || 0) + 1; save(s);
    const file = path.join(SHOTS, `${String(s.shot).padStart(3, '0')}-${name.replace(/[^\w-]+/g, '_')}.png`);
    fs.writeFileSync(file, Buffer.from(r.result.dataURL.split(',')[1], 'base64'));
    append(`  - shot: \`shots/${path.basename(file)}\`\n`);
    console.log(file);
  },
  async click(q) {
    const r = await evaluate(`(() => { const el = (${FIND})(${JSON.stringify(q)}); if (!el) return null;
      el.scrollIntoView({ block: 'center' }); const b = el.getBoundingClientRect();
      const o = { bubbles: true, cancelable: true, clientX: b.x + b.width / 2, clientY: b.y + b.height / 2, button: 0 };
      el.dispatchEvent(new PointerEvent('pointerdown', o)); el.dispatchEvent(new MouseEvent('mousedown', o));
      el.dispatchEvent(new PointerEvent('pointerup', o)); el.dispatchEvent(new MouseEvent('mouseup', o)); el.click();
      return { tag: el.tagName, text: (el.getAttribute('aria-label') || el.innerText || '').trim().slice(0, 60) }; })()`);
    if (!r) throw new Error('not found: ' + q);
    await new Promise((res) => setTimeout(res, 400));
    console.log('clicked', r);
  },
  async type(sel, text, enter) {
    await evaluate(`(() => { const el = (${FIND})(${JSON.stringify(sel)}); el.focus();
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, ${JSON.stringify(text)});
      el.dispatchEvent(new Event('input', { bubbles: true }));
      ${enter === '--enter' ? `for (const t of ['keydown','keyup']) el.dispatchEvent(new KeyboardEvent(t, { key: 'Enter', bubbles: true }));
      el.form?.requestSubmit?.();` : ''} return true; })()`);
    console.log('typed');
  },
  async key(k) {
    await evaluate(`(() => { const el = document.activeElement || document.body;
      for (const t of ['keydown','keyup']) el.dispatchEvent(new KeyboardEvent(t, { key: ${JSON.stringify(k)}, code: ${JSON.stringify(k === ' ' ? 'Space' : k)}, bubbles: true }));
      return true; })()`);
    console.log('key', k);
  },
  async text() {
    console.log(await evaluate(`document.body.innerText.replace(/\\n{2,}/g, '\\n').slice(0, 6000)`));
  },
  async state() {
    console.log(JSON.stringify(await evaluate(`(async () => {
      const u = performance.getEntriesByType('resource').map(e => e.name).find(n => n.includes('state.svelte.ts')) || '/src/lib/state.svelte.ts';
      const m = await import(u); const p = m.player; if (!p) return Object.keys(m);
      const t = (x) => x && (x.title + ' — ' + (x.artists || []).join(', '));
      return JSON.parse(JSON.stringify({ current: t(p.current), paused: p.paused, loading: p.loading,
        position: Math.round(p.position), duration: Math.round(p.duration), lastTiming: p.lastTiming,
        index: p.index, from: p.from, radioOn: p.radioOn, autoplay: m.ui.autoplay, view: m.ui.view,
        queue: (p.queue || []).map(t), shuffle: m.ui.shuffle, repeat: m.ui.repeat, volume: p.volume }));
    })()`), null, 1));
  },
  async chapter(name) {
    const s = st(); s.chapter = (s.chapter || 0) + 1; save(s);
    append(`\n## Chapter ${s.chapter}: ${name}  (${now()})\n`);
    console.log('chapter', s.chapter);
  },
  async note(...t) { append(`- [${now()}] ${t.join(' ')}\n`); console.log('noted'); },
  async log(n) {
    const lines = fs.readFileSync(APPLOG, 'utf8').split('\n');
    const s = st(); const from = s.logLine || 0; s.logLine = lines.length - 1; save(s);
    const fresh = lines.slice(from).filter((l) => !/\[vite\]|hmr update|VITE v|➜/.test(l));
    console.log(fresh.slice(n ? -Number(n) : 0).join('\n'));
  },
};

const [cmd, ...args] = process.argv.slice(2);
if (!cmds[cmd]) { console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 18).join('\n')); process.exit(1); }
cmds[cmd](...args).catch((e) => { console.error('hd:', e.message); process.exit(1); });
