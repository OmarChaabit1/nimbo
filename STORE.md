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

1. ```bash
   eas build --platform ios --profile production   # asks for your Apple ID
   eas submit --platform ios
   ```
2. In App Store Connect: add the app to **TestFlight** first, then fill the
   listing and submit for review.
3. **App Privacy**: answer "Data Not Collected".
   Pages and YouTube videos are shown in an in-app web view, so answer the age
   rating questions about web content and user-generated content (Reddit, Stack
   Overflow, YouTube) truthfully.

## Store listing texts

**Name** (30 max): `Nimbo : apprends le cloud`
**Subtitle, iOS** (30 max): `Le cloud, étape par étape`
**Short description, Play** (80 max): `Apprends le cloud computing en jouant : leçons, quiz et oral blanc.`
**Keywords, iOS** (100 max): `cloud,docker,kubernetes,virtualisation,devops,réseau,linux,cours,quiz,examen,informatique,oral`
**Category**: Education. **Age rating**: no sensitive content; target audience 13+.

**Full description (FR)**

> Nimbo t'apprend le cloud computing étape par étape, même si tu pars de zéro.
>
> • Un parcours en 10 unités : réseau, définition du cloud (NIST), architecture,
>   virtualisation, Docker et orchestration, sécurité, développement et DevOps,
>   données et machine learning, exploitation et coûts, examen final.
> • Des leçons courtes, des schémas interactifs et des quiz avec explications.
> • L'oral du prof : des questions, des réponses modèles et les points à citer.
> • Un glossaire français / anglais.
> • Des sources vérifiées pour aller plus loin : documentation, vidéos, Stack Overflow.
> • Séries, XP et étoiles pour garder le rythme.
>
> Pas de compte, pas de publicité, pas de suivi.

**Full description (EN)**

> Nimbo teaches cloud computing one step at a time, in French, even from zero.
> Ten units with short lessons, interactive diagrams, quizzes with explanations,
> oral exam practice with model answers, a French/English glossary and checked
> resources. No account, no ads, no tracking.

## Privacy policy URL

Live: https://nimbo-learn.expo.app/privacy.html (already set as `PRIVACY_URL` in `src/brand.ts`).
The website is updated with `npx expo export -p web && eas deploy --prod`.
Apple also wants a support URL with a way to contact you, and both stores ask for a contact e-mail.
