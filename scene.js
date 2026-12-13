/* 像素場景：paint() 把一格畫面畫進 RGBA 陣列，不碰 DOM。 */
const Scene = (() => {
const H = 140, G = 117;
const COL = { ios: [90, 215, 255], android: [88, 242, 155], web: [160, 123, 255], be: [255, 122, 192] };
const KEYS = ['ios', 'android', 'web', 'be'];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const SKY = [[10, 14, 46], [15, 22, 66], [22, 34, 88], [30, 52, 112], [42, 78, 134]];
const HERO = ['...HHHHHH...', '..HHHHHHHH..', '..HHHHHHHH..', '..HHSSSSHH..', '..HSESSESH..', '..SSSSSSSS..', '...SSSSSS...', '..TTTTTTTT..', '.TTTTTTTTTT.', '.tTTTTTTTTt.', '.tTTTTTTTTt.', '.SttTTTTttS.', '...PPPPPP...'];
const LEGS = [['...PPPPPP...', '...PP..PP...', '...PP..PP...', '...BB..BB...'], ['...PPPPPP...', '..PPP..PPP..', '..PP....PP..', '..BB....BB..']];
const PAL = { H: [44, 28, 40], S: [246, 200, 160], E: [30, 22, 40], T: [42, 150, 140], t: [28, 108, 106], P: [48, 56, 110], B: [240, 244, 255] };
const FONT = { A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'], D: ['110', '101', '101', '101', '110'], E: ['111', '100', '110', '100', '111'], K: ['101', '101', '110', '101', '101'], N: ['1001', '1101', '1011', '1001', '1001'], O: ['111', '101', '101', '101', '111'], R: ['110', '101', '110', '101', '101'], S: ['011', '100', '010', '001', '110'], W: ['10101', '10101', '10101', '10101', '01010'], i: ['1', '0', '1', '1', '1'], I: ['111', '010', '010', '010', '111'] };
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

/* Pure pixel renderer: draws one frame of the world into d (RGBA). */
function paint(d, W, o) {
  const { t, cam, world, st, lit, hx, face, walk, mx, my, sparks, meteors } = o;
  const put = (x, y, c, a) => {
    x |= 0; y |= 0;
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 4, k = a === undefined ? 1 : a;
    d[i] += (c[0] - d[i]) * k; d[i + 1] += (c[1] - d[i + 1]) * k; d[i + 2] += (c[2] - d[i + 2]) * k; d[i + 3] = 255;
  };
  const rect = (x, y, w, h, c, a) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c, a); };
  const all = KEYS.every((k) => lit[k]);
  const line = new Float32Array(4), inten = new Float32Array(4), len = new Float32Array(4);
  for (let x = 0; x < W; x++) {
    const wx = x + cam * 0.35, dx = x - mx, push = my < G ? Math.exp(-(dx * dx) / 700) : 0;
    for (let b = 0; b < 4; b++) {
      line[b] = 38 + b * 9 + 10 * Math.sin(wx * 0.021 + t * 0.32 + b * 1.6) + 5 * Math.sin(wx * 0.052 - t * 0.5 + b * 2.3) + push * (my - 46) * 0.4;
      const on = lit[KEYS[b]];
      inten[b] = (on ? (all ? 1 : 0.88) : 0.3) * (0.66 + 0.34 * Math.sin(wx * 0.16 + t * 0.9 + b * 3) * Math.sin(wx * 0.037 - t * 0.35 + b)) * (1 + push * 0.5);
      len[b] = (on ? 46 : 30) + 8 * Math.sin(wx * 0.11 + b * 5 + t * 0.6);
    }
    for (let y = 0; y < G; y++) {
      const th = BAYER[(y & 3) * 4 + (x & 3)];
      const s = (y / G) * 4, sb = SKY[Math.min(4, Math.floor(s) + (s % 1 > th ? 1 : 0))];
      let r = sb[0], g = sb[1], bl = sb[2];
      for (let b = 0; b < 4; b++) {
        const dy = line[b] - y;
        let v = dy >= 0 ? 1 - dy / len[b] : 1 + dy / 7;
        if (v <= 0) continue;
        v = v * v * inten[b] * 6;
        v = Math.min(6, Math.floor(v) + (v % 1 > th ? 1 : 0)) / 6 * 0.86;
        const c = COL[KEYS[b]];
        r += (c[0] - r) * v; g += (c[1] - g) * v; bl += (c[2] - bl) * v;
      }
      const i = (y * W + x) * 4;
      d[i] = r; d[i + 1] = g; d[i + 2] = bl; d[i + 3] = 255;
    }
  }
  for (let i = 0; i < W / 4; i++) {
    const x = hash(i) * W, y = hash(i + 500) * 80;
    if (Math.sin(t * 1.6 + i * 2.4) > -0.3) put(x, y, [255, 255, 255], 0.75);
  }
  const ridge = (x, f, a, s) => a * (0.5 * Math.sin(x * f + s) + 0.3 * Math.sin(x * f * 2.3 + s * 2) + 0.2 * Math.sin(x * f * 5.1 + s * 3));
  const glow = lit.android ? [96, 214, 190] : [70, 110, 170];
  for (let x = 0; x < W; x++) {
    const a = Math.round(88 - ridge(x + cam * 0.5, 0.03, 18, 2)), b = Math.round(102 - ridge(x + cam * 0.75, 0.045, 11, 5));
    for (let y = a; y < G; y++) put(x, y, y < a + 2 ? glow : y < a + 5 && (x + y) & 1 ? [58, 92, 150] : [32, 48, 104]);
    for (let y = b; y < G; y++) put(x, y, y === b ? [46, 78, 130] : [20, 30, 74]);
  }
  for (let i = 0; i < world / 9; i++) {
    const x = Math.round(hash(i + 90) * world - cam), h = 8 + Math.round(hash(i + 40) * 8);
    if (st.some((s) => Math.abs(s - cam - x) < 25)) continue;
    for (let j = 0; j < h; j++) { const w = Math.floor((j % 4) + j / 4); rect(x - w, G - 2 - h + j, w * 2 + 1, 1, j % 4 === 3 ? [16, 40, 70] : [22, 58, 84]); }
    rect(x, G - 2, 1, 2, [16, 24, 52]);
  }
  const text = (s, cx, y, c) => {
    let w = -2; for (const ch of s) w += (FONT[ch][0].length + 1) * 2;
    let x = Math.round(cx - w / 2);
    for (const ch of s) {
      FONT[ch].forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '1') { rect(x + i * 2 + 1, y + j * 2 + 1, 2, 2, [10, 14, 42]); rect(x + i * 2, y + j * 2, 2, 2, c); } });
      x += (FONT[ch][0].length + 1) * 2;
    }
  };
  st.forEach((wx, n) => {
    const k = KEYS[n], on = lit[k], c = COL[k], x = Math.round(wx - cam);
    const body = on ? [236, 241, 255] : [84, 96, 150], edge = on ? [168, 180, 222] : [58, 68, 118], dark = [14, 18, 48];
    const scr = on ? c : [44, 54, 106], hi = on ? [255, 255, 255] : [96, 110, 166];
    const halo = on ? 0.5 : 0;
    if (k === 'ios' || k === 'android') {
      const r = k === 'ios' ? 2 : 1, top = G - 42;
      for (let j = 0; j < 42; j++) { const q = Math.max(0, r - Math.min(j, 41 - j)); rect(x - 12 + q, top + j, 24 - q * 2, 1, body); rect(x + 10 - q, top + j, 2, 1, edge); }
      rect(x - 10, top + 2, 19, 38, scr);
      rect(x - 10, top + 26, 19, 14, on ? c.map((v) => v * 0.72) : [36, 45, 92]);
      if (k === 'ios') { rect(x - 4, top + 4, 8, 2, dark); rect(x - 4, top + 37, 8, 1, hi); } else { rect(x - 1, top + 4, 2, 2, dark); rect(x - 6, top + 37, 2, 1, hi); rect(x - 1, top + 37, 2, 1, hi); rect(x + 4, top + 37, 2, 1, hi); }
      rect(x - 4, top + 11, 8, 8, hi); rect(x - 2, top + 13, 4, 4, scr);
      rect(x - 7, top + 23, 13, 1, hi); rect(x - 5, top + 29, 9, 4, hi);
      text(k === 'ios' ? 'iOS' : 'ANDROID', x, top - 13, on ? [255, 255, 255] : [190, 200, 240]);
    } else if (k === 'web') {
      const top = G - 40;
      rect(x - 14, G - 8, 3, 8, edge); rect(x + 11, G - 8, 3, 8, edge);
      rect(x - 23, top, 46, 33, body); rect(x - 23, top + 31, 46, 2, edge);
      rect(x - 20, top + 2, 2, 2, [255, 122, 122]); rect(x - 16, top + 2, 2, 2, [255, 210, 110]); rect(x - 12, top + 2, 2, 2, [110, 230, 150]);
      rect(x - 21, top + 6, 42, 24, scr); rect(x - 18, top + 9, 15, 10, hi); rect(x, top + 10, 18, 2, hi); rect(x, top + 14, 13, 2, hi); rect(x - 18, top + 23, 8, 4, hi); rect(x - 7, top + 23, 8, 4, hi); rect(x + 4, top + 23, 8, 4, hi);
      text('WEB', x, top - 13, on ? [255, 255, 255] : [190, 200, 240]);
    } else {
      const top = G - 42;
      rect(x - 14, top, 28, 42, body); rect(x + 12, top, 2, 42, edge);
      for (let j = 0; j < 4; j++) {
        rect(x - 11, top + 3 + j * 10, 22, 7, dark);
        for (let i = 0; i < 3; i++) rect(x - 9 + i * 4, top + 5 + j * 10, 2, 3, on && Math.sin(t * 5 + i * 2 + j * 3) > -0.2 ? c : [60, 70, 120]);
        rect(x + 4, top + 6 + j * 10, 5, 1, on ? c : [60, 70, 120]);
      }
      text('BACKEND', x, top - 13, on ? [255, 255, 255] : [190, 200, 240]);
    }
    if (halo) for (let i = -26; i <= 26; i++) put(x + i, G, c, 0.9);
  });
  const link = lit.ios && lit.android && lit.web;
  for (let y = G; y < G + 7; y++) for (let x = 0; x < W; x++) {
    const n = hash(Math.floor((x + Math.round(cam)) / 2) + y * 31);
    if (y > G) put(x, y, y === G + 1 ? [74, 96, 150] : n > 0.8 ? [52, 68, 120] : [34, 46, 92]); else if (!st.some((s, i) => lit[KEYS[i]] && Math.abs(s - cam - x) <= 26)) put(x, y, [126, 150, 200]);
  }
  for (let x = Math.max(0, Math.round(st[0] - cam)); x < Math.min(W, st[2] - cam); x++) {
    const f = (x + Math.round(cam) - Math.floor(t * 14)) % 12;
    if ((x + Math.round(cam)) % 3 !== 2) put(x, G + 4, link ? ((f + 12) % 12 < 4 ? [255, 255, 255] : COL.android) : [70, 86, 140]);
  }
  const px = Math.round(hx - cam), by = G - 17;
  const rows = HERO.concat(LEGS[walk ? Math.floor(t * 7) % 2 : 0]);
  rows.forEach((row, j) => { for (let i = 0; i < 12; i++) { const ch = row[face < 0 ? 11 - i : i]; if (ch !== '.') put(px - 6 + i, by + j, PAL[ch]); } });
  sparks.forEach((s) => put(s.x, s.y, s.c, Math.max(0, Math.min(1, s.l * 1.6))));
  meteors.forEach((m) => { for (let i = 0; i < 16; i++) put(m.x - i * 1.4, m.y - i * 0.7, [255, 255, 255], (1 - i / 16) * Math.min(1, m.l * 2)); });
  const w0 = G + 7;
  for (let y = w0; y < H; y++) for (let x = 0; x < W; x++) {
    const sy = Math.max(0, G - 2 - (y - w0) * 5), sx = Math.max(0, Math.min(W - 1, x + Math.round(1.6 * Math.sin(y * 1.3 + t * 2.2))));
    const i = (y * W + x) * 4, k = (sy * W + sx) * 4, wave = Math.sin(x * 0.22 + y * 2.1 - t * 1.8) > 0.93 ? 46 : 0;
    d[i] = d[k] * 0.6 + 6 + wave; d[i + 1] = d[k + 1] * 0.6 + 12 + wave; d[i + 2] = d[k + 2] * 0.6 + 34 + wave; d[i + 3] = 255;
  }
}

return { H, G, COL, KEYS, paint };
})();
