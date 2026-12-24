// End-to-end check of the web build in headless Chrome, plus store screenshots.
//
//   npx expo export -p web
//   node --experimental-websocket scripts/e2e.mjs            (test)
//   node --experimental-websocket scripts/e2e.mjs --shots    (test + screenshots)
import { execFileSync, spawn } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIST = path.join(ROOT, process.env.DIST || 'dist');
const SHOTS = process.argv.includes('--shots');
const work = mkdtempSync(path.join(tmpdir(), 'nimbo-e2e-'));

// The lesson content, compiled so the test knows every right answer.
execFileSync('npx', ['tsc', 'src/content/index.ts', 'src/content/terms.ts', '--outDir', work, '--module', 'commonjs', '--target', 'es2020', '--skipLibCheck', '--ignoreConfig'], { cwd: ROOT, stdio: 'pipe' });
const require = createRequire(import.meta.url);
const { UNITS, PATH, ALL_ORAL, GLOSSARY, QUESTIONS } = require(path.join(work, 'content', 'index.js'));
const PATH_LEN = PATH.length;
const LAYERS = UNITS.flatMap((u) => u.lessons).find((l) => l.id === 'u2-l1');
const read = (name) => require(path.join(ROOT, 'src', 'content', `${name}.json`));
const { TERMS } = require(path.join(work, 'content', 'terms.js'));
const titles = new Set(UNITS.flatMap((u) => u.res.map((r) => r.t)));
const broken = TERMS.flatMap(([, list]) => list).filter((t) => !titles.has(t));
if (broken.length) throw new Error('linked words point to sources that do not exist: ' + broken.join(' | '));

// The admin panel's services, faked in the page: no test ever touches the real repository.
const FAKE_SERVICES = `(() => {
  const real = window.fetch.bind(window);
  const file = () => localStorage.getItem('test:file');
  const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
  window.fetch = async (input, opt = {}) => {
    const url = String(input.url || input);
    if (url.startsWith('https://www.youtube.com/oembed')) return json({ title: 'Docker expliqué en darija', author_name: 'Prof Test' });
    if (url.startsWith('https://api.github.com/')) {
      if (opt.headers.Authorization !== 'Bearer test-key') return json({}, 401);
      if (opt.method === 'PUT') {
        const { content } = JSON.parse(opt.body);
        localStorage.setItem('test:file', new TextDecoder().decode(Uint8Array.from(atob(content), (c) => c.charCodeAt(0))));
        return json({});
      }
      return file() ? json({ sha: 'abc', content: btoa(Array.from(new TextEncoder().encode(file()), (c) => String.fromCharCode(c)).join('')) }) : json({}, 404);
    }
    if (url.startsWith('https://raw.githubusercontent.com/')) return file() ? json(JSON.parse(file())) : json({}, 404);
    return real(input, opt);
  };
})()`;

// ---- static server ----
const TYPES = { '.js': 'text/javascript', '.html': 'text/html; charset=utf-8', '.ico': 'image/x-icon', '.json': 'application/json', '.png': 'image/png' };
const server = createServer((req, res) => {
  let p = path.join(DIST, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(DIST) || !existsSync(p) || statSync(p).isDirectory()) p = path.join(DIST, 'index.html');
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
  createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
// SITE=https://… runs the same checks against a deployed copy.
const URL_ = process.env.SITE ? process.env.SITE.replace(/\/?$/, '/') : `http://127.0.0.1:${server.address().port}/`;

// ---- browser ----
const PORT = 9400 + Math.floor(Math.random() * 400);
const chrome = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${work}/profile`, 'about:blank'], { stdio: 'ignore' });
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
const problems = [];
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id) {
    pending.get(msg.id)?.(msg);
    pending.delete(msg.id);
  } else if (msg.method === 'Runtime.exceptionThrown') {
    problems.push('exception: ' + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text).slice(0, 300));
  } else if (msg.method === 'Runtime.consoleAPICalled' && (msg.params.type === 'error' || msg.params.type === 'warning')) {
    problems.push(`${msg.params.type}: ` + msg.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300));
  }
};
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)));
    ws.send(JSON.stringify({ id, method, params }));
  });
const ev = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;

const plain = (s) => s.replace(/\*\*/g, '').replace(/`([^`]+)`/g, ' $1 ').replace(/\s+/g, ' ').trim();
const pageText = () => ev(`document.getElementById('root').innerText.replace(/\\s+/g,' ')`);

async function waitFor(text, ms = 8000) {
  const want = plain(text);
  for (let t = 0; t < ms; t += 150) {
    if ((await pageText())?.includes(want)) return;
    await sleep(process.env.ALL || process.env.ONLY ? 40 : 150);
  }
  await snap(path.join(ROOT, 'e2e-failure.png'));
  throw new Error(`never saw "${want}". Page: ${(await pageText()).slice(0, 400)}`);
}

async function click(text, { nth = -1, optional = false } = {}) {
  const want = plain(text);
  let box = null;
  for (let t = 0; t < (optional ? 300 : 6000) && !box; t += 150) {
    box = await ev(`(() => {
      const norm = (s) => s.replace(/\\s+/g, ' ').trim();
      const want = ${JSON.stringify(want)};
      const all = [...document.querySelectorAll('#root *')].filter((e) => norm(e.innerText || e.getAttribute('aria-label') || '') === want);
      const leaves = all.filter((e) => !all.some((o) => o !== e && e.contains(o)));
      const el = leaves.at(${nth});
      if (!el) return null;
      el.scrollIntoView({ block: 'center', inline: 'center' });
      const r = el.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    })()`);
    if (!box) await sleep(150);
  }
  if (!box) {
    if (optional) return false;
    await snap(path.join(ROOT, 'e2e-failure.png'));
    throw new Error(`no element "${want}" to click. Page: ${(await pageText()).slice(0, 400)}`);
  }
  await sleep(process.env.ALL || process.env.ONLY ? 20 : 60);
  for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: box.x, y: box.y, button: 'left', clickCount: 1 });
  await sleep(process.env.ALL || process.env.ONLY ? 70 : 220);
  return true;
}

async function snap(file) {
  mkdirSync(path.dirname(file), { recursive: true });
  const { data } = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(file, Buffer.from(data, 'base64'));
}

async function size(width, height, deviceScaleFactor) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor, mobile: true });
}

async function load(progress) {
  await send('Page.navigate', { url: URL_ });
  await sleep(600);
  await ev(`localStorage.clear(); ${progress ? `localStorage.setItem('nimbo:v1', ${JSON.stringify(JSON.stringify(progress))})` : ''}`);
  await send('Page.navigate', { url: URL_ });
  await waitFor('Parcours', 20000);
  await sleep(700);
}

// ---- lesson driving ----
async function answer(ex, { wrong = false } = {}) {
  if (ex.k === 'mcq') await click(wrong ? ex.o[(ex.a + 1) % ex.o.length] : ex.o[ex.a]);
  else if (ex.k === 'tf') await click(ex.a !== wrong ? 'Vrai' : 'Faux');
  else if (ex.k === 'match') {
    for (const [l, r] of ex.pairs) {
      await click(l);
      await click(r);
    }
  } else if (ex.k === 'table') {
    for (const [label, col] of ex.rows) {
      const name = JSON.stringify(`${label} : ${ex.cols[col]}`);
      const box = await ev(`(() => { const e = [...document.querySelectorAll('[role="radio"]')].find((x) => x.getAttribute('aria-label') === ${name}); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
      if (!box) throw new Error('no table cell ' + name);
      for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: box.x, y: box.y, button: 'left', clickCount: 1 });
      await sleep(80);
    }
  } else for (const s of ex.steps) await click(s);
}

async function playLesson(unit, index, { mistake = false, onCard, onFeedback } = {}) {
  const lesson = UNITS[unit - 1].lessons[index];
  for (let i = 0; i < lesson.cards.length; i++) {
    await waitFor(lesson.cards[i].t);
    if (onCard) await onCard(lesson.cards[i], i);
    await click(i === lesson.cards.length - 1 ? 'Passer au quiz' : 'Continuer');
  }
  const queue = lesson.quiz.map((q) => q);
  let missed = false;
  for (let i = 0; i < queue.length; i++) {
    const ex = queue[i];
    await waitFor(ex.q);
    const wrong = mistake && !missed && (ex.k === 'mcq' || ex.k === 'tf');
    await answer(ex, { wrong });
    await click('Vérifier');
    await waitFor(wrong ? 'Pas tout à fait' : 'Bien joué !');
    if (onFeedback) await onFeedback(i);
    if (wrong) {
      missed = true;
      queue.push(ex); // the app asks it again at the end
    }
    await click('Continuer');
  }
  await waitFor('Étape terminée !');
}

// PART=flow,back,daily,sources,lessons,admin runs only some sections, so they can run side by side.
const part = (name) => !process.env.PART || process.env.PART.split(',').includes(name);
const ok = (label) => console.log('  ok  ' + label);
// PEEK=<folder> saves a picture of each reader view, to check the layout by eye.
const peek = async (name) => {
  if (!process.env.PEEK) return;
  await sleep(/^card|^screen/.test(name) ? 300 : 3500);
  await snap(path.join(process.env.PEEK, `${name}.png`));
};

try {
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: FAKE_SERVICES });
  await size(440, 956, 1);

  console.log('content');
  execFileSync('npx', ['tsc', 'src/content/fiches.ts', '--outDir', path.join(work, 'fiches'), '--module', 'commonjs', '--target', 'es2020', '--skipLibCheck', '--ignoreConfig'], { cwd: ROOT, stdio: 'pipe' });
  const { ficheFor } = require(path.join(work, 'fiches', 'fiches.js'));
  const sources = UNITS.flatMap((u) => u.res);
  const bare = sources.filter((r) => !ficheFor(r)).map((r) => r.t);
  if (bare.length) throw new Error(`${bare.length} sources without a summary: ${bare.join(' | ')}`);
  const unread = sources.filter((r) => r.k === 'qa' && !read('articles').hasOwnProperty(r.u)).map((r) => r.u);
  if (unread.length) throw new Error('Q&A without bundled text: ' + unread.join(' '));
  ok(`${sources.length} sources all have a summary, ${Object.keys(read('articles')).length} have their full text`);

  // the course itself: every question can be answered, every name is used once
  const faults = [];
  for (const [key, { ex, node }] of Object.entries(QUESTIONS)) {
    const bad = (why) => faults.push(`${key} (${node.label}): ${why}`);
    const twice = (list) => new Set(list).size !== list.length;
    if (!ex.why) bad('no explanation');
    if (ex.k === 'mcq' && (!(ex.a in ex.o) || twice(ex.o) || ex.o.length < 3)) bad('choices');
    if (ex.k === 'match' && (ex.pairs.length > 4 || twice(ex.pairs.map((x) => x[0])) || twice(ex.pairs.map((x) => x[1])))) bad('pairs');
    if (ex.k === 'order' && twice(ex.steps)) bad('steps');
    if (ex.k === 'table' && (ex.rows.some(([, c]) => !(c in ex.cols)) || twice(ex.rows.map((x) => x[0])) || new Set(ex.rows.map((x) => x[1])).size < 2)) bad('table');
  }
  for (const u of UNITS) for (const l of u.lessons) for (const c of l.cards) if (c.tb?.r.some((row) => row.length !== c.tb.h.length)) faults.push(`table of "${c.t}"`);
  const unique = (name, list) => list.filter((x, i) => list.indexOf(x) !== i).forEach((x) => faults.push(`${name} used twice: ${x}`));
  unique('stage', PATH.map((n) => n.id));
  unique('oral key', ALL_ORAL.map((o) => o.key));
  unique('lesson title', UNITS.flatMap((u) => u.lessons.map((l) => l.title)));
  const old = { u1: [2, 5], u2: [2, 5], u3: [2, 4], u4: [2, 4], u5: [2, 4], u6: [5, 12], u7: [2, 4], u8: [2, 4], u9: [2, 4], u10: [2, 0] }; // version 1.0
  for (const [u, [lessons, orals]] of Object.entries(old)) {
    for (let i = 0; i < lessons; i++) if (!PATH.some((n) => n.id === `${u}-l${i}`)) faults.push(`saved stage lost: ${u}-l${i}`);
    for (let i = 0; i < orals; i++) if (!ALL_ORAL.some((o) => o.key === `${u}:${i}`)) faults.push(`saved oral lost: ${u}:${i}`);
    if (!PATH.some((n) => n.id === `${u}-oral`)) faults.push(`saved stage lost: ${u}-oral`);
  }
  for (const g of GLOSSARY) if (!UNITS.some((u) => u.id === g.u)) faults.push('glossary unit: ' + g.fr);
  if (faults.length) throw new Error(faults.length + ' faults in the course: ' + faults.join(' | '));
  ok(`${UNITS.length} units, ${PATH.length} stages, ${Object.keys(QUESTIONS).length} questions, ${ALL_ORAL.length} orals, ${GLOSSARY.length} words; old progress ids all kept`);

  // dates as the browser counts them: its time zone data can differ from Node's
  const DAYS = await ev(`Object.fromEntries(Array.from({ length: 14 }, (_, i) => i - 4).map((n) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return [n, d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')];
  }))`);
  const day = (n) => DAYS[n];
  const saved = () => ev(`JSON.parse(localStorage.getItem('nimbo:v1'))`);

  if (part('flow')) {
  console.log('flow');
  await load();
  await waitFor('Bienvenue dans Nimbo');
  ok('home screen');

  await click('Commencer');
  await playLesson(1, 0, { mistake: true });
  await waitFor('1 erreur, corrigée');
  await click('Continuer');
  await waitFor(`1/${PATH_LEN} étapes`);
  ok('first lesson: cards, quiz, one wrong answer asked again, XP saved');

  await load(await ev(`JSON.parse(localStorage.getItem('nimbo:v1'))`));
  await waitFor(`1/${PATH_LEN} étapes`);
  ok('progress survives a reload');

  await click('Continuer');
  await playLesson(1, 1);
  await waitFor('Sans aucune erreur');
  await click('Continuer');
  ok('second lesson, all right answers, every exercise type');

  await click('Continuer'); // next node is the unit's oral
  const oral = UNITS[0].oral;
  for (let i = 0; i < oral.length; i++) {
    await waitFor(oral[i].q);
    await click('Voir la réponse modèle');
    await click(i === 0 ? 'À revoir' : 'Je savais');
  }
  await waitFor(`${oral.length - 1}/${oral.length} maîtrisées`);
  await click('Terminer');
  await waitFor(`3/${PATH_LEN} étapes`);
  ok('unit oral, review flag, stage completed');

  // daily review: the missed question waits until tomorrow, then for 3 and 7 days
  const due = Object.entries((await saved()).due);
  if (due.length !== 1 || due[0][1].on !== day(1) || due[0][1].n !== 0) throw new Error('missed question not kept: ' + JSON.stringify(due));
  ok('missed question kept for tomorrow');
  await click('Oral blanc');
  await waitFor('1 question marquée');
  await click('Revoir maintenant');
  await waitFor(oral[0].q);
  await click('Voir la réponse modèle');
  await click('Je savais');
  await click('Terminer');
  await click('Commencer');
  await waitFor('1/10');
  await click("Quitter l'oral");
  ok('mock oral and review list');

  }

  if (part('back')) {
    console.log('going back');
    const n = UNITS.findIndex((u) => u.id === 'c5b') + 1;
    const lesson = UNITS[n - 1].lessons[0];
    const [first, second] = lesson.cards;
    await load({ v: 1, done: {}, xp: 0, days: {}, review: [], answered: 0, correct: 0, free: true });
    // how far the path is scrolled, and whether the lesson's button is on the screen
    const inView = () => ev(`(() => { const e = [...document.querySelectorAll('[role="button"]')].find((x) => (x.getAttribute('aria-label') || '').startsWith(${JSON.stringify(lesson.title + ',')})); if (!e) return false; const r = e.getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; })()`);
    const samePlace = async (how) => {
      await waitFor('Parcours');
      await sleep(400);
      if (!(await inView())) throw new Error(`${how}: the path did not come back to the lesson`);
    };
    const browserBack = async () => {
      await ev('history.back()');
      await sleep(400);
    };
    await click(lesson.title);
    await waitFor(first.t);
    await click('Retour');
    await samePlace('Retour on the first card');
    ok('first card: Retour comes back to the same place in the path');

    await click(lesson.title);
    await waitFor(first.t);
    await click('Continuer');
    await waitFor(second.t);
    await click('Retour');
    await waitFor(first.t);
    for (let i = 0; i < lesson.cards.length; i++) await click(i === lesson.cards.length - 1 ? 'Passer au quiz' : 'Continuer');
    await waitFor(lesson.quiz[0].q);
    await answer(lesson.quiz[0]);
    await click('Relire le cours');
    await waitFor(lesson.cards.at(-1).t);
    await click('Retour');
    await click('Reprendre le quiz');
    await waitFor(lesson.quiz[0].q);
    await click('Vérifier');
    await waitFor('Bien joué !');
    await click('Continuer');
    await waitFor(lesson.quiz[1].q);
    ok('quiz: the course can be read again, the answer is kept');

    await browserBack();
    await samePlace('browser back');
    await click(lesson.title);
    await waitFor(first.t);
    await click('Retour');
    await samePlace('second visit');
    await click('Glossaire');
    await sleep(300);
    await browserBack();
    await samePlace('browser back from a tab');
    ok('browser back: closes the lesson, then the tab, and stays on the site');

    const orals = UNITS[n - 1].oral;
    await ev(`[...document.querySelectorAll('[role="button"]')].filter((x) => (x.getAttribute('aria-label') || '').startsWith(${JSON.stringify(PATH.find((x) => x.unit === n && x.kind === 'oral').label + ',')}))[${UNITS.slice(0, n - 1).filter((u) => u.oral.length).length}].click()`);
    await waitFor(orals[0].q);
    await click('Voir la réponse modèle');
    await click('Je savais');
    await waitFor(orals[1].q);
    await click('Question précédente');
    await waitFor(orals[0].q);
    await waitFor('Réponse modèle');
    ok('oral: the previous question can be seen again');
  }

  if (part('daily')) {
  console.log('daily review');
  const missedKey = 'u1-l0#1';
  const SIZE = UNITS[0].lessons[0].quiz.length; // one lesson finished: its questions fill the session
  const review = async (wrong) => {
    await waitFor('1 erreur à revoir');
    await click('Réviser 10 minutes');
    const queue = [];
    for (let i = 0; i < SIZE + queue.length; i++) {
      await waitFor(`${i + 1}/${SIZE + queue.length}`);
      const page = await pageText();
      const [key, { ex }] = Object.entries(QUESTIONS).find(([k, x]) => x.node.id === 'u1-l0' && page.includes(plain(x.ex.q)) && (i > 0 || k === missedKey));
      const miss = wrong && i === 0;
      if (i === 0 && !page.includes('Déjà ratée')) throw new Error('the missed question does not come first');
      await answer(ex, { wrong: miss });
      await click('Vérifier');
      await waitFor(miss ? 'Pas tout à fait' : 'Bien joué !');
      if (miss) queue.push(key);
      await click('Continuer');
    }
    await waitFor('Révision terminée !');
    await click('Terminer');
  };
  const pretend = async (n) => load({ v: 1, done: { 'u1-l0': { s: 2, at: 1 } }, xp: 10, days: {}, review: [], answered: 6, correct: 5, free: false, due: { [missedKey]: { n, on: day(0) } } });
  await pretend(0);
  await review(false);
  let left = (await saved()).due[missedKey];
  if (left?.n !== 1 || left.on !== day(3)) throw new Error('right answer: expected in 3 days, got ' + JSON.stringify(left));
  await pretend(2);
  await review(false);
  if ((await saved()).due[missedKey]) throw new Error('a learnt question is still waiting');
  await pretend(1);
  await review(true);
  left = (await saved()).due[missedKey];
  if (left?.n !== 0 || left.on !== day(1)) throw new Error('wrong answer: expected tomorrow, got ' + JSON.stringify(left));
  ok('daily review: missed question first, then after 3 days, 7 days, learnt; wrong again starts over');
  }

  if (part('sources')) {
  console.log('sources');
  await load();
  await click('Sources');
  await waitFor('ressources');
  await click('Vidéos');
  await waitFor('Vidéo');
  ok('sources and filters');

  // every kind of source opens inside the app: nothing may leave the page or open a tab
  const tabs = async () => (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).filter((t) => t.type === 'page').length;
  const before = await tabs();
  const frameSrc = () => ev(`document.querySelector('#root iframe')?.src || ''`);
  const all = UNITS.flatMap((u) => u.res);
  const articles = read('articles');
  const frames = new Set(read('frames'));
  const open = async (r) => {
    await click(r.t);
    await waitFor('Adresse d’origine').catch(async (e) => {
      if (!(await frameSrc())) throw e;
    });
  };
  const back = async () => {
    await click('Retour aux sources');
    await waitFor('ressources');
  };

  const video = all.find((r) => r.u.includes('watch?v='));
  await open(video);
  if (!(await frameSrc()).includes('youtube-nocookie.com/embed/')) throw new Error('no video player');
  await peek('video');
  await back();
  ok('video plays in an in-app player');

  await click('Tout');
  const qa = all.find((r) => r.k === 'qa');
  await open(qa);
  await waitFor('La réponse la mieux notée');
  await waitFor('CC BY-SA');
  await peek('qa');
  await click('L’essentiel');
  await waitFor('Résumé écrit pour Nimbo');
  await back();
  ok('Stack Overflow question and answer readable in the app, with credit');

  const wiki = all.find((r) => r.u.includes('wikipedia.org') && articles[r.u]);
  await open(wiki);
  await waitFor('les contributeurs de Wikipédia');
  await back();
  ok('Wikipedia article readable in the app');

  const framed = all.find((r) => frames.has(r.u) && !articles[r.u] && r.k !== 'video');
  await open(framed);
  if ((await frameSrc()) !== framed.u) throw new Error(`page not framed: ${await frameSrc()}`);
  await peek('page');
  await back();
  const closed = all.find((r) => r.k === 'doc' && !frames.has(r.u) && !articles[r.u]);
  await open(closed);
  await waitFor('Résumé écrit pour Nimbo');
  await waitFor('refuse d’être affiché');
  if (await frameSrc()) throw new Error('a frame for a site that refuses it');
  await peek('summary');
  await back();
  ok('pages: framed when the site allows it, summary otherwise');

  if ((await tabs()) !== before) throw new Error('a new browser tab was opened');
  if (!(await ev('location.href')).startsWith(URL_)) throw new Error('left the app');
  ok('no new tab, never left the app');

  await click('Glossaire');
  await ev(`document.querySelector('input').focus()`);
  await send('Input.insertText', { text: 'hyperviseur' });
  await sleep(300);
  await waitFor('Hypervisor');
  ok('glossary search');

  await click('Profil');
  await click('Activer le mode libre');
  await waitFor('Désactiver le mode libre');
  ok('profile and free mode');

  }

  if (part('lessons')) {
  console.log('lessons');
  // someone who had finished version 1.0 keeps every star, and only the new stages are left
  const v1 = Object.fromEntries(Object.entries(old).flatMap(([u, [n]]) => [...Array.from({ length: n }, (_, i) => `${u}-l${i}`), `${u}-oral`]).map((id) => [id, { s: 3, at: 1 }]));
  await load({ v: 1, done: v1, xp: 480, days: {}, review: ['u2:3', 'u9:0'], answered: 120, correct: 110, free: false });
  await waitFor(`${Object.keys(v1).length}/${PATH_LEN} étapes`);
  await click('Oral blanc');
  await waitFor('2 questions marquées');
  await click('Parcours');
  await click(UNITS.at(-1).lessons[0].title);
  await waitFor(UNITS.at(-1).lessons[0].cards[0].t);
  await click('Quitter la leçon');
  ok('progress of version 1.0 kept, its stages still open');

  // the new lessons: cards with tables and expert notes, every new exercise
  await load({ v: 1, done: {}, xp: 0, days: {}, review: [], answered: 0, correct: 0, free: true });
  const fresh = UNITS.flatMap((u) => u.lessons.map((l, i) => [u.n, i, l])).filter(([, , l]) => !/^u\d+-l\d+$/.test(l.id));
  // ALL=1/4 plays the first quarter of them, ALL=2/4 the second…
  const [nth, of] = (process.env.ALL || '0/0').split('/').map(Number);
  const played = [];
  // ONLY=i1,i2 plays those lessons.
  const only = process.env.ONLY?.split(',');
  const some = only ? fresh.filter(([, , l]) => only.includes(l.id)) : of ? fresh.filter((_, i) => i % of === nth - 1) : fresh.filter(([, , l]) => ['i1', 'f2', 'd1', 'o2', 'x2'].includes(l.id));
  for (const [n, i, l] of some) {
    await click(l.title);
    await playLesson(n, i, { onCard: async (c) => (c.tb || c.plus) && peek(`card-${l.id}-${c.t.slice(0, 20).replace(/\W+/g, '-')}`) });
    await click('Continuer');
    await waitFor('étapes · niveau');
    played.push(l.id);
    if (of || only) console.log('      ' + l.id);
  }
  ok(`${played.length} of the ${fresh.length} new lessons played to the end`);

  // every interactive widget, in the lesson that shows it
  const widgets = [];
  for (const u of UNITS) u.lessons.forEach((l, li) => l.cards.forEach((c, ci) => c.w && widgets.push({ u: u.n, li, ci, w: c.w, l })));
  for (const x of widgets) {
    await click(x.l.title);
    for (let i = 0; i < x.ci; i++) await click('Continuer');
    await waitFor(x.l.cards[x.ci].t);
    if (x.w === 'url') await click('Suivant');
    if (x.w === 'stack') await click('SaaS');
    if (x.w === 'arch') await click('Stockage');
    if (x.w === 'sla') {
      await click('99,99 %');
      await waitFor('52 min 34 s');
    }
    if (x.w === 'cluster') {
      await click('worker-1 · worker');
      await waitFor('est tombé');
    }
    await click('Quitter la leçon');
  }
  ok(`${widgets.length} interactive widgets`);

  }

  if (part('admin')) {
  console.log('admin');
  await load({ v: 1, done: {}, xp: 0, days: {}, review: [], answered: 0, correct: 0, free: true });
  // admin panel: a video added and one hidden must reach the students' app
  const unit5 = UNITS.find((u) => u.id === 'u5');
  const hidden = unit5.res.find((r) => r.k === 'video');
  const type = async (selector, text) => {
    await ev(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); e.scrollIntoView({ block: 'center' }); e.focus(); e.select(); })()`);
    await send('Input.insertText', { text });
    await sleep(200);
  };
  await size(390, 844, 1);
  await send('Page.navigate', { url: 'about:blank' });
  await send('Page.navigate', { url: URL_ + '#admin' });
  await waitFor('Connexion');
  await type('#root input', 'wrong-key');
  await click('Se connecter');
  await waitFor('Clé refusée par GitHub.');
  await type('#root input', 'test-key');
  await click('Se connecter');
  await waitFor('Rien à publier');
  await click(unit5.title);
  await type('[aria-label="Lien YouTube"]', 'https://youtu.be/AAAAAAAAAAA?si=x');
  await click('Chercher');
  await waitFor('Ajouter cette vidéo');
  await click('Arabe / darija');
  await type('[aria-label^="Mots qui ouvrent"]', 'conteneur');
  await click('Ajouter cette vidéo');
  await waitFor('Tes vidéos (1)');
  await click('Masquer', { nth: 0 });
  await waitFor('masquée');
  await peek('admin');
  await click('Publier les changements');
  await waitFor('Publié.');
  const file = JSON.parse(await ev(`localStorage.getItem('test:file')`));
  const got = file.units[unit5.id];
  if (got.added[0].id !== 'AAAAAAAAAAA' || got.added[0].lang !== 'AR' || got.hidden[0] !== hidden.u || JSON.stringify(file).includes('test-key')) throw new Error('wrong file published: ' + JSON.stringify(file));
  ok('admin: connect, add a video, hide one, publish');

  await send('Page.navigate', { url: 'about:blank' });
  await send('Page.navigate', { url: URL_ });
  await waitFor('Parcours');
  await click('Sources');
  await click(unit5.title);
  await click('Vidéos');
  await waitFor('Docker expliqué en darija');
  if ((await pageText()).includes(plain(hidden.t))) throw new Error('the hidden video still shows');
  await click('Docker expliqué en darija');
  await sleep(400);
  if (!(await ev(`document.querySelector('#root iframe')?.src || ''`)).includes('embed/AAAAAAAAAAA')) throw new Error('the added video does not play');
  if ((await pageText()).includes('L’essentiel sur ce sujet')) throw new Error('an empty summary under a video without one');
  ok('admin: the students see the change, without a new release');

  // a word inside a lesson opens its source, then the lesson is where it was
  const linkedWord = () => ev(`[...document.querySelectorAll('#root [role="link"], #root a')].map((e) => e.innerText)`);
  const openWord = async (unit, lessonNo, pick) => {
    const lesson = UNITS[unit - 1].lessons[lessonNo];
    await click('Retour aux sources');
    await click('Parcours');
    await click(lesson.title);
    for (let i = 0; i < lesson.cards.length; i++) {
      await waitFor(lesson.cards[i].t);
      const word = (await linkedWord()).find(pick);
      if (word) {
        await peek('lesson-' + word);
        await click(word, { nth: 0 });
        await waitFor('Retour à la leçon').catch(async () => {
          if (!(await ev(`!!document.querySelector('[aria-label="Retour à la leçon"]')`))) throw new Error('no source opened for ' + word);
        });
        await sleep(400);
        const src = await ev(`document.querySelector('#root iframe')?.src || ''`);
        const shown = await pageText();
        await click('Retour à la leçon');
        await waitFor(lesson.cards[i].t);
        await click('Quitter la leçon');
        return { word, src, shown };
      }
      await click(i === lesson.cards.length - 1 ? 'Passer au quiz' : 'Continuer');
    }
    throw new Error('no linked word in lesson ' + lesson.title);
  };
  const lessonWith = (word) => {
    for (const u of UNITS) for (const [i, l] of u.lessons.entries()) if (l.cards.some((c) => new RegExp(`\\b${word}\\b`).test(c.b))) return [u.n, i];
    throw new Error('no lesson mentions ' + word);
  };
  const mine = await openWord(...lessonWith('conteneur'), (w) => /^conteneurs?$/i.test(w));
  if (!mine.src.includes('embed/AAAAAAAAAAA')) throw new Error('the tagged word did not open the admin video: ' + mine.src);
  ok('lesson word opens the video the admin chose for it, lesson kept');
  await ev(`localStorage.clear()`);
  await send('Page.navigate', { url: URL_ });
  await waitFor('Parcours');
  await click('Sources');
  await click('Tout');
  await click(UNITS[0].res[0].t);
  const usual = await openWord(...lessonWith('serveur'), (w) => /^serveurs?$/i.test(w));
  if (!usual.shown.includes('What is a Server?')) throw new Error('wrong source for serveur: ' + usual.shown.slice(0, 200));
  ok('lesson word opens its built-in source');

  }

  if (SHOTS) {
    console.log('screenshots');
    const demo = {
      v: 1,
      done: Object.fromEntries(PATH.slice(0, 4).map((n, i) => [n.id, { s: i === 2 ? 2 : 3, at: Date.now() }])),
      xp: 55,
      days: { [day(0)]: 15, [day(-1)]: 20, [day(-2)]: 20 },
      review: [],
      answered: 24,
      correct: 22,
      free: true,
    };
    const sizes = [
      ['ios-6.9', 440, 956, 3],
      ['ios-ipad-13', 1032, 1376, 2],
      ['play-phone', 360, 720, 3],
    ];
    for (const [name, w, h, dpr] of sizes) {
      const file = (n) => path.join(ROOT, 'store', 'screenshots', name, `${n}.png`);
      await size(w, h, dpr);
      await load(demo);
      await snap(file('1-parcours'));
      await click(LAYERS.title);
      await waitFor(LAYERS.cards[0].t);
      await click('Continuer');
      await waitFor(LAYERS.cards[1].t);
      await ev(`document.activeElement.blur(); document.querySelectorAll('#root div').forEach((d) => (d.scrollTop = 0))`);
      await sleep(400);
      await snap(file('2-qui-gere-quoi'));
      await click('Quitter la leçon');
      await click(UNITS[0].lessons[0].title);
      for (let i = 0; i < UNITS[0].lessons[0].cards.length - 1; i++) await click('Continuer');
      await click('Passer au quiz');
      const ex = UNITS[0].lessons[0].quiz[0];
      await answer(ex);
      await click('Vérifier');
      await waitFor('Bien joué !');
      await ev(`document.activeElement.blur()`);
      await sleep(400);
      await snap(file('3-quiz'));
      await click('Quitter la leçon');
      await click('Oral blanc');
      await click('Commencer');
      await waitFor('1/10');
      await click('Voir la réponse modèle');
      await ev(`document.activeElement.blur()`);
      await sleep(400);
      await snap(file('4-oral'));
      await click("Quitter l'oral");
      await click('Glossaire');
      await ev(`document.activeElement.blur()`);
      await sleep(400);
      await snap(file('5-glossaire'));
      ok(name);
    }
  }

  console.log(problems.length ? `\n${problems.length} console problem(s):\n` + [...new Set(problems)].join('\n') : '\nno console errors or warnings');
  console.log('PASS');
} catch (e) {
  console.error('FAIL: ' + e.message);
  if (problems.length) console.error([...new Set(problems)].slice(0, 8).join('\n'));
  process.exitCode = 1;
} finally {
  ws.close();
  chrome.kill();
  server.close();
  await sleep(500);
  rmSync(work, { recursive: true, force: true, maxRetries: 5 });
}
