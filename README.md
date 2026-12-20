# CavyLife web (for iPhone and any browser)

The parts of the Android app that can run in a browser. No server and no notifications (the owner chose that, 2026-12-20).
Everything is saved in the browser (localStorage) on that device.

## What it has
- Home: fasting ring with the cavy, timer, stages (same names and times as Android), goal 12–48 h, change the start, Eat now, water glasses, weight card (tap = Progress > Body), today's kcal, bathroom counts.
- Progress: fasts (stats + list, edit/delete), body (weight chart + list, measurements), water (14 days).
- Exercise: workout with sets (kg × reps, tick), rest timer with a beep, best set per exercise, the 876-exercise library (photos, how-to, muscle and equipment filters, favourites), other activities by minutes, history.
- Food: day view with kcal and macro targets (Mifflin-St Jeor, like Android without the watch/trend parts), meals from the 6,232 foods (search ignores accents and plurals), favourites, own foods, quick kcal. Saving a meal ends a running fast at the meal time.
- Me: profile, coat, language (EN/PT), water goal, glass size, longest goal, level/XP (same formula as Levels.kt), backup.

## Backups move both ways
The data has the same shape as the Android backup's `data.json`. "Save a backup" makes the same zip the Android app restores;
"Load a backup" reads Android backups (deflated zips too). Android-only data in a loaded backup is kept untouched.

## Run and test
- `python3 -I tools/build_web_data.py` (repo root) rebuilds `web/data/` from the Android assets and strings.
- `node web/logic.test.mjs` checks the rules and the zip round trip.
- Local try: `cd web && python3 -m http.server 8913 --bind 127.0.0.1`, open http://127.0.0.1:8913 (port 8765 is taken on the Linux PC).
- After changing any file, bump `VERSION` in `sw.js`, or installed copies keep the old files.

## On iPhone
It must be served over HTTPS (not decided yet where). Then: Safari > Share > Add to Home Screen. Safari can clear data of sites
not added to the Home Screen after about 7 days unused, so add it, and save a backup now and then.
