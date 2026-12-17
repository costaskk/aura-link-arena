# Aura Link Arena

An original, fully offline fighting card RPG in one HTML file. No purchases: every gem is earned in play.

## Play
- **Web / offline:** open `index.html` in any modern browser (desktop or phone). No server or internet needed; progress saves in the browser.
- **Android APK:** wrap the page with Capacitor:
  ```bash
  npm init -y && npm i @capacitor/core @capacitor/cli @capacitor/android
  mkdir www && cp index.html www/
  npx cap init "Aura Link Arena" com.auralink.arena --web-dir www
  npx cap add android && npx cap open android   # build the APK in Android Studio
  ```

## Features
- 33 original fighters across 5 types (Blaze › Gale › Volt › Tide › Umbra › Blaze) and 5 rarities (N → UR)
- Orb-link battles: drag through touching orbs; 7+ energy fires a Special, 12+ fires an Ultimate with a full-screen cut-in
- Two 3-fighter rotations, leader skills, passives, type advantage, waves and boss super attacks, plus an auto-battle mode
- 6 story chapters (30 stages), weekly limited event with an event-only fighter, Daily Training, Crystal Trials, Gem Gauntlet and Endless Tower
- Summon portal (single and ×10, SR+ guaranteed on a multi, weekly featured type) paid only with earned gems
- Training, awakening with crystals, potential from duplicates
- **Custom roster loader** (More → Custom roster): create fighters with your own name, type, rarity, moves and passive, plus your own media:
  - a picture (PNG/JPG, or animated GIF/WebP, which keeps animating), used on cards, the home screen and the Ultimate cut-in
  - an optional Special video and Ultimate video, played full-screen in battle in place of the built-in effects (tap to skip; can be turned off in Settings)
  - files are stored in the browser's IndexedDB only; the backup code carries fighter data but not the media
- Daily missions, achievements, login bonus, rank-ups, coin exchange, save backup and restore
