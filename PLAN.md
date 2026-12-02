# ☾ Wishlist Grimoire — site plan

> **Update (built):** The profile column, Top 8, comments and music widget were dropped. The site is now just the
> wishlist: a desktop of cut-paper icons with a window for each list. See README.md for how to use and deploy it.

A SpaceHey-style profile page for my fashion wishlists (clothes, accessories, perfume, cocktails).
The look is whimsigoth: a dark velvet desktop, cut-paper icons, crooked hand-drawn lettering,
and a Tim Burton-style spooky sweetness.

---

## 1. What the references say

| Reference | What to take from it |
|---|---|
| `1b9a82…jpg` "Lady of the Moon" | Layered **purple collage** with damask/lace overlays, an antique **skeleton key**, chunky **white 5-point stars**, black lilies, and a thin italic serif title. This sets the header style. |
| `6e1134…jpg` whimsical fonts | The **type direction**: Nemo Nightmares, Evernight, Hazel Grace, Dearest Dorothy, Ligeria, Pretty on the Inside, Anaktoria, Latchboy, Firlefanz. Spiky, curly, slightly unhinged letters on a misty lilac background. |
| `997ab0…jpg` black cut-paper ornaments | **Exactly the icon style**: solid black silhouettes, swirly Art Nouveau curls, bows, little 5-petal flowers, wobbly hand-cut edges. Use these for icons, frames, dividers, and corners. |
| `b64c86…jpg` pink-purple desktop | The **layout idea**: a desktop with draggable icons and image "widgets" with soft rounded corners, a music player, a taskbar, and a misty forest wallpaper. |
| `c13f49…jpg` + `download (3).png` | **Background texture**: overdyed purple velvet rug with a medallion and a speckled, worn feel. This is the main page background. |
| `d45565…jpg` purple albums | A **grid of cards with handwritten captions** and small notes underneath, which matches a wishlist grid closely. Uses a script font (Princess Sofia-like) and pale lilac text on dark purple. |
| `download.png` | The black **ornate gothic frame** (filigree, ouroboros moon, ankh, ravens). Use it as a **detail-view / modal frame**. |
| `download (2).png` | **Accessories mood**: amethyst beads, a lover's-eye ring, moon-face mirror, coffin ring box, apothecary jars, cameo wax seal, black cat, all on a spiderweb of broken stained glass. |
| `download (1).png` | Blank (1.5 KB). Not used. |

### Palette (sampled from the refs)
```
--void       #0e0614   near-black plum (text on light, deepest shadows)
--velvet     #2a1240   rug base
--amethyst   #4b2470   panels
--orchid     #7a4fa3   borders / links
--lilac      #c9a7e8   headings on dark
--mist       #e9dcf5   body text on dark / paper
--bone       #f3ead8   cut-paper "white", stars
--antique    #b8975a   tarnished gold (moons, clasps, the key)
--cat-teal   #1f3b3a   tiny accent (the green cat), use sparingly
```

### Tone of voice
Soft, dreamy, a little haunted. The page talks like a fortune teller's diary. Examples:
- "Mood: brewing ☾", "Currently coveting…", "wishes whispered: 23"
- Buttons: **"conjure a wish"** (add), **"banish"** (delete), **"it came true ✧"** (mark owned)
- Empty state: *"nothing here yet… the cauldron is cold."*

---

## 2. Page structure (the SpaceHey layout, haunted)

```
┌──────────────────────────────────────────────────────────────┐
│  ☾ [title in Nemo Nightmares]  · nav: home · wishes · blog   │  ← lace/stars header bar
├───────────────────────┬──────────────────────────────────────┤
│ PROFILE (left col)    │ "____ is in your extended coven."    │
│  [pfp in cut frame]   │                                      │
│  Mood: brewing ☾      │ ── THE DESKTOP ──────────────────    │
│  Last seen: midnight  │  velvet wallpaper with icons:        │
│                       │   [cut-paper dress]   Clothes        │
│ ┌ Contact ┐→ "Summon" │   [crescent earring]  Accessories    │
│ │ links   │           │   [apothecary bottle] Perfume        │
│ └─────────┘           │   [bat-stir coupe]    Cocktails      │
│ ┌ Interests ┐         │   [+ wax seal]        new wishlist   │
│ │ colours, notes,     │  (drag anywhere; positions saved)    │
│ │ scents, eras        │                                      │
│ └───────────┘         │ ── Blurbs ─ "About my wishes" ──     │
│ 🎵 now playing widget │ ── Top 8 ── most-coveted grid ──     │
│                       │ ── Notes from the crypt (comments) ──│
└───────────────────────┴──────────────────────────────────────┘
```

- **Left column**: the SpaceHey profile pieces (pfp, mood, details table, contact box) styled as lace/velvet panels with black cut-paper corners.
- **Right column, the "desktop"**: the main feature. Each category is a **cut-paper icon** that works like a Mac/Windows desktop icon. Single click selects it (lilac halo), double click opens it, and icons can be dragged.
- **Opening a category** opens a **window** framed with the ornate gothic frame. It has a title bar in a Burton-style crooked font and a **grid of wish cards**: polaroid/scrapbook cards with a washi-tape corner, a handwritten title, price, link, and a "want-o-meter" of 1–5 moons.
- **Top 8**: the 8 wishes rated most wanted across all categories, in the classic MySpace grid.
- **Now playing**: a tiny fake music player like the one in the desktop ref. Optionally plays an mp3 you supply.

---

## 3. Cut-paper category icons

Hand-drawn style **SVG silhouettes** in black or bone, with a slight jitter so the edges look scissor-cut. A paper-shadow sits underneath (offset drop-shadow plus a faint torn white outline).

| Category | Icon idea |
|---|---|
| Clothes | Corset dress on a curly wire hanger, with a bow at the neck |
| Accessories | Crescent-moon face earring with dangling stars |
| Perfume | Apothecary bottle with a swirl stopper, curls of "scent" rising |
| Cocktails | Coupe glass with a bat-wing garnish and a spiral straw |
| **+ New** | Wax seal with a moon stamp, labelled "conjure a wish" |

**New categories**: the user picks a name and either (a) chooses from a small built-in set of extra cut-paper icons (cat, key, moon, spider, mushroom, candle, ribbon, heart-lock), or (b) **uploads their own PNG**. Uploaded images get the same cut-paper treatment automatically: a CSS `drop-shadow` stack (white outline plus soft dark shadow) and a tiny random rotation.

Technique for the "cut" look:
- SVG filter `feTurbulence` + `feDisplacementMap` (scale ≈ 2) so edges wobble a little
- `filter: drop-shadow(0 0 0 #f3ead8) drop-shadow(2px 3px 0 #0e0614)` for the paper outline and shadow
- `rotate(-3deg … 3deg)` random per icon, and a wiggle on hover

---

## 4. Adding wishes and wishlists (no backend)

- **"Conjure a wish"** opens a modal in the ornate frame. Fields: image (upload or paste a URL), title, link, price, notes, want-level (moons), and category.
- **"Conjure a wishlist"** adds a new desktop icon/category, as described in section 3.
- Card actions: edit · "it came true ✧" (adds a sparkle stamp and moves the card to a "granted" shelf) · banish.
- **Storage**: **IndexedDB** for uploaded images (localStorage is too small for photos, about 5 MB), and localStorage for small settings such as icon positions, mood, and theme. Uploaded images are resized to ~800px with a canvas before saving.
- **Export / Import JSON** button, so the wishlist can be backed up or moved to another browser.
- *Later, optional:* sync to a hosted store if you want to edit from your phone or share a live link.

---

## 5. Cursor and little magic

- **Default cursor**: a small crescent-moon wand (32×32 PNG with a bone fill and black outline). Hotspot at the tip.
- **Pointer cursor** (on links and icons): a thin skeletal hand pointing, Burton-style.
- **Trail**: tiny 5-point bone stars and dust that fall and fade (canvas, capped at ~25 particles, and turned off when `prefers-reduced-motion` is set).
- Hover effects: icons wobble like paper on a string; stars in the header twinkle on a slow, random timer.
- Click on empty desktop: a small spiral "poof".

---

## 6. Fonts

The dafont fonts from the reference are **free for personal use**. Download them, self-host them in `/fonts`, and check each licence before making the site public.

| Role | Primary (dafont) | Web fallback (Google Fonts) |
|---|---|---|
| Site title / window titles | **Nemo Nightmares** or **Dearest Dorothy** | *Grenze Gotisch* |
| Category labels / card titles | **Hazel Grace** or **Evernight** | *Mystery Quest* |
| Handwritten captions | **Pretty on the Inside** | *Princess Sofia* |
| Body text (readable!) | — | *IM Fell English* or *Cormorant Garamond* |
| Tiny UI / SpaceHey tables | — | *Courier Prime* (keeps the old-web feel) |

Rule: crazy fonts **only for headings and labels**. Body text stays readable.

---

## 7. Tim Burton-inspired touches (motifs, not copied characters)

Use the *feel* (spirals, stripes, stitches, crooked shapes), **not** his actual characters or art.
- Curly spiral hill as the decoration in the bottom corner of the desktop
- Black and white **stripes** on scrollbars and window title bars
- **Stitched seams** (dashed bone line) along panel edges, like a rag doll
- Crooked, too-tall window shapes and slightly tilted cards
- Bare twisty tree silhouettes fading into the misty lilac top of the page
- Bats as a scroll indicator / loading spinner

---

## 8. Tech and files

Plain **HTML + CSS + vanilla JS**. No build step, so it opens straight from the folder and can be hosted for free on GitHub Pages or Neocities. Neocities fits the old-web spirit.

```
wishlist/
├── index.html            profile + desktop
├── css/
│   ├── base.css          palette vars, fonts, textures
│   ├── spacehey.css      profile panels, tables, top 8
│   └── desktop.css       icons, windows, cards, modal
├── js/
│   ├── store.js          IndexedDB + localStorage, export/import
│   ├── desktop.js        icons, drag, open windows
│   ├── wishes.js         cards, add/edit/banish/granted
│   └── cursor.js         cursor + star trail
├── assets/
│   ├── icons/            cut-paper SVGs (clothes, accessories, perfume, cocktail, extras)
│   ├── frames/           ornate frame, corners, dividers (from the black cut-paper ref)
│   ├── textures/         velvet rug, lace, noise
│   └── cursors/          moon-wand.png, bone-hand.png
├── fonts/
└── references/
```

---

## 9. Build order

1. **Skeleton and mood**: palette, velvet background, fonts, the SpaceHey two-column layout with placeholder text.
2. **Desktop and icons**: the four cut-paper SVG icons, drag and save positions, open/close windows.
3. **Wishes**: card grid, add/edit/delete modal, IndexedDB images, granted shelf, Top 8.
4. **New wishlists**: add a category with a built-in or uploaded icon, auto cut-paper styling.
5. **Magic layer**: cursors, star trail, wobble/twinkle animations, reduced-motion support.
6. **Polish**: export/import, mobile layout (the desktop becomes an icon grid), and hosting.

---

## 10. Open questions for me

- Display name / profile picture / "mood" text to use?
- Any music for the now-playing widget (mp3 you own), or skip it?
- Keep it local-only, or should it eventually be a shareable public page?
- What's in `download.png`? It renders blank.
