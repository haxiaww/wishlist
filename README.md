# ☾ wishes

A whimsigoth wishlist desktop. Plain HTML/CSS/JS, so there's nothing to build or install.

## Use it
- **Open** `index.html` in a browser.
- **Click an icon** to open that wishlist. **Drag icons** to move them; the positions are saved.
- **✧ conjure a wish**: add an image (drop it in, paste it, or choose a file), a title, link, price, note, and how badly you want it (1–5 moons).
- **+ new wishlist** (or the wax seal): name it, then pick a sticker icon or upload your own PNG.
- On a card: **✧ came true** moves it to the "came true" tab, **✎** edits it, **✕** banishes it.
- **✎ edit** in a window's title bar renames the wishlist, changes its icon, or deletes it.

## Where your wishes are saved
Everything is saved **in the browser you use** (IndexedDB), not on the server.
So your laptop and your phone each keep their own copy, and clearing site data erases it.
There is no backup button any more (the top menu bar was removed), so clearing this browser's site data loses your wishes.

## Put it online (Netlify + GitHub)
This folder is a git repo connected to GitHub. Netlify deploys it automatically: push a commit and the live site updates in under a minute.
`netlify.toml` tells Netlify there is no build step; it serves the repo root as-is.
`references/` and `previews/` are git-ignored, so they stay on this computer and never go online.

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
