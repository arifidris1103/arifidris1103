// Draws the profile cards as SVG. Pixel art is laid out on a grid of 4-unit pixels.
// Fonts: DotGothic16 (SIL Open Font License), subset and embedded so GitHub shows them.

const S = 4; // SVG units per pixel

const C = {
  ink: '#0f1124', card: '#141729', line: '#2b3050', cream: '#f4efe6', dim: '#9a9cc0',
  amber: '#f2b33d', red: '#d8362f', indigo: '#24306e', chalk: '#efe6cf',
};

export const LANG_COLORS = {
  Go: '#00ADD8', JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5', HTML: '#e34c26',
  CSS: '#663399', Shell: '#89e051', Rust: '#dea584', Java: '#b07219', 'C++': '#f34b7d', C: '#555555',
  'Jupyter Notebook': '#DA5B0B', Makefile: '#427819', Dockerfile: '#384d54', Ruby: '#701516',
};

// ------------------------------------------------------------------ helpers
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function cut(s, n) {
  s = String(s).replace(/\s+/g, ' ').trim();
  return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s;
}

export function wrap(text, max) {
  const out = []; let line = '';
  for (const w of String(text).split(/\s+/)) {
    if ((line + ' ' + w).trim().length > max) { out.push(line); line = w; } else line = (line + ' ' + w).trim();
  }
  if (line) out.push(line);
  return out;
}

const r = (x, y, w, h, fill, extra = '') =>
  `<rect x="${x * S}" y="${y * S}" width="${w * S}" height="${h * S}" fill="${fill}"${extra}/>`;

// rows of characters -> rects, merging horizontal runs of the same colour
function sprite(rows, pal, ox, oy, scale = S) {
  let out = '';
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let w = 1;
      while (x + w < row.length && row[x + w] === ch) w++;
      if (pal[ch]) out += `<rect x="${ox * S + x * scale}" y="${oy * S + y * scale}" width="${w * scale}" height="${scale}" fill="${pal[ch]}"/>`;
      x += w;
    }
  });
  return out;
}

function fontCSS(fonts) {
  return `@font-face{font-family:DG;src:url(data:font/woff2;base64,${fonts.latin}) format('woff2');unicode-range:U+0000-024F,U+2000-206F,U+20A0-20CF}`
    + `@font-face{font-family:DG;src:url(data:font/woff2;base64,${fonts.jp}) format('woff2');unicode-range:U+2E80-9FFF,U+FF00-FFEF}`
    + `.dg{font-family:DG,'DotGothic16',ui-monospace,monospace}`;
}

function svg(w, h, body, css, fonts, title) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(title)}">`
    + `<title>${esc(title)}</title><style>${fontCSS(fonts)}${css}</style>${body}</svg>\n`;
}

// ------------------------------------------------------------------ sprites
const CHEF = [
  '....HHHHHHHH....',
  '...HHHHHHHHHH...',
  '..KKKKKKKKKKKK..',
  '..WWWWWWWWWWWW..',
  '..KKKKKKKKKKKK..',
  '..HHHHHSSHHHHH..',
  '..HSSSSSSSSSSH..',
  '.sSbbbSSSSbbbSs.',
  '.sSSeESSSSeESSs.',
  '.sSSEESSSSEESSs.',
  '..SCSSSSSSSSCS..',
  '..SSSMSSSSMSSS..',
  '...SSSMMMMSSS...',
  '....SSSSSSSS....',
  '......ssss......',
  '...BBBBBBBBBB...',
  '.BBBBBBBBBBBBBB.',
  'BBBBBBBBBBBBBBBB',
  'BBBBBLLLLLLBBBBB',
  'BBBBBBLLLLBBBBBB',
  'BBBBBBBLLBBBBBBB',
  'BBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBB',
];
const CHEF_PAL = {
  H: '#1a1412', K: '#121318', W: '#e9e2d0', S: '#e2a679', s: '#c98a5f', b: '#2a1d17',
  E: '#1d130e', e: '#ffffff', C: '#ec8a6e', M: '#7a2a22', B: '#1d1d26', L: '#f1ead8',
};

const CAT = [
  'O..O..........',
  'OOOO..........',
  'OkOkOOOOOOOO..',
  'OOpOOOSOOSOOO.',
  'OOOOOOOOOOOOOO',
  '.WOOOSOOSOOOOO',
  '..TTTTTTTTOOO.',
];
const CAT_PAL = { O: '#e5953f', S: '#b9692a', k: '#3a2210', p: '#f08aa0', T: '#c97a33', W: '#f6efe2' };

const BOWL = [
  '.WWWWWWWWWW.',
  'WGNNNYyNNPNW',
  'WGNNNYYNNNNW',
  '.RWRWRWRWRW.',
  '..WWWWWWWW..',
  '...wwwwww...',
];
const BOWL_PAL = { W: '#f2ede3', G: '#1f3a2c', N: '#f0cf7e', Y: '#fff3d6', y: '#f5a623', P: '#f39bb0', R: '#c0392b', w: '#b9b1a2' };

const LANTERN = [
  '...KK...',
  '.KKKKKK.',
  'rRRRRRRr',
  'RRRRRRRR',
  'rRRRRRRr',
  'RRRRRRRR',
  'rRRRRRRr',
  'RRRRRRRR',
  'rRRRRRRr',
  '.KKKKKK.',
  '...KK...',
];
const LANTERN_PAL = { K: '#1a1416', R: '#d8362f', r: '#a5241f' };

const MOON = ['..MMM..', '.MMMMM.', 'MMMMMmM', 'MMMMMMM', 'MmMMMMM', '.MMMMM.', '..MMM..'];

// ------------------------------------------------------------------ the stall
export function renderStall(data, fonts) {
  const W = 240, H = 120;
  let b = '';
  const defs = `<defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090c22"/><stop offset="1" stop-color="#1d2252"/></linearGradient>
    <linearGradient id="inside" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9a454"/><stop offset="1" stop-color="#9a5226"/></linearGradient>
    <radialGradient id="warm" cx="0.5" cy="0.6" r="0.55"><stop offset="0" stop-color="#ffb466" stop-opacity=".30"/><stop offset="1" stop-color="#ffb466" stop-opacity="0"/></radialGradient>
    <radialGradient id="lamp"><stop offset="0" stop-color="#ff7a3c" stop-opacity=".75"/><stop offset="1" stop-color="#ff7a3c" stop-opacity="0"/></radialGradient>
    <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
    <pattern id="brick" width="${16 * S}" height="${8 * S}" patternUnits="userSpaceOnUse">
      <rect width="${16 * S}" height="${8 * S}" fill="#13152c"/>
      <rect y="0" width="${16 * S}" height="${S}" fill="#191c38"/><rect y="${4 * S}" width="${16 * S}" height="${S}" fill="#191c38"/>
      <rect x="0" y="0" width="${S}" height="${4 * S}" fill="#191c38"/><rect x="${8 * S}" y="${4 * S}" width="${S}" height="${4 * S}" fill="#191c38"/>
    </pattern>
    <clipPath id="board"><rect x="${63 * S}" y="${64 * S}" width="${68 * S}" height="${18 * S}"/></clipPath>
    <filter id="neonGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>`;

  // sky, moon, stars, far buildings
  b += r(0, 0, W, 24, 'url(#sky)');
  b += sprite(MOON, { M: '#f6e7b0', m: '#dccb8e' }, 204, 3);
  const stars = [[12, 3], [30, 7], [47, 2], [66, 9], [85, 4], [103, 8], [121, 2], [140, 6], [158, 3], [177, 9], [192, 12], [228, 8], [20, 14], [58, 15], [112, 15], [170, 16], [222, 15], [8, 9]];
  stars.forEach(([x, y], i) => { b += r(x, y, 1, 1, '#fff6d5', ` class="tw" style="animation-delay:${(i * 0.37) % 3}s"`); });
  const far = [[2, 14, 10, 10], [14, 17, 8, 7], [150, 16, 9, 8], [161, 13, 7, 11], [232, 15, 8, 9]];
  far.forEach(([x, y, w, h], i) => {
    b += r(x, y, w, h, '#151a3d');
    for (let wy = y + 2; wy < y + h - 1; wy += 3) for (let wx = x + 1; wx < x + w - 1; wx += 3)
      if ((wx * 7 + wy * 3 + i) % 4 === 0) b += r(wx, wy, 1, 1, '#ffd27a', ` class="win" style="animation-delay:${((wx + wy) % 7)}s"`);
  });

  // train on the viaduct
  let train = '';
  for (let car = 0; car < 3; car++) {
    const x0 = -170 + car * 52;
    train += r(x0, 13, 50, 9, '#c8ccd8') + r(x0, 20, 50, 2, '#8a8fa3') + r(x0, 18, 50, 1, '#e06a2c');
    for (let wx = x0 + 3; wx < x0 + 47; wx += 6) train += r(wx, 15, 4, 2, '#ffd98a');
    train += r(x0 + 22, 14, 3, 6, '#9aa0b4');
  }
  train += r(-16, 14, 2, 8, '#c8ccd8') + r(-14, 15, 1, 7, '#c8ccd8') + r(-13, 17, 1, 5, '#c8ccd8') + r(-16, 15, 2, 2, '#ffd98a') + r(-16, 18, 3, 1, '#e06a2c');
  b += `<g class="train">${train}</g>`;
  b += r(0, 22, W, 1, '#6b6f8a') + r(0, 23, W, 1, '#2a2d40');

  // viaduct deck, pillars, the wall under the tracks
  b += r(0, 24, W, 12, '#3a3e56') + r(0, 24, W, 1, '#565b7a') + r(0, 35, W, 1, '#24273a');
  for (let x = 26; x < W; x += 32) b += r(x, 25, 1, 10, '#31344a');
  b += `<rect x="${10 * S}" y="${36 * S}" width="${220 * S}" height="${68 * S}" fill="url(#brick)"/>`;
  b += r(0, 36, 10, 68, '#34374d') + r(0, 36, 1, 68, '#45496a') + r(230, 36, 10, 68, '#34374d') + r(239, 36, 1, 68, '#2a2d40');
  b += r(10, 36, 220, 2, '#0c0e1e');

  // shop sign on the deck
  b += r(93, 26, 54, 9, '#5a3a20') + r(94, 27, 52, 7, '#f2e6c9');
  b += `<text class="dg" x="${120 * S}" y="${33 * S}" text-anchor="middle" font-size="25" fill="#8e2a1f">麺屋 ARIF</text>`;
  b += r(100, 35, 1, 2, '#5a3a20') + r(139, 35, 1, 2, '#5a3a20');

  // the stall: roof, posts, warm inside
  b += r(58, 50, 124, 34, 'url(#inside)');
  for (let x = 62; x < 182; x += 10) b += r(x, 50, 1, 34, '#c98a45');
  b += r(52, 42, 136, 2, '#2c2f45') + r(54, 44, 132, 6, '#6b3f24') + r(54, 44, 132, 1, '#8a5530') + r(54, 49, 132, 1, '#4a2a17');
  b += r(56, 50, 2, 54, '#5a341c') + r(182, 50, 2, 54, '#5a341c');

  // menu board: today's specials are the latest commits
  b += r(62, 57, 70, 26, '#5a341c') + r(63, 58, 68, 24, '#1c2a21');
  b += `<text class="dg" x="${65 * S}" y="${62.5 * S}" font-size="15" fill="${C.chalk}">本日のおすすめ</text>`;
  b += `<text class="dg" x="${129 * S}" y="${62.5 * S}" font-size="12" text-anchor="end" fill="#8fb39a">git log</text>`;
  b += r(65, 63, 64, 1, '#3c5244');
  const commits = (data.commits || []).slice(0, 10);
  const LH = 13;
  let lines = '';
  const lineFor = (c, i, off) => {
    const y = 64 * S + 11 + (i + off) * LH;
    const date = c.date ? `${Number(c.date.slice(5, 7))}/${Number(c.date.slice(8, 10))}` : '';
    return `<text class="dg" x="${65 * S}" y="${y}" font-size="11"><tspan fill="${C.amber}">${esc(cut(c.repo, 11))}</tspan><tspan fill="${C.chalk}"> ${esc(cut(c.message, 31))}</tspan></text>`
      + `<text class="dg" x="${129 * S}" y="${y}" font-size="11" text-anchor="end" fill="#8fb39a">${date}</text>`;
  };
  commits.forEach((c, i) => { lines += lineFor(c, i, 0); });
  commits.forEach((c, i) => { lines += lineFor(c, i, commits.length); });
  const dur = Math.max(commits.length * 2.4, 6);
  b += `<g clip-path="url(#board)"><g class="scroll" style="animation-duration:${dur}s">${lines}</g></g>`;

  // stock pot with steam, the chef
  b += r(161, 72, 16, 12, '#7d828e') + r(160, 71, 18, 2, '#5d616c') + r(163, 74, 2, 9, '#9aa0ad') + r(158, 75, 3, 1, '#5d616c') + r(177, 75, 3, 1, '#5d616c');
  for (let k = 0; k < 3; k++) {
    b += `<path class="steam" style="animation-delay:${k * 1.05}s" d="M${(164 + k * 5) * S} ${70 * S} q -6 -8 0 -14 q 6 -7 0 -14" stroke="#fff4e0" stroke-width="5" stroke-linecap="round" fill="none" opacity="0"/>`;
  }
  b += `<g class="bob">${sprite(CHEF, CHEF_PAL, 138, 60)}</g>`;

  // noren curtain: ら ー め ん
  const chars = ['ら', 'ー', 'め', 'ん'];
  chars.forEach((ch, i) => {
    const x = 59 + i * 31;
    b += `<g class="noren" style="animation-delay:${i * 0.4}s">${r(x, 50, 29, 6, C.indigo)}${r(x, 50, 29, 1, '#1a2356')}`
      + `<text class="dg" x="${(x + 14.5) * S}" y="${55.2 * S}" text-anchor="middle" font-size="18" fill="${C.cream}">${ch}</text></g>`;
  });

  // counter, bowls, stools
  b += r(54, 84, 132, 2, '#b4743f') + r(54, 84, 132, 1, '#cf8f55') + r(56, 86, 128, 12, '#6e3f22');
  for (let x = 60; x < 184; x += 9) b += r(x, 86, 1, 12, '#5b331b');
  for (const [bx, d] of [[133, 0], [166, 1.6]]) {
    b += sprite(BOWL, BOWL_PAL, bx, 79);
    b += `<path class="steam" style="animation-delay:${d}s" d="M${(bx + 4) * S} ${78 * S} q -5 -6 0 -11 q 5 -6 0 -11" stroke="#fff4e0" stroke-width="4" stroke-linecap="round" fill="none" opacity="0"/>`;
    b += `<path class="steam" style="animation-delay:${d + 1.4}s" d="M${(bx + 8) * S} ${78 * S} q 5 -6 0 -11 q -5 -6 0 -11" stroke="#fff4e0" stroke-width="4" stroke-linecap="round" fill="none" opacity="0"/>`;
  }
  b += r(118, 83, 9, 1, '#d9b27a'); // chopsticks
  for (const sx of [74, 106, 138, 166]) b += r(sx, 98, 10, 2, '#b8322c') + r(sx, 98, 10, 1, '#d4473d') + r(sx + 4, 100, 2, 4, '#4a4a55');

  // lanterns
  for (const [lx, d] of [[47, 0], [185, 1.3]]) {
    b += `<circle class="glow" style="animation-delay:${d}s" cx="${(lx + 4) * S}" cy="${(57 + 5) * S}" r="${16 * S}" fill="url(#lamp)"/>`;
    b += `<g class="swing" style="animation-delay:${d}s">${r(lx + 3.5, 50, 1, 2, '#1a1416')}${sprite(LANTERN, LANTERN_PAL, lx, 52)}`
      + `<text class="dg" x="${(lx + 4) * S}" y="${60.4 * S}" text-anchor="middle" font-size="15" fill="#fff1d6">麺</text></g>`;
  }

  // ticket machine: a button for each language
  const tx = 15, ty = 58;
  b += r(tx, ty, 32, 46, '#e7e1d3') + r(tx + 31, ty, 1, 46, '#c8c0ae') + r(tx, ty, 32, 6, C.red);
  b += `<text class="dg" x="${(tx + 16) * S}" y="${(ty + 4.7) * S}" text-anchor="middle" font-size="16" fill="#fff4e0">食券</text>`;
  b += r(tx + 2, ty + 7, 28, 4, '#26332b');
  b += `<text class="dg" x="${(tx + 16) * S}" y="${(ty + 10.1) * S}" text-anchor="middle" font-size="11" fill="#9fe0a8">LANGUAGES</text>`;
  const langs = (data.languages || []).slice(0, 6);
  langs.forEach((l, i) => {
    const bx = tx + 2 + (i % 2) * 14, by = ty + 13 + Math.floor(i / 2) * 9;
    const col = LANG_COLORS[l.name] || '#9a9cc0';
    b += r(bx, by, 13, 8, '#8d8577') + r(bx + 0.5, by + 0.5, 12, 7, '#f7f3ea') + r(bx + 0.5, by + 0.5, 12, 2, col);
    b += `<text class="dg" x="${(bx + 6.5) * S}" y="${(by + 5.4) * S}" text-anchor="middle" font-size="9.5" fill="#2b2118">${esc(cut(l.name, 11))}</text>`;
    b += `<text class="dg" x="${(bx + 6.5) * S}" y="${(by + 7.4) * S}" text-anchor="middle" font-size="8" fill="#7a6d5c">${l.pct}%</text>`;
    b += r(bx + 0.5, by + 0.5, 12, 7, '#fff7c2', ` class="btn" opacity="0" style="animation-delay:${i * 1.2}s;animation-duration:${Math.max(langs.length, 3) * 1.2}s"`);
  });
  b += r(tx + 4, ty + 41, 8, 2, '#3a3a44') + r(tx + 20, ty + 41, 8, 3, '#3a3a44');

  // neon sign, beer crates, the cat
  b += r(214, 48, 12, 38, '#1b1030') + r(214, 48, 12, 1, '#2e1f4d');
  b += `<g class="neon" filter="url(#neonGlow)">`
    + ['営', '業', '中'].map((ch, i) => `<text class="dg" x="${220 * S}" y="${(56 + i * 9) * S}" text-anchor="middle" font-size="26" fill="#ff5fa2">${ch}</text>`).join('')
    + `<text class="dg" x="${220 * S}" y="${84 * S}" text-anchor="middle" font-size="11" fill="#5ff3ff">OPEN</text></g>`;
  for (const cy of [96, 88]) {
    b += r(192, cy, 18, 8, '#e8b33a') + r(192, cy, 18, 1, '#f4c95a') + r(194, cy + 2, 4, 3, '#a87a1c') + r(200, cy + 2, 4, 3, '#a87a1c') + r(206, cy + 2, 3, 3, '#a87a1c');
  }
  b += sprite(CAT, CAT_PAL, 194, 81);
  b += `<g class="tail">${r(208, 84, 1, 1, '#c97a33')}${r(209, 83, 1, 2, '#c97a33')}</g>`;
  b += `<text class="dg zz" x="${193 * S}" y="${80 * S}" font-size="14" fill="#c9cbe0">z</text>`;
  b += `<text class="dg zz" style="animation-delay:1.5s" x="${193 * S}" y="${80 * S}" font-size="11" fill="#c9cbe0">z</text>`;

  // street with reflections
  b += r(0, 104, W, 16, '#171926') + r(0, 104, W, 1, '#2b2d40');
  for (let x = 6; x < W; x += 20) b += r(x, 112, 8, 1, '#22253a');
  b += `<ellipse cx="${120 * S}" cy="${110 * S}" rx="${62 * S}" ry="${4 * S}" fill="#ffb466" opacity=".10"/>`;
  b += `<ellipse cx="${51 * S}" cy="${108 * S}" rx="${8 * S}" ry="${2 * S}" fill="#ff7a3c" opacity=".18"/>`;
  b += `<ellipse cx="${189 * S}" cy="${108 * S}" rx="${8 * S}" ry="${2 * S}" fill="#ff7a3c" opacity=".18"/>`;
  b += `<ellipse cx="${220 * S}" cy="${110 * S}" rx="${8 * S}" ry="${2 * S}" fill="#ff5fa2" opacity=".14"/>`;

  // light and vignette
  b += `<rect width="${W * S}" height="${H * S}" fill="url(#warm)" style="mix-blend-mode:screen"/>`;
  b += `<rect width="${W * S}" height="${H * S}" fill="url(#vig)"/>`;

  const css = `
  svg{shape-rendering:crispEdges}
  text,path,circle,ellipse{shape-rendering:auto}
  .tw{animation:tw 3s steps(2) infinite}@keyframes tw{0%,100%{opacity:1}50%{opacity:.2}}
  .win{animation:win 7s steps(1) infinite}@keyframes win{0%,70%{opacity:1}71%,100%{opacity:.15}}
  .train{animation:train 18s linear infinite}@keyframes train{0%{transform:translateX(0)}38%{transform:translateX(1700px)}100%{transform:translateX(1700px)}}
  .scroll{animation-name:scroll;animation-timing-function:linear;animation-iteration-count:infinite}
  @keyframes scroll{from{transform:translateY(0)}to{transform:translateY(-${commits.length * LH}px)}}
  .steam{animation:steam 3.2s ease-out infinite}@keyframes steam{0%{transform:translateY(0);opacity:0}25%{opacity:.55}100%{transform:translateY(-30px);opacity:0}}
  .bob{animation:bob 2.6s steps(1) infinite}@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(4px)}}
  .noren{transform-box:fill-box;transform-origin:50% 0;animation:noren 5s ease-in-out infinite}@keyframes noren{0%,100%{transform:skewX(0)}50%{transform:skewX(-3deg)}}
  .swing{transform-box:fill-box;transform-origin:50% 0;animation:swing 4.4s ease-in-out infinite}@keyframes swing{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
  .glow{animation:glow 2.8s ease-in-out infinite}@keyframes glow{0%,100%{opacity:.55}50%{opacity:.85}}
  .btn{animation-name:btn;animation-timing-function:steps(1);animation-iteration-count:infinite}@keyframes btn{0%{opacity:.75}12%,100%{opacity:0}}
  .neon{animation:neon 6s steps(1) infinite}@keyframes neon{0%,30%,33%,70%,72%,100%{opacity:1}31%,71%{opacity:.3}}
  .tail{transform-box:fill-box;transform-origin:0% 100%;animation:tail 2.2s ease-in-out infinite}@keyframes tail{0%,100%{transform:rotate(0)}50%{transform:rotate(-25deg)}}
  .zz{animation:zz 3s ease-out infinite;opacity:0}@keyframes zz{0%{transform:translate(0,0);opacity:0}30%{opacity:1}100%{transform:translate(-12px,-26px);opacity:0}}
  @media (prefers-reduced-motion:reduce){*{animation:none!important}.steam{opacity:.4}}`;
  return svg(W * S, H * S, defs + b, css, fonts, 'Menya Arif: a pixel ramen stall under an Osaka train line. The menu board scrolls my latest commits and the ticket machine has a button for each language I write.');
}

// ------------------------------------------------------------------ shared card bits
const cardBg = (w, h) => `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="16" fill="${C.card}" stroke="${C.line}" stroke-width="2"/>`;
const header = (x, y, en, jp) => `<text class="dg" x="${x}" y="${y}" font-size="22"><tspan fill="${C.red}">&gt;</tspan><tspan fill="${C.amber}"> ${esc(en)}</tspan><tspan fill="${C.dim}" font-size="16">  ${esc(jp)}</tspan></text>`;
const CARD_CSS = `svg{shape-rendering:auto}.px{shape-rendering:crispEdges}`;

function pixelStar(x, y, s, fill) {
  const rows = ['...X...', '..XXX..', 'XXXXXXX', '.XXXXX.', '..XXX..', '.XX.XX.', '.X...X.'];
  let o = '';
  rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === 'X') o += `<rect x="${x + i * s}" y="${y + j * s}" width="${s}" height="${s}" fill="${fill}"/>`; }));
  return `<g class="px">${o}</g>`;
}

// ------------------------------------------------------------------ about
export function renderAbout(cfg, data, fonts) {
  const W = 960, H = 270;
  let b = cardBg(W, H);
  b += header(40, 54, 'ABOUT', 'いらっしゃい');
  b += `<text class="dg" x="40" y="118" font-size="48" fill="${C.cream}">${esc(cfg.name)}<tspan font-size="26" fill="${C.amber}" dx="14">${esc(cfg.nameJa)}</tspan></text>`;
  cfg.about.forEach((line, i) => {
    b += `<text class="dg" x="40" y="${158 + i * 26}" font-size="17" fill="#c9cbe0">${esc(line)}</text>`;
  });
  const u = data.user || {};
  b += `<text class="dg" x="40" y="${158 + cfg.about.length * 26 + 14}" font-size="14" fill="${C.dim}">${u.followers ?? 0} followers · ${u.public_repos ?? 0} repositories · ${u.stars ?? 0} stars</text>`;
  // the chef's portrait in a gold frame
  const fx = 770, fy = 50, sc = 10;
  b += `<rect x="${fx - 10}" y="${fy - 10}" width="${16 * sc + 20}" height="${16 * sc + 20}" fill="${C.amber}" class="px"/>`;
  b += `<rect x="${fx - 4}" y="${fy - 4}" width="${16 * sc + 8}" height="${16 * sc + 8}" fill="#6e2a22" class="px"/>`;
  let face = '';
  CHEF.slice(0, 16).forEach((row, y) => {
    [...row].forEach((ch, x) => { if (CHEF_PAL[ch]) face += `<rect x="${fx + x * sc}" y="${fy + y * sc}" width="${sc}" height="${sc}" fill="${CHEF_PAL[ch]}"/>`; });
  });
  b += `<g class="px">${face}</g>`;
  return svg(W, H, b, CARD_CSS, fonts, `About ${cfg.name}`);
}

// ------------------------------------------------------------------ stats as meal tickets
export function renderStats(data, fonts) {
  const W = 960, H = 190;
  const year = new Date(data.generated_at || Date.now()).getUTCFullYear();
  const items = [
    [data.contributions?.commits_year ?? 0, `commits in ${year}`],
    [data.contributions?.total_year ?? 0, 'contributions'],
    [data.user?.public_repos ?? 0, 'public repos'],
    [data.user?.stars ?? 0, 'stars earned'],
  ];
  let b = cardBg(W, H);
  const tw = 200, gap = (W - 80 - tw * 4) / 3;
  items.forEach(([n, label], i) => {
    const x = 40 + i * (tw + gap), y = 28;
    b += `<rect x="${x}" y="${y}" width="${tw}" height="134" fill="#f1e6cc" class="px"/>`;
    b += `<rect x="${x}" y="${y}" width="${tw}" height="30" fill="${C.red}" class="px"/>`;
    b += `<text class="dg" x="${x + 12}" y="${y + 22}" font-size="18" fill="#fff4e0">食券</text>`;
    b += `<text class="dg" x="${x + tw - 12}" y="${y + 21}" font-size="12" text-anchor="end" fill="#ffd9c9">No.${String(i + 1).padStart(3, '0')}</text>`;
    for (let k = 0; k < 13; k++) b += `<rect x="${x + 6 + k * 15}" y="${y + 128}" width="6" height="6" fill="${C.card}" class="px"/>`;
    b += `<text class="dg" x="${x + tw / 2}" y="${y + 90}" font-size="50" text-anchor="middle" fill="#2b2118">${esc(n)}</text>`;
    b += `<text class="dg" x="${x + tw / 2}" y="${y + 116}" font-size="14" text-anchor="middle" fill="#7a6d5c">${esc(label)}</text>`;
  });
  return svg(W, H, b, CARD_CSS, fonts, 'GitHub stats');
}

// ------------------------------------------------------------------ section header strip
export function renderHeader(en, jp, fonts) {
  const W = 960, H = 56;
  let b = header(8, 36, en, jp);
  b += `<line x1="${330}" y1="30" x2="${W - 8}" y2="30" stroke="${C.line}" stroke-width="2" stroke-dasharray="6 6"/>`;
  return svg(W, H, b, CARD_CSS, fonts, en);
}

// ------------------------------------------------------------------ project cards
const ICONS = {
  network: { rows: ['................', '................', '.II.............', '.IIll..HH.......', '...l.llHH.......', '...ll.ll.ll.....', '....llll...l....', '.IIllllHH...lOO.', '.IIllllHHllllOO.', '...lllll....ll..', '....llll...l....', '...ll.lHHll.....', '.IIl.llHH.......', '.IIll...........', '................', '................'], pal: { I: '#f4efe6', H: '#a98ee0', O: '#f2b33d', l: '#5b4f96' } },
  bowl: { rows: ['................', '....s....s......', '.....s....s.....', '....s....s......', '.....s....s.....', '................', '.WWWWWWWWWWWWWW.', 'WGGNNNYYyNNNPNNW', 'WGGNNNYYYNNNNNNW', 'WNNNNNNNNNNNNNNW', '.RWRWRWRWRWRWRW.', '.WWWWWWWWWWWWWW.', '..WWWWWWWWWWWW..', '...WWWWWWWWWW...', '....wwwwwwww....', '................'], pal: { ...BOWL_PAL, s: '#e9e4f2' } },
  flower: { rows: ['................', '.....PP..PP.....', '....PPPPPPPP....', '..PPPPppppPPPP..', '.PPPppYYYYppPPP.', '.PPpYYYYYYYYpPP.', 'PPPpYYeYYeYYpPPP', 'PPPpYYYYYYYYpPPP', '.PPpYYYmmYYYpPP.', '.PPPppYYYYppPPP.', '..PPPPppppPPPP..', '....PPPPPPPP....', '.......g........', '..LLL..g........', '...LLLgg........', '.......g........'], pal: { P: '#c9b6f0', p: '#a98ee0', Y: '#fde2a0', e: '#2a8f86', m: '#e05a7a', g: '#4f9a4a', L: '#6fbf62' } },
  terminal: { rows: ['................', '.KKKKKKKKKKKKKK.', '.KrryKKKKKKKKKK.', '.KKKKKKKKKKKKKK.', '.KDDDDDDDDDDDDK.', '.KDgDDDDDDDDDDK.', '.KDDgDDDccDDDDK.', '.KDgDDDccccDDDK.', '.KDDDDcWcWcDDDK.', '.KDDDDccccccDDK.', '.KDDDDDDDDDDDDK.', '.KDgggDDDDDDDDK.', '.KDDDDDDDDDDDDK.', '.KKKKKKKKKKKKKK.', '......KKKK......', '....KKKKKKKK....'], pal: { K: '#3a3f55', r: '#ff5f56', y: '#ffbd2e', D: '#10141f', g: '#7ee787', c: '#f2b33d', W: '#10141f' } },
  car: { rows: ['................', '................', '................', '.....RRRRRR.....', '....RBBRRBBR....', '...RRBBRRBBRR...', '..RRRRRRRRRRRR..', '.RRRRRRRRRRRRRR.', '.RyRRRRRRRRRRyR.', '.RRRRRRRRRRRRRR.', '.KKKKKKKKKKKKKK.', '..KKK......KKK..', '..KGK......KGK..', '..KKK......KKK..', '................', '................'], pal: { R: '#e8b33a', B: '#9ad4ff', y: '#fff3b0', K: '#2a2d3a', G: '#8a8fa3' } },
};

export function renderProject(p, info, fonts) {
  const W = 470, H = 210;
  let b = cardBg(W, H);
  const ic = ICONS[p.icon] || ICONS.bowl;
  b += `<rect x="24" y="28" width="112" height="112" rx="10" fill="${p.tile || '#2b3050'}"/>`;
  let px = '';
  ic.rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ic.pal[ch]) px += `<rect x="${32 + x * 6}" y="${36 + y * 6}" width="6" height="6" fill="${ic.pal[ch]}"/>`; }));
  b += `<g class="px">${px}</g>`;
  b += `<text class="dg" x="156" y="54" font-size="22" fill="${C.cream}">${esc(cut(p.title, 22))}</text>`;
  wrap(p.description, 36).slice(0, 4).forEach((line, i) => {
    b += `<text class="dg" x="156" y="${84 + i * 21}" font-size="14" fill="#b9bcd6">${esc(line)}</text>`;
  });
  const stars = info?.stars ?? 0;
  b += pixelStar(24, 166, 3, C.amber);
  b += `<text class="dg" x="52" y="186" font-size="18" fill="${C.amber}">${stars}</text>`;
  const lang = info?.language;
  if (lang) {
    b += `<circle cx="${W - 32 - lang.length * 8.2}" cy="180" r="6" fill="${LANG_COLORS[lang] || C.dim}"/>`;
    b += `<text class="dg" x="${W - 22}" y="186" font-size="16" text-anchor="end" fill="${C.dim}">${esc(lang)}</text>`;
  }
  return svg(W, H, b, CARD_CSS, fonts, `${p.title}: ${p.description}`);
}

// ------------------------------------------------------------------ activity
export function renderActivity(data, fonts) {
  const W = 960, H = 250;
  let b = cardBg(W, H);
  b += header(40, 54, 'ACTIVITY', 'アクティビティ');
  const days = (data.contributions?.days || []).slice(-7 * 30);
  // align to weeks starting on Sunday
  const first = days.length ? new Date(days[0].date + 'T00:00:00Z').getUTCDay() : 0;
  const cells = Array(first).fill(null).concat(days);
  const col = (n) => n == null ? 'none' : n === 0 ? '#1f2238' : n < 2 ? '#5a2e1c' : n < 4 ? '#a3471f' : n < 7 ? '#e0692c' : '#ffb347';
  let g = '';
  cells.forEach((d, i) => {
    if (!d) return;
    const x = 40 + Math.floor(i / 7) * 17, y = 84 + (i % 7) * 17;
    g += `<rect x="${x}" y="${y}" width="13" height="13" rx="2" fill="${col(d.count)}"><title>${d.date}: ${d.count}</title></rect>`;
  });
  b += g;
  const st = streaks(days);
  const sx = 640;
  const stat = (y, label, value) => `<text class="dg" x="${sx}" y="${y}" font-size="13" fill="${C.dim}">${esc(label)}</text>`
    + `<text class="dg" x="${sx}" y="${y + 30}" font-size="28" fill="${C.cream}">${esc(value)}</text>`;
  b += stat(92, 'CURRENT STREAK 連続', `${st.current} day${st.current === 1 ? '' : 's'}`);
  b += stat(150, 'BEST STREAK 最高記録', `${st.best} day${st.best === 1 ? '' : 's'}`);
  b += `<text class="dg" x="800" y="92" font-size="13" fill="${C.dim}">THIS YEAR 今年</text>`;
  b += `<text class="dg" x="800" y="122" font-size="28" fill="${C.cream}">${data.contributions?.total_year ?? 0}</text>`;
  // legend
  ['#1f2238', '#5a2e1c', '#a3471f', '#e0692c', '#ffb347'].forEach((c, i) => { b += `<rect x="${800 + i * 17}" y="172" width="13" height="13" rx="2" fill="${c}"/>`; });
  b += `<text class="dg" x="800" y="206" font-size="12" fill="${C.dim}">quiet → busy</text>`;
  return svg(W, H, b, CARD_CSS, fonts, 'Contribution activity');
}

export function streaks(days) {
  let best = 0, run = 0;
  for (const d of days) { run = d.count > 0 ? run + 1 : 0; best = Math.max(best, run); }
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) current++;
    else if (i === days.length - 1) continue; // today may still be empty
    else break;
  }
  return { current, best };
}
