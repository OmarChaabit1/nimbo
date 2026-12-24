# Nimbo — apprends le cloud

A step-by-step, game-like cloud computing course in French: 16 units over 9
chapters, lessons, quizzes, oral exam practice, a daily review of past mistakes,
a glossary and checked resources. One Expo (React
Native) code base for Android, iOS and the web.

**Try it: https://nimbo-learn.expo.app**

<p>
  <img src="store/screenshots/ios-6.9/1-parcours.png" width="230" alt="Le parcours par étapes">
  <img src="store/screenshots/ios-6.9/3-quiz.png" width="230" alt="Un quiz corrigé">
  <img src="store/screenshots/ios-6.9/4-oral.png" width="230" alt="L'oral du prof">
</p>

## Run it

```bash
npm install
npx expo start          # then press w for web, or open the exp:// address in Expo Go
```

## Test it

```bash
npx tsc --noEmit
npx expo export -p web
node --experimental-websocket scripts/e2e.mjs           # drives the app in headless Chrome
node --experimental-websocket scripts/e2e.mjs --shots   # also retakes the store screenshots
PART=daily node --experimental-websocket scripts/e2e.mjs   # one part: flow, daily, sources, lessons or admin
PART=lessons ALL=1/5 node --experimental-websocket scripts/e2e.mjs   # plays a fifth of the newer lessons
```

Node 22.13+ is what Expo SDK 58 officially supports; Node 20 works for these
commands but prints warnings.

## Deploy the web version

Any static host works with the `dist/` folder of `npx expo export -p web`.

- **Expo hosting:** `eas login`, then `eas deploy --prod`
  (public address `https://<name>.expo.app`).
- **claude.ai page:** `npx expo export -p web && node scripts/build-artifact.mjs`
  gives `dist-artifact/` (index.html, app.js, privacy.html).

After a public deploy, put the policy address in `PRIVACY_URL` (`src/brand.ts`).

## Stores

See `STORE.md`.

## Change the content

| What | File |
| --- | --- |
| Units 1–3 (foundations, cloud, architecture) | `src/content/basics.ts` |
| Units 4–6 (virtualisation, Docker, security) | `src/content/infra.ts` |
| Units 7–10 (development, data, operations, exam) | `src/content/dev.ts` |
| Sources per unit | `src/content/resources.ts` |
| Glossary | `src/content/index.ts` |
| App name | `src/brand.ts` and `app.json` |

## Admin panel: choose the videos

Open the website with `#admin` (https://nimbo-learn.expo.app/#admin) to add your own
YouTube videos to a unit, order them, or hide built-in ones. It needs a fine-grained
GitHub key limited to this repository (Contents: read and write), which stays in your
browser. Publishing writes `live/videos.json`; every copy of the app reads that file at
start-up, so no new release is needed. Pull before your next push.

## Sources, read inside the app

Tapping a source never opens Chrome or Safari (`src/screens/Reader.tsx`).

| What | Phone app | Website | claude.ai page |
| --- | --- | --- | --- |
| French summary (`src/content/fiches.ts`) | yes, offline | yes | yes |
| Stack Overflow and Wikipedia text | yes, offline | yes | yes |
| YouTube videos | in-app player | in-app player | summary only |
| Other pages | every page, in-app web view | only sites that allow framing | summary only |

After adding or changing a source, add its summary to `fiches.ts`, then run
`python3 scripts/fetch-sources.py` (add `--refresh` to fetch the articles again).
The test fails when a source has no summary.

## Credits and licences

- `src/content/articles.json` copies text from Stack Exchange and Wikipedia under
  [CC BY-SA](https://creativecommons.org/licenses/by-sa/4.0/). Each entry is keyed
  by its source address and names its authors and licence version.
- The project started from an Expo template (MIT, © 650 Industries, see
  `THIRD_PARTY_NOTICES.md`).
- No licence has been chosen yet for the rest of the project.
