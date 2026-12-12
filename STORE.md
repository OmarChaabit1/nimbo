# Publishing Nimbo to Google Play and the App Store

## What is already prepared

| Item | Where |
| --- | --- |
| App name, bundle id `app.nimbo.learn`, version 1.0.0 | `app.json` |
| App icon, Android adaptive + themed icon, splash, favicon | `assets/` (rebuild: `python3 scripts/make-icons.py`) |
| Build and submit profiles | `eas.json` |
| Play icon 512×512 and feature graphic 1024×500 | `store/` |
| Screenshots: iPhone 6.9", iPad 13", Android phone | `store/screenshots/` |
| Privacy policy (web page and in-app card) | `public/privacy.html`, Profile tab |
| Encryption export answer (no custom encryption) | `app.json` → `ios.config` |

The screenshots come from the web build at device sizes. Retake them on a real
device before the final submission if you want the native system fonts in them.

**Check before the first upload:** the bundle id `app.nimbo.learn` can never be
changed once an app is published with it, and the store name must still be free
(you find out when you create the app in each console).

## Accounts you need (only you can create them)

- **Expo** account (free): runs the cloud builds.
- **Google Play Console**: one-time registration fee (US$25 at the time of writing).
- **Apple Developer Program**: yearly fee (US$99 at the time of writing). No Mac is needed with cloud builds.

## Step 0 — link the project to your Expo account

```bash
cd ~/Documents/FREE/cloudquest
eas login                 # your own Expo account
eas init                  # creates the project id in app.json
```

## Android

1. **Test on a real phone first** (installable APK):
   ```bash
   eas build --platform android --profile preview
   ```
2. Production bundle (AAB):
   ```bash
   eas build --platform android --profile production
   ```
3. In Play Console: create the app, fill the store listing (texts below), the
   privacy policy URL, **Data safety** and **Content rating**.
4. Upload: `eas submit --platform android` (needs a Google service account key,
   see https://docs.expo.dev/submit/android.md), or upload the `.aab` by hand.
5. **New personal accounts:** Google requires a closed test with at least 12
   testers who stay opted in for 14 days before you can publish to everyone
   (https://support.google.com/googleplay/android-developer/answer/14151465).
   Your classmates can be the testers, so start this early.

## iOS

Build and upload (done for 1.0.0, build 1):

```bash
npx eas-cli@latest build -p ios --profile production --auto-submit
```

Then in App Store Connect:

| Field | Value |
| --- | --- |
| Screenshots | `store/screenshots/ios-6.9` and `ios-ipad-13` |
| Description, keywords | see below |
| Subtitle | `Le cloud, étape par étape` |
| Category | Education |
| Price | Free |
| Privacy Policy URL | `https://nimbo-learn.expo.app/privacy.html` |
| Marketing URL (optional) | `https://nimbo-learn.expo.app` |
| Support URL | a page with a way to contact you (not published yet) |
| Copyright | `2026 Omar CHAABIT` |
| Sign-in required | No |
| Content Rights | third-party content: yes (Stack Overflow and Wikipedia text under CC BY-SA with credit, YouTube's embedded player, public web pages) |
| Age rating: unrestricted web access | No: pages stay on the source's own site, with no address bar |
| Age rating: advertising | Yes: YouTube's embedded player can show ads |
| Age rating: everything else | No / None; override: Not Applicable (global rating 4+) |

**App Privacy.** Do not answer "Data Not Collected": Apple asks you to declare
data collected through web views unless users browse the open web, and YouTube
and the other sites can collect data. A reasonable declaration (a judgement, not
legal advice): Usage Data and Identifiers, for App Functionality and Third-Party
Advertising (YouTube's ads), not linked to the user, not used for tracking. Nimbo itself sends nothing anywhere; videos use
YouTube's privacy-enhanced player. Google Play's **Data safety** form has the
same rule for web views.

## Store listing texts

**Name** (30 max): `Nimbo - Apprends le cloud`
**Subtitle, iOS** (30 max): `Le cloud, étape par étape`
**Short description, Play** (80 max): `Apprends le cloud computing en jouant : leçons, quiz et oral blanc.`
**Category**: Education. **Copyright**: `2026 Omar CHAABIT`

**Promotional text, iOS** (170 max)

```
Prépare ton cours de cloud computing : réseau, virtualisation, Docker, sécurité, DevOps. Leçons courtes, quiz expliqués et entraînement à l'oral du prof.
```

**Description** (4000 max)

```
Nimbo t'apprend le cloud computing étape par étape, même si tu pars de zéro.

UN PARCOURS EN 10 UNITÉS
Réseau, définition du cloud (NIST), architecture, virtualisation, Docker et orchestration, sécurité, développement et DevOps, données et machine learning, exploitation et coûts, examen final.

APPRENDRE EN JOUANT
• Des leçons courtes et des schémas interactifs : casse un nœud et regarde le cluster se réorganiser.
• Des quiz avec explications : une erreur revient à la fin, jusqu'à ce que tu la comprennes.
• XP, étoiles et série de jours pour garder le rythme.

PRÉPARER L'ORAL
• Des questions de prof, des réponses modèles et les points à citer.
• Un oral blanc de 10 questions au hasard.
• La liste de tes questions à revoir.

ALLER PLUS LOIN
• Des vidéos à regarder et des textes à lire directement dans l'app : documentation, YouTube, Stack Overflow, Wikipédia.
• Un glossaire français / anglais.

Aucun compte à créer. Nimbo n'ajoute ni publicité ni suivi ; les vidéos et pages externes suivent les règles de leur site.
```

**Keywords, iOS** (100 max; the word "cloud" is already in the name)

```
docker,kubernetes,virtualisation,devops,iaas,saas,réseau,linux,cours,quiz,examen,informatique,oral
```

**App Review notes**

```
No account or login is needed: open the app and start.
Nimbo is a French course about cloud computing (lessons, quizzes, oral-exam practice, glossary).
In the "Sources" tab, third-party pages and YouTube videos open inside the app; navigation is limited to each source's own site.
Text copied from Stack Overflow and Wikipedia is under CC BY-SA and credited in the app.
```

## Privacy policy URL

Live: https://nimbo-learn.expo.app/privacy.html (already set as `PRIVACY_URL` in `src/brand.ts`).
The website is updated with `npx expo export -p web && eas deploy --prod`.
Apple also wants a support URL with a way to contact you, and both stores ask for a contact e-mail.
