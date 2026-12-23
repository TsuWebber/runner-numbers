// 肌肉內部：肌纖維、微血管、粒線體、氧氣。示意圖，不按比例
window.Muscle = (() => {
  const cv = document.getElementById('muscle'), g = cv.getContext('2d');
  let W = 0, H = 0, u = 1, x0 = 0, clock = 0, caps = [], mito = [];
  const rnd = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const ROWS = 5, clamp = v => Math.min(1, Math.max(0, v));
  const wave = (x, i) => Math.sin(x / (210 * u) + i * 1.3) * 9 * u;

  const size = () => {
    const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; if (!W) return;
    cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    const wide = W >= 1000; u = wide ? Math.min(1.35, H / 520) : .72; x0 = wide ? W * .4 : 0;
    const top = wide ? 0 : H * .47, row = (H - top) / ROWS;
    const gap = (x, i) => top + i * row + wave(x, i);
    caps = [];
    // 沿著肌纖維間隙走的主血管，再加上橫跨的分支；at 是長出來的時間點
    [[2, 0], [4, .12], [1, .3], [3, .45], [5, .62]].forEach(([i, at]) => { const p = []; for (let x = -20; x <= W + 20; x += 12) p.push([x, gap(x, i)]); caps.push({ p, at, w: 13 * u }); });
    for (let n = 0; n < 9; n++) {
      const i = n % 4 + 1, a = x0 + (W - x0) * (.06 + .1 * n), len = 90 * u, p = [];
      for (let k = 0; k <= 14; k++) { const f = k / 14, x = a + len * f, e = f * f * (3 - 2 * f); p.push([x, gap(x, i) * (1 - e) + gap(x, i + (n % 2 ? 1 : -1)) * e]); }
      caps.push({ p, at: .2 + .075 * n, w: 8 * u });
    }
    mito = Array.from({ length: 34 }, (_, n) => { const r = n % ROWS, x = x0 + (W - x0) * (.05 + .9 * rnd(n + 3)); return { x, y: top + (r + .34 + .32 * rnd(n + 50)) * row + wave(x, r + .5), r, src: gap(x, r + (rnd(n + 9) > .5 ? 1 : 0)), a: (rnd(n + 20) - .5) * .7, at: n / 34, ph: rnd(n + 70) }; });
    size.top = top; size.row = row; size.gap = gap;
  };

  const label = (t, x, y, tx, ty) => {
    g.font = `700 ${W >= 1000 ? 17 : 15}px "Noto Sans TC",sans-serif`; const w = g.measureText(t).width + 22;
    x = Math.min(W - w / 2 - 12, Math.max(w / 2 + 12, x));
    g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - w / 2, y - 16, w, 32, 16); g.fill(); g.beginPath(); g.arc(tx, ty, 4, 0, 7); g.fill();
    g.fillStyle = '#2b0714'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y + 1);
  };

  // density：微血管與粒線體成長程度 0–1；hard：強度 0–1；names：[微血管, 粒線體] 的說明，不標就給 null
  const draw = (dt, density, hard, names, still) => {
    if (!W) return;
    if (!still) clock += dt * (1 + hard * 1.5);
    const { top, row, gap } = size, d = .18 + density * .82;
    g.clearRect(0, 0, W, H); g.fillStyle = '#2b0714'; g.fillRect(0, 0, W, H);
    for (let r = 0; r < ROWS; r++) {
      g.beginPath(); for (let x = -10; x <= W + 10; x += 14) g.lineTo(x, gap(x, r) + 9 * u); for (let x = W + 10; x >= -10; x -= 14) g.lineTo(x, gap(x, r + 1) - 9 * u); g.closePath();
      const y = top + r * row, f = g.createLinearGradient(0, y, 0, y + row); f.addColorStop(0, '#a5304f'); f.addColorStop(.35, '#8b2140'); f.addColorStop(1, '#5e1129'); g.fillStyle = f; g.fill();
      g.save(); g.clip(); g.strokeStyle = 'rgba(43,7,20,.28)'; g.lineWidth = 3 * u;
      const s = 17 * u, sh = Math.sin(clock * 5) * 5 * u * (.5 + hard); g.beginPath(); for (let x = -s; x < W + s; x += s) { g.moveTo(x + sh, y - 12); g.lineTo(x + sh + 5 * u, y + row + 12); } g.stroke(); g.restore();
    }
    g.lineCap = g.lineJoin = 'round';
    for (const c of caps) {
      const k = clamp((d - c.at) / .16); if (!k) continue;
      const m = Math.max(2, Math.round(c.p.length * k)), pts = c.p.slice(0, m);
      for (const [col, w] of [['#ff7d86', c.w], ['#c91f3f', c.w * .62]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(p => g.lineTo(p[0], p[1])); g.stroke(); }
      g.fillStyle = '#ffd3d0'; const gapN = 5, off = (clock * 7) % gapN;
      for (let q = off; q < m - 1; q += gapN) { const i = Math.floor(q), f = q - i, a = pts[i], b = pts[i + 1]; g.beginPath(); g.ellipse(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, c.w * .3, c.w * .2, Math.atan2(b[1] - a[1], b[0] - a[0]), 0, 7); g.fill(); }
    }
    const live = mito.filter(m => m.at <= d);
    for (const m of live) {
      const k = clamp((d - m.at) / .06 + .3), a = 21 * u * k, b = 11 * u * k;
      g.save(); g.translate(m.x, m.y); g.rotate(m.a);
      g.fillStyle = hard > .5 ? '#ffd23f' : '#f2a93b'; g.strokeStyle = '#6b2b0c'; g.lineWidth = 2.5 * u; g.beginPath(); g.ellipse(0, 0, a, b, 0, 0, 7); g.fill(); g.stroke();
      g.lineWidth = 2 * u; g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(-a * .68 + a * 1.36 * i / 6, (i % 2 ? 1 : -1) * b * .42); g.stroke(); g.restore();
      const n = 1 + Math.round(hard); g.fillStyle = '#8df5ee';
      for (let j = 0; j < n; j++) { const f = (clock * .45 + m.ph + j / n) % 1, y = m.src + (m.y - m.src) * f; g.globalAlpha = Math.min(1, 5 * (1 - f)); g.beginPath(); g.arc(m.x + Math.sin(f * 6 + m.ph * 9) * 4 * u, y, 4.6 * u, 0, 7); g.fill(); }
      g.globalAlpha = 1;
    }
    if (hard > .02) for (let n = 0; n < 40; n++) { // 無氧供能：不靠氧氣，在纖維裡直接閃
      const f = (clock * .5 + rnd(n + 200)) % 1, x = x0 + (W - x0) * rnd(n + 100), y = top + (H - top) * rnd(n + 150), r = 10 * u * Math.sin(f * Math.PI) * hard;
      g.fillStyle = '#e9b7ff'; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * .45, y); g.lineTo(x, y + r); g.lineTo(x - r * .45, y); g.closePath(); g.fill();
    }
    if (x0) { const f = g.createLinearGradient(x0 * .55, 0, x0 * 1.35, 0); f.addColorStop(0, '#2b0714'); f.addColorStop(1, 'rgba(43,7,20,0)'); g.fillStyle = f; g.fillRect(0, 0, x0 * 1.35, H); }
    if (names) {
      const right = live.filter(m => m.x > x0 + (W - x0) * .35).sort((a, b) => b.y - a.y)[0], vx = x0 + (W - x0) * .62;
      label('微血管：' + names[0], vx, gap(vx, 2) - row * .55, vx, gap(vx, 2));
      if (right) label('粒線體：' + names[1], right.x, right.y - row * .5, right.x, right.y);
    }
  };
  return { size, draw };
})();
