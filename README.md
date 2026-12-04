# ☾ wishes

A whimsigoth wishlist desktop. Plain HTML/CSS/JS, so there's nothing to build or install.

## Use it
- **Open** `index.html` in a browser.
- **Click an icon** to open that wishlist. **Drag icons** to move them; the positions are saved.
- **✧ conjure a wish**: add an image (drop it in, paste it, or choose a file), a title, link, price, note, and how badly you want it (1–5 moons).
- **+ new wishlist** (or the wax seal): name it, then pick a sticker icon.
- On a card: **✧ came true** moves it to the "came true" tab, **✎** edits it, **✕** banishes it.
- **✎ edit** in a window's title bar renames the wishlist, changes its icon, or deletes it.

## Where your wishes are saved
**Online (on Netlify):** one shared wishlist, stored in Netlify Blobs by the functions in `netlify/functions/`.
Everyone who opens the site sees it **read-only**. To edit, click the tiny key in the bottom-left corner and enter your passcode.
The passcode is the `WISH_PASSCODE` environment variable in Netlify (Site configuration → Environment variables). Change it there any time.
Photos are uploaded to `/api/img`; the wishlist itself stores only their links.

**Local preview (plain `python -m http.server`):** there is no server function, so it falls back to saving in that browser only, always editable.
The first time you unlock online, if this browser has wishes saved from before, it offers to put them online.

## Put it online (Netlify + GitHub)
This folder is a git repo connected to GitHub. Netlify deploys it automatically: push a commit and the live site updates in under a minute.
`netlify.toml` tells Netlify there is no build step; it serves the repo root as-is.
`references/` and `previews/` are git-ignored, so they stay on this computer and never go online.

## Put it online (Vercel + GitHub)
Same site, with the server functions in `api/` storing everything in **Vercel Blob** instead.
1. In the Vercel project: **Storage → Create → Blob**, choose **Private**, and connect it to the project with **Development** ticked too, alongside Production and Preview (the copy script runs as Development).
2. **Settings → Environment Variables:** add `WISH_PASSCODE`, then redeploy so it takes effect.
3. Copy the wishes and photos over from Netlify, once:
   ```
   npm install
   npx vercel link
   npx vercel env pull .env.local --environment=production
   node --env-file=.env.local scripts/copy-from-netlify.mjs           # dry run
   node --env-file=.env.local scripts/copy-from-netlify.mjs --write   # copies
   ```
   `.env.local` holds the store's secret token: it is git-ignored, never commit it.

If the Blob store was created **Public** instead, add `WISH_BLOB_ACCESS=public` to the environment variables (and to `.env.local`).

## Fonts
Titles and labels use **Mountains of Christmas** (Google Fonts), picked to look like hand-painted "Metal Fairy Wings" lettering.
Handwritten notes use **Pretty on the Inside** if you add it (dafont), otherwise Princess Sofia.

To add a dafont font: put the `.ttf` in a `fonts/` folder and add this to the top of `css/style.css`:

```css
@font-face { font-family: "Pretty on the Inside"; src: url("../fonts/PrettyOnTheInside.ttf"); }
```

Most of these fonts are free for **personal use**. A personal wishlist is fine.

## Files
- `js/icons.js`: the sticker icons (all drawn as SVG). Add new ones to `ICONS` here.
- `js/app.js`: desktop, windows, wishes, saving.
- `js/cursor.js`: the star trail.
- `assets/cursors/`: the wand cursors.
- `assets/bg/`: the velvet rug wallpaper and silver gothic frame (enhanced from your references).
- `assets/stickers/`: the cut-out sticker icons; `assets/frames/`: the screen-frame overlays; `assets/decor/`: the moon, corner-piece and butterfly cut-outs. The look (frame, moon, shadow, butterflies) is set by the `LOOK` defaults in `js/app.js`. `previews/` holds design screenshots (not needed on the live site).
