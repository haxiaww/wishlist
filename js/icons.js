/* Whimsigoth die-cut sticker icons: glossy plum velvet, amethyst glass, antique gold,
   each with a thick bone-white sticker border. Gradients live in index.html <defs>. */
window.CutPaper = (() => {
  const INK = '#0e0614';
  const BONE = '#f3ead8';
  const GOLD = 'url(#g-gold)';
  const PLUM = 'url(#g-plum)';
  const AMETHYST = 'url(#g-amethyst)';
  const GLASS = 'url(#g-glass)';
  const POTION = 'url(#g-potion)';
  const BLACK = 'url(#g-black)';
  const IVORY = 'url(#g-bone)';
  const GOLD_DARK = '#7a5520';

  const star = (cx, cy, r, ri = r * 0.42) => {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? ri : r;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1);
    }
    return d + 'Z';
  };
  // four-point twinkle
  const twinkle = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

  const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const L = (d, stroke, w = 2, extra = '') =>
    `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const C = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
  const shine = (d, w = 2.2, o = 0.55) => L(d, '#fff', w, `opacity="${o}"`);

  const BAT = 'M12 5C11.3 3.6 10.6 3.4 10.4 5.2C8 4 5 2.6 0 4.6C2.8 5.6 3 8.6 3 8.6C5 7.8 6.8 8.8 7.2 10.8C9 9.2 10.8 9.8 12 12C13.2 9.8 15 9.2 16.8 10.8C17.2 8.8 19 7.8 21 8.6C21 8.6 21.2 5.6 24 4.6C19 2.6 16 4 13.6 5.2C13.4 3.4 12.7 3.6 12 5Z';

  /* ---- the four main, fully illustrated stickers ---- */
  const GOWN = 'M41 33L45 33Q50 39 55 33L59 33L61 45Q57 51 56 55Q68 69 77 84Q72 90 66.5 85Q61 91 55.5 86Q50 92 44.5 86Q39 91 33.5 85Q28 90 23 84Q32 69 44 55Q43 51 39 45Z';
  const SLEEVES = 'M41 33Q31 32 31 43Q36 47 40.5 42Z M59 33Q69 32 69 43Q64 47 59.5 42Z';
  const HOOK = 'M50 24c0-6-1-10 3.5-11 4-1 6.5 4.5 2 6.5';
  const BAR = 'M22 36Q50 20 78 36';

  const CRESCENT = 'M58 36A23 23 0 1 0 58 78A22 22 0 0 1 58 36Z';
  const EAR_HOOK = 'M50 24c0-7 2-12 7-12 5 0 6 7 1 9';
  const GEM = 'M60 50Q65 56 63 60Q60 63 57 60Q55 56 60 50Z';

  const STOPPER = 'M50 8Q61 18 56 27L44 27Q39 18 50 8Z';
  const BOTTLE = 'M41 35L59 35L59 41Q78 47 78 65Q78 88 50 89Q22 88 22 65Q22 47 41 41Z';

  const BOWL = 'M18 32L82 32Q80 54 50 58Q20 54 18 32Z';
  const STEM = 'M47.5 57L47.5 80Q50 82 52.5 80L52.5 57Z';
  const FOOT = 'M33 87Q50 76 67 87Q50 90 33 87Z';
  const STRAW = 'M62 33L70 12';

  const ICONS = {
    dress: {
      name: 'clothes',
      shape: L(HOOK, INK, 2.6) + L(BAR, INK, 3) + P(SLEEVES, INK) + P(GOWN, INK),
      art:
        L(HOOK, GOLD, 2.6) + L(BAR, GOLD, 3) +
        P(SLEEVES, PLUM) +
        P(GOWN, PLUM) +
        P('M44 55Q34 68 23 84Q28 90 33.5 85Q36 70 46 57Z', '#12051a', 'opacity=".35"') +
        L('M41.5 33.5Q45 38 50 39Q55 38 58.5 33.5', BONE, 1.6, 'stroke-dasharray="1.2 1.4"') +
        L('M47 40l6 4m0-4l-6 4m0 3l6 4m0-4l-6 4', GOLD, 1.1) +
        L('M43.5 55Q50 59 56.5 55', GOLD, 2.2) +
        L('M50 57q-5-4-6 0t6 0q5-4 6 0t-6 0', GOLD, 1.2) +
        L('M24.5 81.5Q29 87 33.5 82.5Q39 88 44.5 83.5Q50 89 55.5 83.5Q61 88 66.5 82.5Q71 87 75.5 81.5', BONE, 2, 'stroke-dasharray="2 1.3"') +
        P(star(40, 70, 2.4), GOLD) + P(star(58, 66, 1.9), GOLD) + P(star(64, 77, 2.6), GOLD) + P(star(47, 79, 1.7), GOLD) +
        shine('M53 61Q61 70 65 79', 2.4, 0.25) + shine('M45 37q-1 4 0 7', 1.4, 0.35),
    },
    earring: {
      name: 'accessories',
      shape: L(EAR_HOOK, INK, 2.2) + C(50, 27, 4.5, INK) + L('M52 31L57 36', INK, 2) + P(CRESCENT, INK) +
        P(GEM, INK) + L('M58 78V84', INK, 1.4) + P(star(58.5, 88.5, 5.5), INK),
      art:
        L(EAR_HOOK, GOLD, 2.2) +
        C(50, 27, 4.5, AMETHYST) + C(48.6, 25.4, 1.4, '#fff', 'opacity=".8"') +
        L('M52 31L57 36', GOLD, 2) +
        P(CRESCENT, GOLD) +
        L('M58 36A22 22 0 0 0 58 78', GOLD_DARK, 1, 'opacity=".45"') +
        L('M31 50q3 2.5 6 0', GOLD_DARK, 1.3) + L('M32 51.5l-1 2M34 52.3v2.2M36 51.5l1 2', GOLD_DARK, 0.8) +
        L('M29 55q-2.5 2.5 0 4.5', GOLD_DARK, 1.1) +
        L('M30 64q2.5 1.6 5 0', '#9c3a5a', 1.4) +
        C(35, 58.5, 2.6, '#e79bb0', 'opacity=".5"') +
        shine('M33 41q-6 8-5 18', 1.8, 0.5) +
        L('M60 38V49', GOLD, 1) + P('M57.5 48h5l-1 2.2h-3z', GOLD) +
        P(GEM, AMETHYST) + shine('M59 53q-1.5 2 -1 4', 1, 0.8) +
        L('M58 78V84', GOLD, 1.2) + C(58, 81.5, 1.9, AMETHYST) +
        P(star(58.5, 88.5, 5.5), GOLD),
    },
    perfume: {
      name: 'perfume',
      shape: P(STOPPER, INK) + P('M38 27h24v8h-24z', INK) + P(BOTTLE, INK) +
        L('M60 18c7-3 10-8 7-12-2-3-6-1-5 2', INK, 2) + L('M40 20c-7-2-11-7-8-11 2-2 5 0 4 2', INK, 2),
      art:
        L('M60 18c7-3 10-8 7-12-2-3-6-1-5 2', '#d9b8ff', 2) + L('M40 20c-7-2-11-7-8-11 2-2 5 0 4 2', '#d9b8ff', 2) +
        P(BOTTLE, GLASS) +
        P('M23.4 62Q50 57 76.6 62Q77 86.5 50 87.5Q23 86.5 23.4 62Z', POTION, 'opacity=".9"') +
        P('M23.4 62Q50 57 76.6 62Q50 65 23.4 62Z', '#f6c9ff', 'opacity=".7"') +
        L('M50 41V88M36 43Q29 62 34 85M64 43Q71 62 66 85', '#fff', 0.8, 'opacity=".22"') +
        P('M38 27h24v4h-24z', GOLD) + P('M40 31h20v4h-20z', GOLD, 'opacity=".85"') +
        L('M40 31h20', GOLD_DARK, 0.8) +
        P(STOPPER, AMETHYST) + L('M50 8V27M45 22l5-14 5 14', '#fff', 0.7, 'opacity=".35"') +
        `<ellipse cx="50" cy="69" rx="13" ry="9.5" fill="${IVORY}" stroke="${GOLD_DARK}" stroke-width="1.2"/>` +
        P('M52 63.5A6 6 0 1 0 52 74.5A5.6 5.6 0 0 1 52 63.5Z', '#2a1240') + P(star(55.5, 66.5, 1.8), '#2a1240') +
        shine('M30 50q-4 8-1 18', 2.6, 0.6) + C(34, 46, 1.6, '#fff', 'opacity=".75"') +
        P(twinkle(73, 18, 4), GOLD) + P(twinkle(27, 30, 2.6), BONE),
    },
    cocktail: {
      name: 'cocktails',
      shape: P(BOWL, INK) + P(STEM, INK) + P(FOOT, INK) + P(BAT, INK, 'transform="translate(13 19)"') +
        L(STRAW, INK, 3) + L('M70 12c3-4 9-3 9 1s-5 5-6 2', INK, 2.4),
      art:
        L('M44 27c-4-6 2-10-2-16', '#d9b8ff', 1.6, 'opacity=".7"') + L('M53 26c3-5-2-9 2-14', '#d9b8ff', 1.3, 'opacity=".55"') +
        P(BOWL, '#e9dcf5', 'opacity=".35"') +
        P('M20.5 36L79.5 36Q76.5 53 50 56Q23.5 53 20.5 36Z', POTION) +
        `<ellipse cx="50" cy="36" rx="29.5" ry="2.4" fill="#f6c9ff"/>` +
        C(40, 45, 1.4, '#fff', 'opacity=".75"') + C(56, 48, 1.1, '#fff', 'opacity=".7"') + C(48, 41, 0.9, '#fff', 'opacity=".8"') +
        L('M18 32L82 32', GOLD, 2.2) +
        shine('M25 38q3 10 12 14', 1.8, 0.6) +
        P(STEM, IVORY) + P(FOOT, IVORY) + shine('M38 85q8-4 14-4', 1, 0.7) +
        L(STRAW, INK, 3) + L(STRAW, BONE, 3, 'stroke-dasharray="2.2 2.2"') +
        L('M70 12c3-4 9-3 9 1s-5 5-6 2', INK, 2.4) +
        P(BAT, BLACK, 'transform="translate(13 19)"') +
        C(23.6, 23, 0.5, '#e8c77a') + C(26.4, 23, 0.5, '#e8c77a'),
    },

    /* ---- extra icons for new wishlists: silhouettes in gold / plum / glossy black ---- */
    cat: {
      name: 'cat', fill: BLACK, cutColor: '#e8c77a',
      ink: P('M34 89Q27 64 41 52Q36 46 37 38L36 26L45 34Q50 32 55 34L64 26L63 38Q64 46 59 52Q73 64 66 89Z', INK) +
        L('M65 87Q86 86 82 68Q80 60 87 57', INK, 4.5),
      cut: P('M41 41q3-3 6 0q-3 3-6 0Z M53 41q3-3 6 0q-3 3-6 0Z', BONE) + P(star(50, 70, 5), BONE) +
        shine('M40 60q-3 10-2 22', 1.6, 0.25),
    },
    key: {
      name: 'key', fill: GOLD, cutColor: GOLD_DARK,
      ink: `<g transform="rotate(-24 50 50)">` +
        P('M16 50a14 14 0 1 0 28 0a14 14 0 1 0-28 0Z M24 50a6 6 0 1 0 12 0a6 6 0 1 0-12 0Z', INK, 'fill-rule="evenodd"') +
        P('M43 47.5h44v5h-44z', INK) + P('M72 52h5v10h-5z M80 52h5v7h-5z', INK) +
        L('M30 36c-4-6 2-12 6-8', INK, 2) + L('M30 64c-4 6 2 12 6 8', INK, 2) + `</g>`,
      cut: `<g transform="rotate(-24 50 50)">` + C(30, 50, 1.6, BONE) + L('M48 50h34', BONE, 0.8) + `</g>`,
    },
    moon: {
      name: 'moon', fill: GOLD, cutColor: GOLD_DARK,
      ink: P('M62 14A37 37 0 1 0 62 86A37.5 37.5 0 0 1 62 14Z', INK) + P(star(78, 34, 6), INK) + P(star(81, 64, 4), INK),
      cut: L('M28 44q4 3 8 0', BONE, 1.6) + L('M24 52q-2 3 0 6', BONE, 1.4) + L('M26 64q4 3 9 1', '#9c3a5a', 1.6) +
        C(32, 57, 3, '#e79bb0', 'opacity=".45"'),
    },
    mushroom: {
      name: 'mushroom', fill: PLUM, cutColor: BONE,
      ink: P('M16 52Q18 20 50 18Q82 20 84 52Q50 58 16 52Z', INK) + P('M41 54Q39 76 35 87L65 87Q61 76 59 54Z', INK) +
        L('M28 88c-2-4-1-8 2-9', INK, 1.8) + L('M72 88c2-4 1-8-2-9', INK, 1.8),
      cut: C(34, 36, 4, BONE) + C(54, 29, 3, BONE) + C(67, 41, 4.5, BONE) + C(46, 45, 2.5, BONE) + shine('M26 40q6-14 20-16', 2, 0.35),
    },
    candle: {
      name: 'candle', fill: AMETHYST, cutColor: BONE,
      ink: P('M28 86Q50 80 72 86L72 90L28 90Z', INK) + L('M72 86c10 0 12-10 6-12', INK, 3) +
        P('M40 40Q44 43 47 40Q50 46 53 40Q56 43 60 40L60 82L40 82Z', INK) + L('M50 34V40', INK, 1.4),
      cut: P('M50 14Q60 26 55 33Q50 37 45 33Q40 26 50 14Z', '#e8c77a') + P('M50 24Q54 29 52 32Q50 33 48 32Q46 29 50 24Z', BONE) +
        shine('M44 46v14', 1.6, 0.5),
    },
    bow: {
      name: 'bow', fill: PLUM, cutColor: BONE,
      ink: P('M50 46Q24 22 16 38Q10 56 50 50Z', INK) + P('M50 46Q76 22 84 38Q90 56 50 50Z', INK) + C(50, 48, 6.5, INK) +
        P('M46 52Q40 70 28 86L37 84L41 90Q50 72 50 54Z', INK) + P('M54 52Q60 70 72 86L63 84L59 90Q50 72 50 54Z', INK),
      cut: L('M28 40c3-4 8-2 7 2-1 3-5 2-4 0', BONE, 1.4) + L('M72 40c-3-4-8-2-7 2 1 3 5 2 4 0', BONE, 1.4) + C(48, 46, 1.8, '#fff', 'opacity=".5"'),
    },
    spider: {
      name: 'spider', fill: BLACK, cutColor: '#e8c77a',
      ink: L('M50 4V40', INK, 1.3) + C(50, 48, 9, INK) + C(50, 64, 13, INK) +
        L('M42 52Q30 42 22 48M40 58Q26 54 18 62M40 66Q26 68 20 78M43 72Q34 80 30 90', INK, 2.4) +
        L('M58 52Q70 42 78 48M60 58Q74 54 82 62M60 66Q74 68 80 78M57 72Q66 80 70 90', INK, 2.4),
      cut: P('M46 60L54 60L50 64Z M50 64L46 68L54 68Z', BONE) + C(47, 46, 1.3, BONE) + C(53, 46, 1.3, BONE) +
        shine('M44 58q-2 5 0 10', 1.4, 0.3),
    },
    star: {
      name: 'star', fill: GOLD, cutColor: GOLD_DARK,
      ink: P(star(50, 52, 38, 17), INK),
      cut: L(star(50, 52, 14, 6), BONE, 1.4) + C(50, 52, 2, BONE),
    },
  };

  const SPARKS = [
    [[86, 12, 5], [12, 86, 3.5]],
    [[14, 14, 4.5], [88, 84, 3.5]],
    [[88, 22, 4], [10, 60, 3]],
  ];

  /* photo cut-outs from the reference sheets (assets/stickers/*.webp) */
  const STICKERS = 'real14,bfly-lace,bfly-plum,bfly-blue,dahlia,star-spiral,moon-lace,moon-engraved,moon-stitched,real11,real15,real05,real10,real02,real09,real07,real13,real08,real04,real01,real03,real06,real12,ico17,icn01,icn02,icn03,icn04,icn05,icn06,icn07,icn09,icn11,icn12,ico01,ico02,ico03,ico04,ico05,ico06,ico07,ico08,ico09,ico10,ico11,ico12,ico13,ico14,ico15,ico16'.split(',');
  const isSticker = (k) => typeof k === 'string' && k.startsWith('st:') && STICKERS.includes(k.slice(3));
  const valid = (k) => isSticker(k) || !!ICONS[k];
  const label = (k) => (isSticker(k) ? 'sticker ' + k.slice(3) : (ICONS[k] || ICONS.star).name);
  const photo = (name) => `<img class="photo" src="assets/stickers/${name}.webp" alt="" draggable="false" loading="lazy">`;

  function svg(key, seed = 0) {
    if (isSticker(key)) return photo(key.slice(3));
    const ic = ICONS[key] || ICONS.star;
    let edge, body;
    if (ic.art) {
      edge = ic.shape;
      body = ic.art;
    } else {
      edge = ic.ink;
      // recolour the silhouette (fill + any outline strokes) with the icon's gradient
      body = ic.ink.split(INK).join(ic.fill) + ic.cut.split(BONE).join(ic.cutColor === BONE ? BONE : ic.cutColor);
    }
    const sp = SPARKS[seed % SPARKS.length];
    return `<svg class="sticker" viewBox="0 0 100 100" aria-hidden="true">` +
      `<g class="edge">${edge}</g>` +
      `<g class="body">${body}</g>` +
      `<g class="sparks">${P(twinkle(...sp[0]), GOLD)}${P(twinkle(...sp[1]), BONE)}</g></svg>`;
  }

  // wax seal for the "new wishlist" icon
  function seal() {
    return photo('icn09');
  }
  function drawnSeal() {
    let d = '';
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const r = 38 + Math.sin(a * 9) * 2.2 + Math.sin(a * 4 + 1) * 1.4;
      d += (i ? 'L' : 'M') + (50 + Math.cos(a) * r).toFixed(1) + ' ' + (50 + Math.sin(a) * r).toFixed(1);
    }
    return `<svg class="seal" viewBox="0 0 100 100" aria-hidden="true">` +
      `<path d="${d}Z" fill="url(#g-wax)"/>` +
      `<circle cx="50" cy="50" r="27" fill="#5c2147" stroke="#2c0c22" stroke-width="3"/>` +
      `<path d="M52 36A15 15 0 1 0 52 64A14.5 14.5 0 0 1 52 36Z" fill="${GOLD}"/>` +
      `<path d="${star(60, 44, 5)}" fill="${GOLD}"/><path d="${star(62, 58, 3)}" fill="${GOLD}"/>` +
      `<path d="M24 36q7-12 21-15" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
  }

  /* corner vine: grows along both edges of a frame from the corner (drawn for top-left, mirrored
     for the others), with leaves, curling tendrils, thorns, a berry at one end and a star at the other */
  const leaf = (x, y, deg, len = 7) =>
    `<path transform="translate(${x} ${y}) rotate(${deg})" d="M0 0Q${len * .45} ${-len * .38} ${len} 0Q${len * .45} ${len * .38} 0 0Z"/>`;
  const CORNER =
    `<svg viewBox="0 0 120 120" aria-hidden="true">` +
    `<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">` +
    // main stem: up the left edge, a turn through the corner, out along the top edge, tapering
    `<path stroke-width="2.4" d="M12 112C8 98 15 88 11 74C8 62 14 52 12 40C11 28 13 18 20 14C26 10 34 11 42 12"/>` +
    `<path stroke-width="1.8" d="M42 12C54 13 62 7 74 9C84 11 92 13 104 10"/>` +
    `<path stroke-width="1.2" d="M104 10C108 9 111 8 113 6"/>` +
    // tendrils curling inward
    `<path stroke-width="1.3" d="M12 56C18 54 23 49 22 44C21 40 17 40 17 43C17 45 19 46 20 45"/>` +
    `<path stroke-width="1.3" d="M58 10C60 16 66 20 70 18C73 16 72 13 70 13C68 13 68 15 69 16"/>` +
    // a spiral held in the crook of the corner
    `<path stroke-width="1.5" d="M20 14C24 20 30 24 34 22C38 20 37 15 33 15C30 15 29 18 31 19"/>` +
    // tiny thorns
    `<path stroke-width="1.1" d="M10 88L6 85M13 66L17 63M86 12L89 16M28 12L26 8"/>` +
    `</g>` +
    `<g fill="currentColor">` +
    leaf(11, 96, 200, 8) + leaf(12, 80, -20, 7) + leaf(11, 47, 195, 7) + leaf(13, 30, -35, 6) +
    leaf(48, 12, -95, 7) + leaf(78, 10, 95, 7) + leaf(95, 12, -80, 6) +
    `<circle cx="12" cy="113" r="2.6"/><circle cx="7.5" cy="109" r="1.5"/>` +   // berries at the stem's foot
    `<path d="${star(114, 6, 5)}"/>` +                                            // a star at the tip
    `</g>` +
    // glass beads sewn along the vine (only shown on velvet pop-ups)
    `<g class="beads">` +
    [[9, 63, 'a'], [16, 34, 'c'], [24, 21, 'a'], [36, 9, 'c'], [64, 13, 'a'], [88, 8, 'c'], [5, 101, 'c']]
      .map(([x, y, k]) => `<ellipse class="bead ${k}" cx="${x}" cy="${y}" rx="2.6" ry="3.4" transform="rotate(${(x * 7) % 50 - 25} ${x} ${y})"/>` +
        `<circle class="glint" cx="${x - .9}" cy="${y - 1.2}" r=".8"/>`).join('') +
    `</g></svg>`;

  /* more corner vines (LOOK.vine): the same inked hand, different plants */
  const f = (n) => n.toFixed(1);
  const STEM_L = 'M12 112C8 98 15 88 11 74C8 62 14 52 12 40C11 28 13 18 20 14C26 10 34 11 42 12';
  const STEM_T = 'M42 12C54 13 62 7 74 9C84 11 92 13 104 10';
  const stem = (w = 1) => `<path stroke-width="${2.4 * w}" d="${STEM_L}"/><path stroke-width="${1.8 * w}" d="${STEM_T}"/>` +
    `<path stroke-width="${1.2 * w}" d="M104 10C108 9 111 8 113 6"/>`;
  const curl = (d, w = 1.3) => `<path stroke-width="${w}" d="${d}"/>`;
  const wrap = (lines, fills, box = 120) => `<svg viewBox="0 0 ${box} ${box}" aria-hidden="true">` +
    `<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${lines}</g><g fill="currentColor">${fills}</g></svg>`;
  // a rose seen from above: a tight spiral inside a ring of petals
  const rose = (x, y, r) => {
    let d = '';
    for (let i = 0; i <= 40; i++) {
      const t = i / 40, a = t * Math.PI * 5, rr = r * (1 - t * 0.85);
      d += (i ? 'L' : 'M') + f(x + Math.cos(a) * rr) + ' ' + f(y + Math.sin(a) * rr);
    }
    let p = '';
    for (let i = 0; i < 5; i++) {
      const a0 = (i / 5) * Math.PI * 2, a1 = a0 + Math.PI * 2 / 5;
      p += `M${f(x + Math.cos(a0) * r)} ${f(y + Math.sin(a0) * r)}Q${f(x + Math.cos((a0 + a1) / 2) * r * 1.45)} ${f(y + Math.sin((a0 + a1) / 2) * r * 1.45)} ${f(x + Math.cos(a1) * r)} ${f(y + Math.sin(a1) * r)}`;
    }
    return `<path stroke-width="1.1" d="${d}"/><path stroke-width="1.2" d="${p}"/>`;
  };
  const bud = (x, y, deg) => `<path transform="translate(${x} ${y}) rotate(${deg})" d="M0 0C-3 -2 -3 -7 0 -9C3 -7 3 -2 0 0Z"/>`;
  const thorn = (x, y, deg, s = 4) => `<path transform="translate(${x} ${y}) rotate(${deg})" d="M-1.2 0L0 ${-s}L1.2 0Z"/>`;
  const ivy = (x, y, deg, s = 6) => `<path transform="translate(${x} ${y}) rotate(${deg}) scale(${s})" d="M0 0Q-.3 -.25 -.95 -.4Q-.6 -.62 -.58 -.78Q-.42 -.95 -.62 -1.2Q-.3 -1.1 -.14 -1Q-.1 -1.3 0 -1.5Q.1 -1.3 .14 -1Q.3 -1.1 .62 -1.2Q.42 -.95 .58 -.78Q.6 -.62 .95 -.4Q.3 -.25 0 0Z"/>`;
  const crescent = (x, y, r) => `<path d="M${f(x + r * .3)} ${f(y - r * .95)}A${r} ${r} 0 1 0 ${f(x + r * .3)} ${f(y + r * .95)}A${f(r * 1.15)} ${f(r * 1.15)} 0 0 1 ${f(x + r * .3)} ${f(y - r * .95)}Z"/>`;
  const bell = (x, y, deg, s = 1) => `<path transform="translate(${x} ${y}) rotate(${deg}) scale(${s})" d="M-2.6 0C-3 3 -3.4 5.5 -5 7.5L-3 6.8L-1.6 8L0 6.9L1.6 8L3 6.8L5 7.5C3.4 5.5 3 3 2.6 0Q0 -1.4 -2.6 0Z"/>`;
  const berries = (x, y) => [[0, 0, 2.3], [-3.4, 2.6, 2], [3.2, 2.8, 2.1], [0, 5.2, 2.2], [-1.6, 8.6, 1.7], [2, 8.4, 1.5]]
    .map(([dx, dy, r]) => `<circle cx="${f(x + dx)}" cy="${f(y + dy)}" r="${r}"/>`).join('');
  const flower5 = (x, y, r) => Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * 360;
    return `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0C${-r * .45} ${-r * .5} ${-r * .3} ${-r} 0 ${-r}C${r * .3} ${-r} ${r * .45} ${-r * .5} 0 0Z"/>`;
  }).join('') + `<circle cx="${x}" cy="${y}" r="${r * .22}" fill="var(--void, #0e0614)"/>`;
  const moth = (x, y, deg, s = 1) => `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${s})">` +
    `<path d="M0 -1C-4 -7 -12 -8 -13 -3C-13 1 -6 2 0 1Z"/><path d="M0 -1C4 -7 12 -8 13 -3C13 1 6 2 0 1Z"/>` +
    `<path d="M0 1C-3 3 -8 7 -7 9C-5 10 -2 6 0 2Z"/><path d="M0 1C3 3 8 7 7 9C5 10 2 6 0 2Z"/>` +
    `<ellipse cx="0" cy="1.5" rx="1.2" ry="4.5"/>` +
    `<path d="M-.5 -2.6Q-3 -7 -5 -7.6M.5 -2.6Q3 -7 5 -7.6" fill="none" stroke="currentColor" stroke-width=".7"/>` +
    `<circle cx="-7.4" cy="-3.6" r="1.3" fill="var(--void, #0e0614)"/><circle cx="7.4" cy="-3.6" r="1.3" fill="var(--void, #0e0614)"/></g>`;

  /* thorns that follow the real stem: sample the two stem curves, then pin hooked prickles along them */
  const STEM_PTS = (() => {
    const pts = [];
    for (const d of [STEM_L, STEM_T]) {
      const n = d.match(/-?\d+(\.\d+)?/g).map(Number);
      let p = [n[0], n[1]];
      for (let i = 2; i + 5 < n.length; i += 6) {
        const [a, b, c, e] = [p, [n[i], n[i + 1]], [n[i + 2], n[i + 3]], [n[i + 4], n[i + 5]]];
        for (let k = 0; k < 24; k++) {
          const t = k / 24, u = 1 - t;
          pts.push([0, 1].map((j) => u * u * u * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * c[j] + t * t * t * e[j]));
        }
        p = e;
      }
    }
    pts.push([104, 10]);
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts, len, total: len[len.length - 1] };
  })();
  // a point on the stem at fraction t (0 = foot of the left edge, 1 = end of the top edge), with its direction and its inner/outer normal
  const onStem = (t) => {
    const { pts, len, total } = STEM_PTS, s = t * total;
    let i = 1;
    while (i < pts.length - 1 && len[i] < s) i++;
    const k = (s - len[i - 1]) / (len[i] - len[i - 1] || 1), [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const dl = Math.hypot(x1 - x0, y1 - y0) || 1, tx = (x1 - x0) / dl, ty = (y1 - y0) / dl;
    return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, tx, ty, nx: -ty, ny: tx };
  };
  // a curved prickle, base on the stem, leaning and hooking toward the stem's tip; side 1 = inside the frame, -1 = outside
  const prickle = (t, side, s = 5, off = 0) => {
    const p = onStem(t), nx = p.nx * side, ny = p.ny * side, x = p.x + nx * off, y = p.y + ny * off;
    const deg = Math.atan2(nx, -ny) * 180 / Math.PI, fwd = Math.cos(deg * Math.PI / 180) * p.tx + Math.sin(deg * Math.PI / 180) * p.ty > 0 ? 1 : -1;
    const b = s * .42;
    return `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(deg + fwd * 28)}) scale(${fwd} 1)" d="M${f(-b)} .6Q${f(-b * .1)} ${f(-s * .5)} ${f(s * .28)} ${f(-s)}Q${f(b * .25)} ${f(-s * .38)} ${f(b)} .6Z"/>`;
  };
  // thorns along the whole stem, alternating sides, a little uneven so they look grown rather than stamped
  const prickles = (n, s = 5, from = .04, to = .96) => Array.from({ length: n }, (_, i) =>
    prickle(from + (to - from) * (i + ((i * 37) % 7) / 18) / n, i % 2 ? 1 : -1, s * (.75 + ((i * 53) % 5) / 10))).join('');
  // a stem twisted with a thinner thorny cane, crossing it back and forth
  const braid = (amp = 2.6, waves = 7) => {
    let d = '';
    for (let i = 0; i <= 160; i++) {
      const t = i / 160, p = onStem(t), o = Math.sin(t * Math.PI * 2 * waves) * amp * (1 - t * .5);
      d += (i ? 'L' : 'M') + f(p.x + p.nx * o) + ' ' + f(p.y + p.ny * o);
    }
    return d;
  };

  const CORNERS = {
    // ---- thorny vines ----
    thorny: wrap(stem() +
      curl('M12 56C18 54 23 49 22 44C21 40 17 40 17 43C17 45 19 46 20 45') + curl('M58 10C60 16 66 20 70 18C73 16 72 13 70 13C68 13 68 15 69 16') +
      curl('M20 14C24 20 30 24 34 22C38 20 37 15 33 15C30 15 29 18 31 19', 1.5),
      prickles(20, 7.6) + leaf(11, 96, 200, 8) + leaf(11, 47, 195, 7) + leaf(48, 12, -95, 7) + leaf(95, 12, -80, 6) +
      `<circle cx="12" cy="113" r="2.6"/><circle cx="7.5" cy="109" r="1.5"/><path d="${star(114, 6, 5)}"/>`),
    briar: wrap(stem() +
      curl('M12 56C18 54 23 49 22 44') + curl('M74 9C76 15 80 18 84 17'),
      prickles(17, 7.8) + leaf(11, 96, 200, 8) + leaf(48, 12, -95, 7) + leaf(95, 12, -80, 6) +
      `<g fill="none" stroke="currentColor" stroke-linecap="round">${rose(24, 22, 7)}</g>` +
      bud(113, 6, 60) + bud(86, 18, 170) + bud(19, 66, 250) + `<circle cx="12" cy="113" r="2.4"/>`),
    crown: wrap(
      `<path stroke-width="2.1" d="${STEM_L}"/><path stroke-width="1.6" d="${STEM_T}"/><path stroke-width="1.1" d="M104 10C108 9 111 8 113 6"/>` +
      `<path stroke-width="1.1" d="${braid()}"/>` + curl('M20 14C24 20 30 24 34 22C38 20 37 15 33 15C30 15 29 18 31 19', 1.4),
      prickles(22, 6.2, .03, .97) + `<path d="${star(114, 6, 5.4)}"/><path d="${star(33, 30, 2.4)}"/><circle cx="12" cy="113" r="2.4"/>`),
    thornmoon: wrap(stem() +
      `<path stroke-width=".8" d="M44 12V31"/>` + curl('M12 56C18 54 23 49 22 44C21 40 17 40 17 43'),
      prickles(17, 7.2) + leaf(11, 96, 200, 8) + leaf(13, 30, -35, 6) + leaf(78, 10, 95, 7) +
      crescent(44, 38, 6.5) + `<path d="${star(27, 30, 2.6)}"/><path d="${star(60, 26, 2)}"/><path d="${star(114, 6, 5)}"/><circle cx="12" cy="113" r="2.6"/>`),
    thornstar: wrap(stem(.95) +
      curl('M58 10C60 16 66 20 70 18C73 16 72 13 70 13') + curl('M20 14C24 20 30 24 34 22C38 20 37 15 33 15C30 15 29 18 31 19', 1.4),
      prickles(17, 7) + leaf(11, 96, 200, 8) + leaf(48, 12, -95, 7) +
      // a few prickles flower into tiny stars at their tips
      [[.2, 1], [.42, 1], [.66, 1], [.84, 1]].map(([t, side], i) => {
        const p = onStem(t), r = [2.6, 3.2, 2.4, 2.9][i], o = 9.5;
        return `<path d="${star(+f(p.x + p.nx * side * o), +f(p.y + p.ny * side * o), r)}"/>`;
      }).join('') + `<path d="${star(114, 6, 5)}"/><circle cx="12" cy="113" r="2.6"/>`),
    // ---- earlier vines ----
    classic: CORNER,
    rose: wrap(stem() +
      curl('M12 56C18 54 23 49 22 44') + curl('M74 9C76 15 80 18 84 17'),
      leaf(11, 96, 200, 8) + leaf(13, 30, -35, 6) + leaf(48, 12, -95, 7) + leaf(95, 12, -80, 6) +
      thorn(10, 88, -110) + thorn(13, 66, 70) + thorn(11, 78, -100, 3.5) + thorn(30, 11, -10) + thorn(64, 9, 170, 3.5) + thorn(88, 12, 160) +
      `<g fill="none" stroke="currentColor" stroke-linecap="round">${rose(24, 22, 7.5)}${rose(60, 18, 4.6)}${rose(19, 64, 4.6)}</g>` +
      bud(113, 6, 60) + bud(12, 114, 200) + bud(86, 18, 170)),
    moon: wrap(stem() +
      `<path stroke-width=".8" d="M36 11.5V34M70 9V43.5M92 12.6V27M12 64H24"/>` + curl('M20 14C24 20 30 24 34 22C38 20 37 15 33 15C30 15 29 18 31 19', 1.5),
      leaf(11, 96, 200, 8) + leaf(12, 80, -20, 7) + leaf(13, 30, -35, 6) + leaf(48, 12, -95, 7) + leaf(78, 10, 95, 7) +
      crescent(70, 51, 7.5) + `<path d="${star(36, 38, 4.5)}"/><path d="${star(92, 31, 3.6)}"/><path d="${star(27.5, 64, 3.2)}"/>` +
      `<path d="${star(114, 6, 5)}"/><circle cx="12" cy="113" r="2.6"/>`),
    bramble: wrap(
      `<path stroke-width="1.9" d="M10 114C12 96 8 84 13 70C17 58 9 46 13 34C16 22 22 14 34 11C48 8 60 12 72 8C86 4 98 10 112 6"/>` +
      `<path stroke-width="1.3" d="M15 110C9 94 16 80 10 66C6 54 17 44 12 30C9 20 16 12 26 13C40 14 50 8 64 12C78 15 92 8 106 13"/>` +
      curl('M13 70C19 72 24 68 23 63', 1.1) + curl('M64 12C66 18 71 20 74 17', 1.1),
      [[10, 100, -100], [14, 90, 80], [9, 80, -95], [15, 72, 75], [11, 58, -90], [14, 48, 85], [10, 40, -95], [15, 30, 60], [18, 18, 20],
        [26, 13, -40], [40, 9, -15], [50, 12, 165], [58, 9, -10], [70, 12, 170], [80, 6, -5], [90, 10, 175], [100, 6, 0]]
        .map(([x, y, d], i) => thorn(x, y, d, 3 + (i % 3))).join('') + leaf(46, 10, -110, 6) + `<path d="${star(113, 6, 4)}"/>`),
    ivy: wrap(stem(.9) +
      curl('M12 56C18 54 23 49 22 44C21 40 17 40 17 43') + curl('M58 10C60 16 66 20 70 18C73 16 72 13 70 13'),
      ivy(11, 100, 250, 6.5) + ivy(12, 88, 80, 6) + ivy(11, 74, 260, 7) + ivy(13, 62, 95, 5.5) + ivy(12, 48, 255, 6.5) + ivy(12, 36, 75, 6) +
      ivy(16, 22, 240, 5.5) + ivy(30, 12, 0, 6.5) + ivy(42, 12, 180, 6) + ivy(54, 12, 5, 5.5) + ivy(68, 9, 185, 6.5) + ivy(82, 11, 0, 6) +
      ivy(96, 11, 190, 5) + ivy(108, 8, 20, 4.5)),
    nightshade: wrap(stem() +
      `<path stroke-width="1" d="M30 12Q32 18 31 23M56 12Q58 20 57 26M84 11Q85 16 84 20M12 48Q18 50 21 55M11 82Q17 84 19 89"/>` +
      curl('M20 14C24 20 30 24 34 22C38 20 37 15 33 15C30 15 29 18 31 19', 1.4),
      leaf(11, 96, 200, 8) + leaf(13, 30, -35, 6) + leaf(48, 12, -95, 7) + leaf(78, 10, 95, 7) + leaf(95, 12, -80, 6) +
      berries(31, 25) + berries(57, 28) + berries(21, 57) + flower5(84, 23, 4.2) + flower5(20, 92, 4) + flower5(113, 6, 4.4)),
    moth: wrap(stem() +
      curl('M12 56C18 54 23 49 22 44C21 40 17 40 17 43C17 45 19 46 20 45') +
      `<path stroke-width=".9" stroke-dasharray="1.5 2.6" d="M46 30C56 34 60 44 52 48C46 51 44 44 49 42C56 40 64 46 66 54"/>`,
      leaf(11, 96, 200, 8) + leaf(12, 80, -20, 7) + leaf(11, 47, 195, 7) + leaf(48, 12, -95, 7) + leaf(78, 10, 95, 7) + leaf(95, 12, -80, 6) +
      moth(34, 27, 28, 1.05) + `<path d="${star(68, 58, 2.6)}"/><path d="${star(114, 6, 5)}"/><circle cx="12" cy="113" r="2.6"/>`),
    bells: wrap(stem() +
      `<path stroke-width="1" d="M28 11.5C30 15 30 18 28 21M50 12C53 17 53 22 51 26M76 9.4C78 13 78 16 76 19M96 11.6C98 14 98 16 97 18M12 44C17 46 19 50 19 54M11 78C16 80 18 84 17 88"/>`,
      leaf(11, 96, 200, 8) + leaf(13, 30, -35, 6) + leaf(40, 12, -95, 7) + leaf(64, 10, 95, 7) + leaf(88, 12, -80, 6) +
      bell(28, 21, 10, 1) + bell(51, 26, 12, 1.25) + bell(76, 19, 8, .95) + bell(97, 18, 12, .75) + bell(19, 54, -10, 1.05) + bell(17, 88, -8, .95) +
      `<path d="${star(114, 6, 4.4)}"/><circle cx="12" cy="113" r="2.6"/>`),
    trailing: wrap(
      `<path stroke-width="2.4" d="M12 172C9 150 15 134 11 116C8 98 14 80 12 62C11 40 12 24 20 16C28 9 42 11 56 12"/>` +
      `<path stroke-width="1.8" d="M56 12C76 14 92 6 112 9C130 12 146 13 166 10"/>` +
      curl('M166 10C170 9 172 6 171 3C170 1 167 2 168 4', 1.1) + curl('M12 172C14 176 12 178 10 177C8 176 9 174 10.5 174.5', 1.1) +
      curl('M12 66C20 64 25 58 23 52C21 48 17 49 17 52C17 54 19 55 20 54') + curl('M12 130C18 130 22 125 21 121C20 118 17 119 17.5 121') +
      curl('M84 11C86 18 92 22 96 20C99 18 98 15 96 15C94 15 94 17 95 18') + curl('M136 12C137 17 141 19 144 17C146 15 144 13 143 14') +
      curl('M20 16C24 22 30 26 34 24C38 22 37 17 33 17C30 17 29 20 31 21', 1.5),
      leaf(11, 150, 200, 8) + leaf(12, 104, -20, 7) + leaf(11, 84, 195, 7) + leaf(13, 36, -35, 6) + leaf(11, 160, -25, 6) +
      leaf(62, 12, -95, 7) + leaf(104, 9, 95, 7) + leaf(122, 11, -80, 6) + leaf(152, 12, 100, 6) + leaf(40, 11, 90, 6) +
      `<path d="${star(50, 30, 3)}"/><path d="${star(28, 92, 2.4)}"/>`, 180),
  };

  return { svg, seal, star, CORNER, CORNERS, ICONS, valid, label, keys: STICKERS.filter((n) => n !== 'icn09').map((n) => 'st:' + n) };
})();
