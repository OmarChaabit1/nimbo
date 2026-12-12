// Packs the web export into the flat files a claude.ai artifact serves.
//
//   npx expo export -p web && node scripts/build-artifact.mjs
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(ROOT, 'dist-artifact');
const jsDir = path.join(DIST, '_expo', 'static', 'js', 'web');
const bundles = readdirSync(jsDir).filter((f) => f.endsWith('.js'));
if (bundles.length !== 1) throw new Error(`expected one bundle, found ${bundles.length}`);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
writeFileSync(path.join(OUT, 'app.js'), readFileSync(path.join(jsDir, bundles[0])));
copyFileSync(path.join(DIST, 'privacy.html'), path.join(OUT, 'privacy.html'));

writeFileSync(
  path.join(OUT, 'index.html'),
  `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Nimbo, apprends le cloud</title>
<meta name="claude:search" content="A step-by-step, game-like course in French on cloud computing fundamentals: networking, cloud models, architecture, virtualisation, Docker and Swarm, security, DevOps, data and machine learning, operations and costs. Short lessons, quizzes, oral exam practice, a glossary and checked resources.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@600;700&display=swap">
<style>
  html, body, #root { height: 100%; margin: 0; }
  body { overflow: hidden; background: #f4f7fa; color: #1c2733; font-family: Inter, system-ui, sans-serif; }
  #root { display: flex; }
  @media (prefers-color-scheme: dark) { body { background: #071a33; color: #eaf2f6; } }
  :root[data-theme="light"] body { background: #f4f7fa; color: #1c2733; }
  :root[data-theme="dark"] body { background: #071a33; color: #eaf2f6; }
  .boot { margin: auto; text-align: center; padding: 24px; }
</style>
</head>
<body>
<div id="root"><p class="boot">Nimbo se prépare…</p></div>
<script src="./app.js" defer></script>
</body>
</html>
`,
);
console.log('dist-artifact ready:', readdirSync(OUT).join(', '));
