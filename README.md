# Break (INFO 360 prototype)

A clickable phone prototype of the Break feature. On a phone it fills the screen like an app. On a computer it shows up inside a phone frame.

## Put it on GitHub Pages
1. Create a new repository on GitHub (public, e.g. `break-prototype`).
2. Upload everything in this folder (keep the `css`, `js`, `fonts`, `icons` folders and `index.html` at the top level). On github.com: Add file > Upload files, drag all of it in, Commit.
3. Go to Settings > Pages. Under "Build and deployment" choose Deploy from a branch, branch `main`, folder `/ (root)`, Save.
4. After about a minute your link is `https://YOUR-USERNAME.github.io/break-prototype/`.

## On an iPhone
Open the link in Safari. For the full-screen app look: Share > Add to Home Screen.

## How it works
- Start a Break, then swipe up from the very bottom of the screen (or tap the bar at the bottom) to go to the fake home screen.
- Swipe left and right for the second page. Locked apps are the ones you chose to pause. Tap one to get the "is Paused" screen.
- The timer keeps running as the pill at the top of the home screen. Tap it to go back to Break.
- On a computer: drag up from the bottom of the phone, or press the Up arrow key.

## Handy settings
- `?speed=30` at the end of the link makes the timer 30x faster (so you can show Break Complete in a demo).
- In `js/app.js`, set `FIXED_DATE = 'Fri, Nov 13th'` to freeze the date on Home.
- Default paused apps are TikTok, Instagram and SnapChat. Change them in `js/app.js` (`paused:` near the top).
