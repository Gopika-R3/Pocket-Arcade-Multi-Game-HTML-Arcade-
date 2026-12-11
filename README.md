# PIXEL ARCADE — Android build guide

6 retro games (Ball Blast ★, Snake, Runner, Space Shot, Pong, Tap Dash), daily mission, streaks,
achievements, shared coins, AdMob ads (banner on home, interstitial, rewarded).

**Status of this package**
- ✅ Game code syntax-checked and smoke-tested headlessly (all 6 games, thousands of frames, no errors; ad/reward flow tested).
- ✅ Android project generated (Capacitor 8, targetSdk 36, portrait-locked, icons + splash generated, AdMob wired with Google TEST ads).
- ⚠️ NOT done (can't be done in my sandbox): building the signed `.aab`, testing on a real phone, uploading to Play.
  Follow the steps below — about 30–45 min the first time.

---
## PART 1 — Build the .aab (once)
1. Install **Node.js (LTS)** → https://nodejs.org  and **Android Studio** → https://developer.android.com/studio
2. Unzip this folder. In a terminal inside it:
   ```
   npm install
   npx cap sync android
   npx cap open android
   ```
3. Android Studio opens → wait for "Gradle sync" to finish (first time = several minutes, needs internet).
4. **Test on your phone first:** plug in phone (USB debugging on) → press the green ▶ Run button.
   Check: all 6 games play, home screen banner shows a "Test Ad", game-over shows the green "WATCH AD" button.
5. **Make the release file:** menu `Build → Generate Signed App Bundle / APK → Android App Bundle → Next`
   → `Create new…` keystore → save the `.jks` file + passwords somewhere SAFE (Drive + pen drive).
   **If you lose this keystore you can never update your app.** → choose `release` → Finish.
6. The file is at `android/app/release/app-release.aab`. That's what you upload.

### Change the app ID (do this BEFORE your first upload)
`com.pixelarcade.retrogame` is a placeholder. The ID is permanent once published and must be globally unique.
Edit `appId` in `capacitor.config.json` (e.g. `com.yourname.pixelarcade`), then run `npm run regen`
(rebuilds the android folder, re-applies icons, AdMob ID, portrait lock).

---
## PART 2 — Turn on REAL ads (money)
1. Create a free account at https://admob.google.com → **Apps → Add app → Android** → note your **App ID** (`ca-app-pub-…~…`).
2. Create 3 ad units: **Banner**, **Interstitial**, **Rewarded** → note their unit IDs (`ca-app-pub-…/…`).
3. Open `www/index.html`, find `const ADS={` and:
   - set `TEST:false`
   - replace the three `live:'ca-app-pub-XXXX…'` IDs with yours
4. Open `admob.json` → put your App ID → run `npm run regen`, then `npx cap open android` and rebuild the .aab.
5. ⚠️ **NEVER tap your own live ads** (not even "to test") — AdMob can ban the account. Keep `TEST:true` while developing.
6. Payments: AdMob → Payments → add address + tax info + bank. Payout threshold applies; PIN letter may be needed.

How the ads are paced (already coded, tweak in `onGameOver()` in `www/index.html`):
- Banner: home screen only (never during gameplay).
- Interstitial: after every 3rd game over, max once per 90 s, none in the first 2 min — shown when the player taps Retry/Home, never mid-game.
- Rewarded (optional, player-chosen): "+25 coins" on game over, "+30 coins" button on home (2 min cooldown).
Rewarded ads earn the most per view and players don't hate them — if you add more ad spots, add more rewarded ones.

---
## PART 3 — Google Play Console
1. Create developer account (https://play.google.com/console, one-time $25 fee, ID verification).
2. **Create app** → Game → Free. Fill **Store listing** using `STORE_LISTING.md`; icon = `store-listing/icon-512.png`,
   feature graphic = `store-listing/feature-graphic-1024x500.png`; screenshots: take ≥2 from your phone (portrait).
3. **Privacy policy URL** is mandatory (you use ads). Edit `PRIVACY_POLICY.md` (add your email), host it free
   (GitHub Pages / Google Sites / Notion public page), paste the link.
4. **App content** section: Ads = **Yes, contains ads**; Data safety: declare that the app collects
   *Device or other IDs (advertising ID)* for *Advertising* via Google AdMob; target audience **13+ / not for children**;
   fill the content-rating questionnaire honestly (cartoon sci-fi shooting = mild fantasy violence).
5. Upload the `.aab` to a **Closed testing** track first.
6. ⚠️ New *personal* developer accounts must run a closed test with a minimum number of testers
   (was 12 testers for 14 continuous days when I last knew — check the Console, it tells you the exact requirement) before they can apply for Production.
   Start recruiting testers early (friends, classmates, WhatsApp groups).
7. After the test period → apply for production access → publish. Review takes from hours to a few days.

Google also requires new apps to target a recent Android API level — this project targets **API 36**; the Console will warn you if the requirement has moved.

## Updating later
Bump `versionCode` (+1) and `versionName` in `android/app/build.gradle`, rebuild the .aab with the SAME keystore, upload.
(Note: `npm run regen` resets `android/` — if you've hand-edited it, bump versions after regen.)

## Quick test in a browser (no Android needed)
Open `www/index.html` in Chrome. Games work; ads are simulated with a confirm() popup.
