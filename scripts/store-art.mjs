// App Store artwork: real app screens from the web build, one element lifted off each,
// composed on a pearl background with a headline.
//
//   npx expo export -p web
//   node --experimental-websocket scripts/store-art.mjs      (writes store/appstore/)
import { execFileSync, spawn } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(ROOT, 'store', 'appstore');
const work = mkdtempSync(path.join(tmpdir(), 'nimbo-art-'));

execFileSync('npx', ['tsc', 'src/content/index.ts', '--outDir', work, '--module', 'commonjs', '--target', 'es2020', '--skipLibCheck', '--ignoreConfig'], { cwd: ROOT, stdio: 'pipe' });
const { UNITS, PATH, ALL_ORAL } = createRequire(import.meta.url)(path.join(work, 'content', 'index.js'));

// ---------------- browser ----------------
const TYPES = { '.js': 'text/javascript', '.html': 'text/html; charset=utf-8', '.ico': 'image/x-icon', '.json': 'application/json', '.png': 'image/png' };
const server = createServer((req, res) => {
  let p = path.join(DIST, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(DIST) || !existsSync(p) || statSync(p).isDirectory()) p = path.join(DIST, 'index.html');
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
  createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const APP = `http://127.0.0.1:${server.address().port}/`;

const PORT = 9400 + Math.floor(Math.random() * 400);
const chrome = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--hide-scrollbars', '--allow-file-access-from-files', `--remote-debugging-port=${PORT}`, `--user-data-dir=${work}/profile`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 60 && !target; i++) {
  await sleep(250);
  try {
    target = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((t) => t.type === 'page');
  } catch {}
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r, j) => ((ws.onopen = r), (ws.onerror = j)));
let seq = 0;
const pending = new Map();
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id) {
    pending.get(msg.id)?.(msg);
    pending.delete(msg.id);
  }
};
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = ++seq;
    const timer = setTimeout(() => reject(new Error(`no answer from the browser to ${method}`)), 150000);
    pending.set(id, (m) => {
      clearTimeout(timer);
      m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result);
    });
    ws.send(JSON.stringify({ id, method, params }));
  });
const ev = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
const size = (width, height, deviceScaleFactor) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor, mobile: true });

async function shot(file, clip, beyond = false) {
  const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: beyond, ...(clip ? { clip: { scale: 1, ...clip } } : {}) });
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, Buffer.from(data, 'base64'));
}

// ---------------- driving the app ----------------
const plain = (s) => s.replace(/\*\*/g, '').replace(/`([^`]+)`/g, ' $1 ').replace(/\s+/g, ' ').trim();
const pageText = () => ev(`document.getElementById('root').innerText.replace(/\\s+/g,' ')`);

async function waitFor(text) {
  for (let t = 0; t < 8000; t += 150) {
    if ((await pageText())?.includes(plain(text))) return;
    await sleep(150);
  }
  throw new Error(`never saw "${text}"`);
}

async function click(text) {
  let box = null;
  for (let t = 0; t < 6000 && !box; t += 150) {
    box = await ev(`(() => {
      const norm = (s) => s.replace(/\\s+/g, ' ').trim();
      const want = ${JSON.stringify(plain(text))};
      const all = [...document.querySelectorAll('#root *')].filter((e) => norm(e.innerText || e.getAttribute('aria-label') || '') === want);
      const el = all.filter((e) => !all.some((o) => o !== e && e.contains(o))).at(-1);
      if (!el) return null;
      el.scrollIntoView({ block: 'center', inline: 'center' });
      const r = el.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    })()`);
    if (!box) await sleep(150);
  }
  if (!box) throw new Error(`no "${text}" to click`);
  await sleep(80);
  for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: box.x, y: box.y, button: 'left', clickCount: 1 });
  await sleep(250);
}

/** The filled, rounded box around a piece of text (or, with pad, the text itself plus a margin). */
const boxOf = (text, { minW = 200, pad = 0 } = {}) =>
  ev(`(() => {
    const norm = (s) => s.replace(/\\s+/g, ' ').trim();
    const all = [...document.querySelectorAll('#root *')].filter((e) => norm(e.innerText || '').includes(${JSON.stringify(plain(text))}));
    let el = all.filter((e) => !all.some((o) => o !== e && e.contains(o)))[0];
    if (!el) return null;
    if (${pad}) {
      const r = el.getBoundingClientRect();
      return { x: r.x - ${pad}, y: r.y - ${pad}, w: r.width + ${2 * pad}, h: r.height + ${2 * pad}, r: 16 };
    }
    for (; el && el !== document.body; el = el.parentElement) {
      const s = getComputedStyle(el), r = el.getBoundingClientRect();
      const filled = s.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(s.borderTopWidth) > 0;
      if (filled && parseFloat(s.borderTopLeftRadius) >= 8 && r.width >= ${minW}) return { x: r.x, y: r.y, w: r.width, h: r.height, r: parseFloat(s.borderTopLeftRadius) };
    }
    return null;
  })()`);

const topColor = () =>
  ev(`(() => {
    for (let el = document.elementFromPoint(3, 2); el; el = el.parentElement) {
      const c = getComputedStyle(el).backgroundColor;
      if (c !== 'rgba(0, 0, 0, 0)') return c;
    }
    return '#ffffff';
  })()`);

const day = (back) => {
  const d = new Date(Date.now() - back * 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const progress = (extra = {}) => ({
  v: 1,
  done: Object.fromEntries(PATH.slice(0, 4).map((n, i) => [n.id, { s: i === 2 ? 2 : 3, at: Date.now() }])),
  xp: 120,
  days: { [day(0)]: 20, [day(1)]: 15, [day(2)]: 25, [day(3)]: 10, [day(4)]: 20 },
  review: [],
  answered: 40,
  correct: 36,
  free: true,
  ...extra,
});

async function load(p) {
  await send('Page.navigate', { url: APP });
  await sleep(500);
  await ev(`localStorage.clear(); localStorage.setItem('nimbo:v1', ${JSON.stringify(JSON.stringify(p))})`);
  await send('Page.navigate', { url: APP });
  await waitFor('Parcours');
  await ev('document.fonts.ready.then(() => 1)');
  await sleep(900);
}

const DEVICES = {
  iphone: { dir: 'iphone-6.9', W: 1320, H: 2868, view: [402, 830], short: 700, dpr: 4, frame: { w: 1060, h: 2300, border: 26, outer: 150, inner: 124, status: 170, left: 130, top: 880, island: true } },
  ipad: { dir: 'ipad-13', W: 2064, H: 2752, view: [1032, 1270], short: 1110, dpr: 2, frame: { w: 1640, h: 2300, border: 34, outer: 100, inner: 66, status: 56, left: 212, top: 880, island: false } },
};

/** Captures every app screen for one device; returns images, lifted elements and their boxes. */
async function capture(kind) {
  const d = DEVICES[kind];
  const dir = path.join(work, kind);
  const screens = {};
  const pops = {};
  const [vw, vh] = d.view;
  let current;
  const snapScreen = async (name) => {
    current = name;
    console.log(`  ${kind}: ${name}`);
    await ev('document.activeElement && document.activeElement.blur()');
    await sleep(450);
    screens[name] = { file: path.join(dir, `${name}.png`), top: await topColor() };
    await shot(screens[name].file);
  };
  const lift = async (name, text, opts) => {
    const b = await boxOf(text, opts);
    if (!b) throw new Error(`nothing to lift for ${name}: "${text}"`);
    pops[name] = { screen: current, ...b };
  };

  await size(vw, vh, d.dpr);

  await load(progress({ free: false }));
  await snapScreen('path');
  await lift('next', 'Comment les machines se parlent', { minW: 280 });
  const mascot = await ev(`document.querySelector('#root svg[viewBox="0 0 120 100"]').outerHTML`);

  await load(progress());
  await click('Orchestration : le cluster');
  await click('Continuer');
  await click('Continuer');
  await waitFor('Le cluster en action');
  await click('worker-1 · worker');
  await waitFor('est tombé');
  await snapScreen('cluster');
  await lift('dead', 'worker-1 · worker', { minW: 90 });
  await lift('healed', 'est tombé', { pad: 16 });
  pops.healed.y += 8;
  pops.healed.h -= 8;

  await size(vw, d.short, d.dpr);
  await load(progress());
  const lesson = UNITS.flatMap((u) => u.lessons).find((l) => l.id === 'u2-l0');
  await click(lesson.title);
  for (let i = 0; i < lesson.cards.length; i++) await click(i === lesson.cards.length - 1 ? 'Passer au quiz' : 'Continuer');
  const q = lesson.quiz[0];
  await waitFor(q.q);
  if (q.k === 'mcq') await click(q.o[(q.a + 1) % q.o.length]);
  else if (q.k === 'tf') await click(q.a ? 'Faux' : 'Vrai');
  else throw new Error('the first quiz question must be a choice');
  await click('Vérifier');
  await waitFor('Pas tout à fait');
  await snapScreen('quiz');
  await lift('why', 'Pas tout à fait', { minW: 280 });

  await size(vw, vh, d.dpr);
  await load(progress({ review: ['u2:2'] }));
  const oral = ALL_ORAL.find((o) => o.key === 'u2:2');
  await click('Oral blanc');
  await click('Revoir maintenant');
  await waitFor(oral.q);
  await click('Voir la réponse modèle');
  await snapScreen('oral');
  await lift('answer', plain(oral.a).slice(0, 40), { minW: 280 });

  await load(progress());
  await click('Sources');
  await waitFor('ressources');
  await click('Vidéos');
  await click(UNITS.find((u) => u.id === 'u5').title);
  await ev(`window.scrollTo(0, 0); document.querySelectorAll('#root div').forEach((e) => { if (e.scrollTop) e.scrollTop = 0; })`);
  await snapScreen('sources');
  await lift('video', 'Docker in 100 Seconds', { minW: 280 });

  return { d, screens, pops, mascot };
}

// ---------------- composition ----------------
const CHECK = '<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")`;
const PEARL = `radial-gradient(900px 900px at 0% 8%, #C9F3E8 0%, transparent 62%), radial-gradient(1000px 900px at 100% 22%, #DCE3FF 0%, transparent 60%), radial-gradient(1100px 1000px at 15% 78%, #FDE1D3 0%, transparent 60%), radial-gradient(1000px 1000px at 95% 95%, #EBDDFF 0%, transparent 62%), #F8F5EF`;
const PEARL_WIDE = `radial-gradient(1000px 900px at 0% 8%, #C9F3E8 0%, transparent 62%), radial-gradient(1100px 1000px at 50% 30%, #DCE3FF 0%, transparent 60%), radial-gradient(1100px 1000px at 10% 85%, #FDE1D3 0%, transparent 60%), radial-gradient(1000px 1000px at 92% 12%, #FFE7C7 0%, transparent 60%), radial-gradient(1100px 1000px at 90% 90%, #EBDDFF 0%, transparent 62%), #F8F5EF`;

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{background:#ddd}
section{position:relative;overflow:hidden;font-family:'Inter Tight',sans-serif;color:#062456}
section::after{content:"";position:absolute;inset:0;background:${GRAIN};opacity:.16;mix-blend-mode:multiply;pointer-events:none;z-index:9}
.head{position:absolute;top:150px;text-align:center;padding:0 70px}
.kicker{font-size:30px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#038190}
h1{font-size:146px;line-height:1;font-weight:800;letter-spacing:-.04em;word-spacing:.08em;margin-top:22px;white-space:nowrap}
h1 em{font-style:normal;background:linear-gradient(90deg,#038190 0%,#0AA198 55%,#3CC9B8 100%);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:6px}
.sub{font-size:46px;font-weight:600;color:#5B6B80;margin-top:28px;letter-spacing:-.015em}
.phone{position:absolute;background:#fff;border-style:solid;border-color:rgba(255,255,255,.94);box-shadow:0 0 0 2px rgba(6,36,86,.07),0 60px 140px rgba(40,60,90,.2)}
.phone .clip{position:absolute;inset:0;overflow:hidden}
.phone img{display:block;width:100%}
.island{position:absolute;left:50%;top:40px;width:330px;height:96px;border-radius:60px;background:#0B0F14;transform:translateX(-50%);z-index:3}
.card{position:absolute;overflow:hidden;background:#fff;z-index:4;box-shadow:0 50px 110px rgba(16,24,40,.2),0 10px 30px rgba(16,24,40,.1)}
.card img{display:block;width:100%}
.chip{position:absolute;z-index:5;display:inline-flex;align-items:center;gap:14px;padding:22px 34px;border-radius:999px;background:rgba(255,255,255,.88);backdrop-filter:blur(18px);font-size:34px;font-weight:800;color:#062456;box-shadow:0 18px 50px rgba(16,24,40,.13);white-space:nowrap}
.chip span{color:#fff;background:#038190;border-radius:50%;width:48px;height:48px;display:grid;place-items:center;font-size:28px}
.mascot{position:absolute;z-index:6;filter:drop-shadow(0 30px 40px rgba(6,36,86,.22))}
.mascot svg{width:100%;height:auto;display:block}
`;

const page = (body, extra = '') => `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700;800&display=swap" rel="stylesheet">
<style>${CSS}${extra}</style></head><body>${body}</body></html>`;

function phone(c, name, { left, top, style = '' } = {}) {
  const f = c.d.frame;
  const s = c.screens[name];
  return (
    `<div class="phone" style="left:${left ?? f.left}px;top:${top ?? f.top}px;width:${f.w}px;height:${f.h}px;border-width:${f.border}px;border-radius:${f.outer}px;${style}">` +
    (f.island ? '<div class="island"></div>' : '') +
    `<div class="clip" style="border-radius:${f.inner}px"><div style="height:${f.status}px;background:${s.top}"></div><img src="file://${s.file}"></div></div>`
  );
}

const scaleOf = (c) => (c.d.frame.w - 2 * c.d.frame.border) / c.d.view[0];

/** One element of a screen capture, shown at the given width. */
function crop(c, p, width) {
  const z = width / p.w;
  return `<div style="position:relative;overflow:hidden;width:${width.toFixed(0)}px;height:${(p.h * z).toFixed(0)}px"><img src="file://${c.screens[p.screen].file}" style="position:absolute;max-width:none;width:${(c.d.view[0] * z).toFixed(1)}px;left:${(-p.x * z).toFixed(1)}px;top:${(-p.y * z).toFixed(1)}px"></div>`;
}

/** The element exactly over its own spot on the screen, then tilted and enlarged. */
function lifted(c, name, rot, grow = 1.1, { left = c.d.frame.left, top = c.d.frame.top, max = 0 } = {}) {
  const f = c.d.frame;
  const p = c.pops[name];
  const k = scaleOf(c);
  const x = left + f.border + p.x * k;
  const y = top + f.border + f.status + p.y * k;
  const w = p.w * k;
  const g = max ? Math.min(grow, max / w) : grow;
  return `<div class="card" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:${w.toFixed(0)}px;border-radius:${(p.r * k).toFixed(0)}px;transform:rotate(${rot}deg) scale(${g})">${crop(c, p, w)}</div>`;
}

const floating = (c, name, style, width) => {
  const p = c.pops[name];
  return `<div class="card" style="width:${width}px;border-radius:${((p.r * width) / p.w).toFixed(0)}px;${style}">${crop(c, p, width)}</div>`;
};
const chip = (text, style) => `<div class="chip" style="${style}"><span>${CHECK}</span>${text}</div>`;
const head = (c, kicker, l1, l2, sub = '', left = 0) =>
  `<div class="head" style="left:${left}px;width:${c.d.W}px"><div class="kicker">${kicker}</div><h1>${l1}<br><em>${l2}</em></h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div>`;
const slide = (c, inner, wide = false) => `<section style="width:${wide ? 2 * c.d.W : c.d.W}px;height:${c.d.H}px;background:${wide ? PEARL_WIDE : PEARL}">${inner}</section>`;

function slides(c) {
  const { W, frame: f } = c.d;
  const ipad = !f.island;
  const chipTop = f.top + (ipad ? -40 : 130);
  const right = `right:${ipad ? 110 : 60}px;top:${chipTop}px`;
  const left = `left:${ipad ? 110 : 66}px;top:${chipTop}px`;
  const panoLeft = (2 * W - f.w) / 2;
  const panoTop = f.top - 60;
  const mascot = (style, width) => `<div class="mascot" style="width:${width}px;${style}">${c.mascot}</div>`;

  return [
    slide(
      c,
      head(c, 'Parcours', 'Le cloud,', 'étape par étape.', '10 unités, même si tu pars de zéro.') +
        phone(c, 'path') +
        lifted(c, 'next', -3.5, 1.09) +
        chip('Sans compte', right) +
        mascot(`left:${ipad ? 90 : 26}px;top:${f.top - (ipad ? 250 : 130)}px;transform:rotate(-9deg)`, ipad ? 330 : 250),
    ),
    slide(
      c,
      head(c, 'Simulateur', 'Une panne ?', 'Coupe un nœud…') +
        head(c, 'Simulateur', '…le cluster', 'se répare.', '', W) +
        phone(c, 'cluster', { left: panoLeft, top: panoTop }) +
        floating(c, 'dead', `left:${ipad ? 240 : 80}px;top:${ipad ? 1350 : 1420}px;transform:rotate(-7deg)`, ipad ? 700 : 520) +
        floating(c, 'healed', `left:${ipad ? 2 * W - 1010 : 2 * W - 790}px;top:${ipad ? 1750 : 1830}px;transform:rotate(4deg)`, ipad ? 900 : 730) +
        chip('Touche un worker pour le couper', `left:${ipad ? 190 : 46}px;top:${ipad ? 2120 : 2090}px`) +
        chip('Ses conteneurs repartent ailleurs', `left:${ipad ? 2 * W - 920 : 2 * W - 700}px;top:${ipad ? 1180 : 1290}px`),
      true,
    ),
    slide(
      c,
      head(c, 'Quiz', 'Une erreur ?', 'Tu comprends.', 'Chaque réponse est expliquée.') +
        phone(c, 'quiz') +
        lifted(c, 'why', 3.5, 1.09, { max: W - (ipad ? 220 : 90) }) +
        chip('La question revient à la fin', left),
    ),
    slide(
      c,
      head(c, 'L’oral du prof', 'L’oral,', 'sans stress.', 'Réponses modèles et points à citer.') +
        phone(c, 'oral') +
        lifted(c, 'answer', -3.5, 1.09, { max: W - (ipad ? 220 : 90) }) +
        chip('Réponds à voix haute', right),
    ),
    slide(
      c,
      head(c, 'Sources', 'Vidéos et docs,', 'dans l’app.', 'Sans quitter Nimbo.') +
        phone(c, 'sources') +
        lifted(c, 'video', 3.5, 1.11, { max: W - (ipad ? 220 : 90) }) +
        chip('Plus de 200 sources', left),
    ),
  ];
}

// ---------------- header and search results ----------------
const NIGHT = 'radial-gradient(34% 55% at 80% 8%, rgba(110,236,210,.55) 0%, transparent 70%), radial-gradient(32% 55% at 99% 62%, rgba(150,168,255,.55) 0%, transparent 70%), radial-gradient(34% 50% at 60% 104%, rgba(255,176,146,.42) 0%, transparent 70%), radial-gradient(38% 55% at 50% 48%, rgba(3,129,144,.55) 0%, transparent 72%), radial-gradient(30% 50% at 8% 100%, rgba(58,90,190,.45) 0%, transparent 70%), linear-gradient(100deg,#03112B 0%,#062456 48%,#003A6C 100%)';
const NIGHT_CSS = `section::after{mix-blend-mode:screen;opacity:.07}
.focus{position:absolute;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#fff}
.focus .mascot{position:static}
.focus h1{margin-top:34px;line-height:1.02;text-shadow:0 12px 50px rgba(3,17,43,.55)}
.focus h1 em{text-shadow:none;background-image:linear-gradient(90deg,#3CC9B8 0%,#8AF0D8 100%);padding-bottom:.06em}
.row{display:flex;gap:30px;margin-top:54px}
.row .chip{position:static;font-size:48px;padding:26px 40px}`;

/** Wired dots behind the artwork (machines in a cluster), left out behind the headline. */
function network(w, h, safe) {
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pts = [];
  for (let y = 110; y < h; y += 320) for (let x = 120; x < w; x += 400) pts.push([x + (rnd() - 0.5) * 260, y + (rnd() - 0.5) * 210]);
  const free = pts.filter(([x, y]) => !(x > safe.x - 60 && x < safe.x + safe.w + 60 && y > safe.y - 60 && y < safe.y + safe.h + 60));
  let out = '';
  free.forEach((p, i) => free.slice(i + 1).forEach((q) => {
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 450 && rnd() < 0.55) out += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="rgba(255,255,255,.13)" stroke-width="4"/>`;
  }));
  free.forEach(([x, y]) => (out += `<circle cx="${x}" cy="${y}" r="${9 + rnd() * 9}" fill="rgba(190,240,230,.24)"/>`));
  return `<svg width="${w}" height="${h}" style="position:absolute;left:0;top:0">${out}</svg>`;
}

/** Apple crops to the middle on small screens, so the headline stays inside its safe area. */
function creative(c, { w, h, safe, font, mascot, chips = [], phones, cards }) {
  const f = c.d.frame;
  const rig =
    phones.map(([name, cx, cy, scale, rot]) => phone(c, name, { left: cx - f.w / 2, top: cy - f.h / 2, style: `transform:rotate(${rot}deg) scale(${scale});` })).join('') +
    cards.map(([name, left, top, width, rot]) => floating(c, name, `left:${left}px;top:${top}px;transform:rotate(${rot}deg)`, width)).join('');
  const focus =
    `<div class="focus" style="left:${safe.x}px;top:${safe.y}px;width:${safe.w}px;height:${safe.h}px">` +
    `<div class="mascot" style="width:${mascot}px">${c.mascot}</div>` +
    `<h1 style="font-size:${font}px">Apprends le cloud<br><em>en jouant.</em></h1>` +
    (chips.length ? `<div class="row">${chips.map((t) => chip(t, '')).join('')}</div>` : '') +
    '</div>';
  return page(`<section style="width:${w}px;height:${h}px;background:${NIGHT}">${network(w, h, safe)}${rig}${focus}</section>`, NIGHT_CSS);
}

const CREATIVE = {
  'header-3840x1646': {
    w: 3840, h: 1646, safe: { x: 1097, y: 493, w: 1646, h: 661 }, font: 160, mascot: 240,
    phones: [['cluster', 540, 1080, 0.62, -9], ['quiz', 3300, 1080, 0.62, 9]],
    cards: [['healed', 500, 1225, 660, -4], ['next', 2640, 180, 660, 5]],
  },
  'search-3840x2560': {
    w: 3840, h: 2560, safe: { x: 836, y: 765, w: 2168, h: 1030 }, font: 228, mascot: 320,
    chips: ['Quiz expliqués', 'Simulateur de cluster', 'Oral blanc'],
    phones: [['cluster', 510, 1560, 0.74, -9], ['oral', 3330, 1560, 0.74, 9]],
    cards: [['next', 720, 270, 1000, -5], ['healed', 2130, 320, 1050, 4], ['why', 940, 1930, 900, 4], ['dead', 2230, 2040, 640, -6]],
  },
};

/** Renders one layout with Chrome's one-shot screenshot, then cuts it to the exact size. */
function render(html, file, width, height, clips) {
  const t0 = Date.now();
  const htmlFile = path.join(work, 'slide.html');
  const raw = path.join(work, 'raw.png');
  writeFileSync(htmlFile, html);
  rmSync(raw, { force: true });
  // the window is taller than the layout on purpose: headless Chrome keeps some of it for itself
  execFileSync('google-chrome', ['--headless=new', '--no-sandbox', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=1', `--user-data-dir=${work}/render`, `--window-size=${width},${height + 300}`, '--virtual-time-budget=20000', `--screenshot=${raw}`, `file://${htmlFile}`], { stdio: 'ignore', timeout: 180000 });
  const part = width / clips.length;
  clips.forEach((x, i) => {
    const out = file(i);
    mkdirSync(path.dirname(out), { recursive: true });
    // the stores refuse an alpha channel
    execFileSync('python3', ['-I', '-c', 'import sys\nfrom PIL import Image\nx,w,h=map(int,sys.argv[3:6])\nim=Image.open(sys.argv[1])\nassert im.width>=x+w and im.height>=h, im.size\nim.crop((x,0,x+w,h)).convert("RGB").save(sys.argv[2])', raw, out, String(x), String(part), String(height)]);
    console.log(`    ${path.relative(OUT, out)} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  });
}

try {
  await send('Page.enable');
  await send('Runtime.enable');
  let phoneShots;
  const creativeOnly = process.argv.includes('creative');
  for (const kind of creativeOnly ? ['iphone'] : ['iphone', 'ipad']) {
    const c = await capture(kind);
    if (kind === 'iphone') phoneShots = c;
    if (creativeOnly) continue;
    let n = 0;
    for (const html of slides(c)) {
      const wide = html.includes(`width:${2 * c.d.W}px;height:${c.d.H}px`);
      const first = n + 1;
      n += wide ? 2 : 1;
      render(page(html), (i) => path.join(OUT, c.d.dir, `${first + i}.png`), wide ? 2 * c.d.W : c.d.W, c.d.H, wide ? [0, c.d.W] : [0]);
    }
    console.log(`${c.d.dir}: ${n} screenshots`);
  }
  // smaller iPhone slots: the same pictures at Apple's exact sizes
  if (!creativeOnly) execFileSync('python3', ['-I', '-c', 'import sys, pathlib\nfrom PIL import Image\nout = pathlib.Path(sys.argv[1])\nfor name, w, h in (("iphone-6.3", 1206, 2622), ("iphone-6.5", 1284, 2778)):\n    (out / name).mkdir(exist_ok=True)\n    for f in sorted((out / "iphone-6.9").glob("*.png")):\n        im = Image.open(f).convert("RGB")\n        tall = max(h, round(im.height * w / im.width))\n        im.resize((w, tall), Image.LANCZOS).crop((0, 0, w, h)).save(out / name / f.name)\n', OUT]);
  for (const [name, o] of Object.entries(CREATIVE)) render(creative(phoneShots, o), () => path.join(OUT, 'header-search', `${name}.png`), o.w, o.h, [0]);
} finally {
  ws.close();
  chrome.kill();
  server.close();
  await sleep(500);
  rmSync(work, { recursive: true, force: true, maxRetries: 5 });
}
