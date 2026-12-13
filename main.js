(() => {
  const { H, G, COL, KEYS, paint } = Scene;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const en = document.documentElement.lang === 'en';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 平台面板與進度 ---------- */
  const lit = { ios: false, android: false, web: false, be: false };
  const select = (k) => {
    $$('[data-panel]').forEach((p) => p.classList.toggle('on', p.dataset.panel === k));
    $$('[data-go]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.go === k));
  };
  const light = (k) => {
    lit[k] = true;
    $(`[data-cell=${k}]`).classList.add('on');
    const n = KEYS.filter((q) => lit[q]).length;
    $('#status').textContent = n === 4
      ? (en ? 'Full aurora!' : '極光全開！')
      : (en ? `${n} of 4 platforms lit` : `已點亮 ${n} / 4 個平台`);
  };

  /* ---------- 場景 ---------- */
  const wrap = $('#scene'), cv = $('#world'), ctx = cv.getContext('2d');
  const g = { t: 4, hx: 14, tx: null, dir: 0, face: 1, mx: -999, my: 999, cam: 0, at: null, sparks: [], meteors: [] };
  let W = 0, scale = 4, img, world, st, last = 0, seen = true;

  const size = () => {
    const cw = wrap.clientWidth;
    if (!cw) return;
    const s = cw < 700 ? 3 : 4, w = Math.max(60, Math.ceil(cw / s));
    if (w === W && s === scale) return;
    const ratio = world ? g.hx / world : null;
    W = w; scale = s;
    cv.width = W; cv.height = H;
    cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px';
    img = ctx.createImageData(W, H);
    world = Math.max(W, 290);
    st = [0.2, 0.42, 0.64, 0.86].map((f) => Math.round(world * f));
    if (ratio !== null) { g.hx = ratio * world; g.tx = null; }
    step(0);
  };
  const go = (k) => {
    select(k);
    g.tx = st[KEYS.indexOf(k)];
    if (calm.matches) g.hx = g.tx;
  };
  const burst = (x, y, n) => {
    for (let i = 0; i < n; i++) g.sparks.push({ x, y, vx: (Math.random() - 0.5) * 60, vy: -Math.random() * 50, l: 0.5 + Math.random() * 0.7, c: COL[KEYS[i % 4]] });
    if (g.sparks.length > 160) g.sparks.splice(0, g.sparks.length - 160);
  };
  function step(dt) {
    const still = calm.matches;
    if (!still) g.t += dt;
    let v = g.dir;
    if (v) g.tx = null;
    else if (g.tx !== null) { const d = g.tx - g.hx; if (Math.abs(d) < 3) g.tx = null; else v = Math.sign(d); }
    if (v) { g.face = v; g.hx = Math.max(7, Math.min(world - 7, g.hx + v * 74 * dt)); }
    const want = Math.max(0, Math.min(world - W, g.hx - W / 2));
    g.cam += (want - g.cam) * (still ? 1 : Math.min(1, dt * 6));
    KEYS.forEach((k, i) => {
      if (Math.abs(g.hx - st[i]) >= 5 || g.at === k) return;
      g.at = k;
      const passing = g.tx !== null && Math.abs(g.tx - st[i]) > 6;
      if (!lit[k]) { if (!still) burst(st[i] - g.cam, G - 44, 40); light(k); }
      if (!passing) select(k);
    });
    if (g.at && Math.abs(g.hx - st[KEYS.indexOf(g.at)]) > 8) g.at = null;
    g.sparks = g.sparks.filter((s) => { s.l -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 60 * dt; return s.l > 0; });
    g.meteors = g.meteors.filter((m) => { m.l -= dt; m.x += 110 * dt; m.y += 55 * dt; return m.l > 0; });
    paint(img.data, W, { t: g.t, cam: g.cam, world, st, lit, hx: g.hx, face: g.face, walk: !!v && !still, mx: g.mx, my: g.my, sparks: g.sparks, meteors: g.meteors });
    ctx.putImageData(img, 0, 0);
  }
  const loop = (now) => {
    requestAnimationFrame(loop);
    if (!seen || now - last < 40) return;
    const dt = Math.min(0.08, (now - (last || now)) / 1000);
    last = now;
    step(dt);
  };
  const point = (e) => {
    const r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
  };

  cv.addEventListener('pointermove', (e) => {
    const p = point(e);
    g.mx = p.x; g.my = p.y;
    if (!calm.matches && Math.random() < 0.5) g.sparks.push({ x: p.x, y: p.y, vx: 0, vy: 6, l: 0.6, c: COL[KEYS[Math.floor(Math.random() * 4)]] });
  });
  cv.addEventListener('mousedown', (e) => e.preventDefault()); // 點擊不搶焦點，方向鍵在整頁都有效
  cv.addEventListener('pointerleave', () => { g.mx = -999; g.my = 999; });
  cv.addEventListener('click', (e) => {
    const p = point(e), wx = p.x + g.cam, near = st.findIndex((x) => Math.abs(x - wx) < 25);
    if (p.y > 56 && near >= 0) go(KEYS[near]);
    else if (p.y > 86) { g.tx = wx; if (calm.matches) g.hx = wx; }
    else if (!calm.matches) { g.meteors.push({ x: p.x, y: p.y, l: 0.9 }); burst(p.x, p.y, 10); }
  });
  addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    if (!d || !seen || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    g.dir = d;
  });
  addEventListener('keyup', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') g.dir = 0; });
  addEventListener('blur', () => { g.dir = 0; });
  $$('[data-go]').forEach((b) => b.addEventListener('click', () => go(b.dataset.go)));

  select('ios');
  size();
  new ResizeObserver(size).observe(wrap);
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; if (!seen) g.dir = 0; }).observe(wrap);
  go('ios');
  requestAnimationFrame(loop);

  /* ---------- 道具欄 ---------- */
  const detail = $('#detail'), slots = $$('#slots li');
  const show = (li) => {
    slots.forEach((q) => $('button', q).setAttribute('aria-pressed', q === li));
    detail.className = 'detail ' + li.className;
    detail.replaceChildren(...[$('h3', li), $('p', li)].map((el) => el.cloneNode(true)));
  };
  slots.forEach((li) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', $('h3', li).textContent);
    b.append($('b', li));
    b.addEventListener('click', () => show(li));
    li.prepend(b);
  });
  show(slots[0]);

  /* ---------- 經歷 ---------- */
  $$('.job').forEach((job, i) => {
    const h = $('h3', job), body = $('.body', job), b = document.createElement('button'), sign = document.createElement('span');
    const set = (open) => { b.setAttribute('aria-expanded', open); body.classList.toggle('shut', !open); };
    b.type = 'button';
    body.id = 'job-' + i;
    b.setAttribute('aria-controls', body.id);
    sign.className = 'sign';
    b.append(...h.childNodes, sign);
    h.append(b);
    b.addEventListener('click', () => set(b.getAttribute('aria-expanded') !== 'true'));
    set(i === 0);
  });
  $('#print').addEventListener('click', () => window.print());
})();
