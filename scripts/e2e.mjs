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
const { UNITS, PATH } = require(path.join(work, 'content', 'index.js'));
const PATH_LEN = PATH.length;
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
    await sleep(150);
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
  await sleep(60);
  for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: box.x, y: box.y, button: 'left', clickCount: 1 });
  await sleep(220);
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
  await waitFor('Parcours');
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

const ok = (label) => console.log('  ok  ' + label);
// PEEK=<folder> saves a picture of each reader view, to check the layout by eye.
const peek = async (name) => {
  if (!process.env.PEEK) return;
  await sleep(3500);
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

  // every interactive widget, in the lesson that shows it
  await click('Parcours');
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

  // admin panel: a video added and one hidden must reach the students' app
  const unit5 = UNITS[4];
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
  await click(`5. ${unit5.title}`);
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
  await click(`5. ${unit5.title}`);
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

  if (SHOTS) {
    console.log('screenshots');
    const day = (back) => {
      const d = new Date(Date.now() - back * 86400000);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };
    const demo = {
      v: 1,
      done: Object.fromEntries(PATH.slice(0, 4).map((n, i) => [n.id, { s: i === 2 ? 2 : 3, at: Date.now() }])),
      xp: 55,
      days: { [day(0)]: 15, [day(1)]: 20, [day(2)]: 20 },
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
      await click(UNITS[1].lessons[1].title);
      await waitFor(UNITS[1].lessons[1].cards[0].t);
      await click('Continuer');
      await waitFor(UNITS[1].lessons[1].cards[1].t);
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
