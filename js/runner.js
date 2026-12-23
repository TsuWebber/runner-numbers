// 跑者與場景：以關節角度計算姿勢，座標單位為畫面像素
window.Scene = (() => {
  const svg = document.getElementById('scene'), NS = 'http://www.w3.org/2000/svg';
  const rad = d => d * Math.PI / 180;
  let W = 0, H = 0, s = 1, rx = 0, phase = 0, dist = 0;
  const L = { thigh: 46, shin: 46, foot: 17, torso: 60, upper: 31, fore: 29 };
  const GROUND = 46;

  const tile = (n, w, fn) => Array.from({ length: n }, (_, i) => fn(i * w)).join('');
  const tree = (x, k) => `<g transform="translate(${x} 0) scale(${k})"><path d="M0 0V-62" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/><path d="M0-34L15-52" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/><path d="M-34-66C-48-92-26-112-14-114C-10-140 26-140 30-116C52-112 52-80 34-68C22-56-20-54-34-66Z" fill="var(--leaf)"/><path d="M-34-66C-20-54 22-56 34-68C44-76 47-90 42-100C36-78 4-68-34-66Z" fill="var(--leaf2)"/></g>`;
  svg.innerHTML = `
    <g id="far"></g><g id="mid"></g>
    <rect id="road" fill="var(--ink)"/><g id="dash"></g>
    <ellipse id="shade" fill="#000" opacity=".45"/>
    <g id="body" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path id="armB" stroke="#a9653f" stroke-width="10"/><path id="legB" stroke="#a9653f" stroke-width="14"/><path id="shoeB" stroke="#d9e6e6" stroke-width="10"/>
      <path id="legF" stroke="#cf8558" stroke-width="15"/><path id="shoeF" stroke="#fff" stroke-width="11"/>
      <path id="shorts" stroke="#0b1b1c" stroke-width="24"/><path id="torso" stroke="#fff" stroke-width="30"/><path id="sleeve" stroke="#dfeaea" stroke-width="15"/>
      <path id="armF" stroke="#cf8558" stroke-width="10"/>
      <g id="head"><path id="pony" class="pony" d="M-10-38C-32-48-46-26-38-2C-33-14-24-20-11-24Z" fill="#23130d" stroke="none"/><path d="M0 6V-8" stroke="#cf8558" stroke-width="12"/><circle cx="4" cy="-24" r="18" fill="#cf8558" stroke="none"/><circle id="flush" cx="11" cy="-19" r="8" fill="#e8304f" stroke="none"/>
        <path d="M-15-22C-20-46 10-54 20-36C10-36 4-33-2-28C-4-20-8-16-13-15Z" fill="#23130d" stroke="none"/><circle cx="14" cy="-26" r="2.4" fill="#23130d" stroke="none"/><ellipse id="mouth" cx="17" cy="-14" rx="3" ry="1" fill="#4a1512" stroke="none"/></g>
      <g id="sweat" fill="#fff" stroke="none"><path d="M0 0c4 6 5 8 5 11a5 5 0 0 1-10 0c0-3 1-5 5-11z"/><path d="M-15 17c3 5 4 6 4 8a4 4 0 0 1-8 0c0-2 1-3 4-8z"/></g>
    </g>`;
  const $ = id => svg.querySelector('#' + id);

  // place：指定跑者的位置與大小 {x, s}；不給就用預設構圖
  const size = place => {
    W = svg.clientWidth; H = svg.clientHeight; if (!W) return;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    s = W < 1000 ? Math.min(.95, Math.max(.5, (H - 400) / 230)) : Math.min(1.75, Math.max(.9, H / 370));
    rx = W < 1000 ? W * .72 : W * .7;
    if (place) { s = place.s; rx = place.x; }
    const n = Math.ceil(W / 700) + 2;
    $('far').innerHTML = tile(n, 700, x => `<path d="M${x} 0V-110C${x + 90}-150 ${x + 150}-210 ${x + 240}-190S${x + 390}-90 ${x + 480}-120S${x + 620}-130 ${x + 700}-110V0Z" fill="var(--hill)"/>`);
    $('mid').innerHTML = tile(n, 700, x => tree(x + 90, 1.05) + tree(x + 330, .8) + tree(x + 400, 1.2) + `<path d="M${x + 590} 0V-150H${x + 622}" fill="none" stroke="var(--ink)" stroke-width="5"/><path d="M${x + 610}-148h26l-5 9h-16z" fill="#fff"/>`);
    $('dash').innerHTML = tile(Math.ceil(W / 160) + 2, 160, x => `<rect x="${x}" width="70" height="4" fill="#fff" opacity=".55"/>`);
    const r = $('road'); r.setAttribute('width', W); r.setAttribute('height', GROUND + 12); r.setAttribute('y', H - GROUND - 12);
  };
  const at = (x, y, a, l) => [x + Math.sin(rad(a)) * l, y + Math.cos(rad(a)) * l];
  const line = pts => 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');

  // speed：公尺／秒；effort：心率占最大心率比例
  // gait：指定步態 {rate 每秒相位, step 步幅, A 擺腿幅度, lift 彈跳}，長度單位與骨架相同
  const draw = (dt, speed, effort, still, gait) => {
    if (!W) return;
    const moving = speed > 0, px = speed * 118 * s;
    if (gait) { if (!still) { const d = dt * gait.rate; phase += d; dist += gait.step * s * d / Math.PI; } }
    else if (!still && moving) { dist += px * dt; phase += dt * (2.35 + speed * .16) * .57 * 2 * Math.PI; }
    const g = H - GROUND, k = Math.min(1, speed / 3.4), A = gait ? gait.A : moving ? 16 + 20 * k : 3;
    const p = moving ? (still ? 1 : phase) : .3;
    const leg = q => {
      const th = 6 * k + A * Math.sin(q), kn = (moving ? 14 : 3) + (30 + 55 * k) * (moving ? 1 : 0) * Math.pow(.5 + .5 * Math.cos(q), 1.6);
      const a = at(0, 0, th, L.thigh), b = at(a[0], a[1], th - kn, L.shin), c = at(b[0], b[1], th - kn + 88 - 14 * Math.sin(q), L.foot);
      return { pts: [[0, 0], a, b], foot: [[b[0], b[1]], c], low: Math.max(b[1], c[1]) + 6 };
    };
    const f = leg(p), b = leg(p + Math.PI);
    const bounce = moving ? 5 * k * Math.sin(2 * p) : (still ? 0 : Math.sin(performance.now() / 500));
    const hip = Math.min(gait ? -96 - gait.lift * (.5 - .5 * Math.cos(2 * p)) : -90 + bounce, -Math.max(f.low, b.low));
    $('body').setAttribute('transform', `translate(${rx} ${g}) scale(${s}) translate(0 ${hip})`);
    $('legF').setAttribute('d', line(f.pts)); $('legB').setAttribute('d', line(b.pts));
    $('shoeF').setAttribute('d', line(f.foot)); $('shoeB').setAttribute('d', line(b.foot));
    $('shorts').setAttribute('d', line([[0, -4], [f.pts[1][0] * .45, f.pts[1][1] * .45]]));
    const lean = 180 - (moving ? 5 + 5 * k + (effort > .9 ? 5 : 0) : 1), sh = at(0, -6, lean, L.torso);
    $('torso').setAttribute('d', line([[0, -10], [sh[0], sh[1] + 9]]));
    const arm = q => { const u = -4 - A * .95 * Math.sin(q), e = at(sh[0], sh[1] + 6, u, L.upper), h = at(e[0], e[1], u + (moving ? 92 : 12), L.fore); return [[sh[0], sh[1] + 6], e, h]; };
    const af = arm(p), ab = arm(p + Math.PI);
    $('armF').setAttribute('d', line(af)); $('armB').setAttribute('d', line(ab));
    $('sleeve').setAttribute('d', line([af[0], [(af[0][0] * .45 + af[1][0] * .55), (af[0][1] * .45 + af[1][1] * .55)]]));
    $('head').setAttribute('transform', `translate(${sh[0]} ${sh[1] - 8})`);
    $('pony').setAttribute('transform', `rotate(${moving ? 14 + 10 * Math.sin(2 * p - 1) : -28} -11 -32)`);
    $('flush').setAttribute('opacity', Math.max(0, Math.min(.75, (effort - .7) * 3)));
    const pant = still ? .5 : .5 + .5 * Math.sin(performance.now() / (420 - 280 * Math.min(1, Math.max(0, effort - .5) * 2)));
    $('mouth').setAttribute('ry', 1 + Math.max(0, effort - .65) * 14 * pant);
    $('sweat').setAttribute('opacity', effort > .86 ? 1 : 0);
    $('sweat').setAttribute('transform', `translate(${sh[0] - 24} ${sh[1] - 40 + (still ? 0 : (performance.now() / 18) % 26)})`);
    const sd = $('shade'); sd.setAttribute('cx', rx); sd.setAttribute('cy', g + 6); sd.setAttribute('rx', 44 * s); sd.setAttribute('ry', 5 * s);
    $('far').setAttribute('transform', `translate(${-(dist * .08) % 700} ${g - 12})`);
    $('mid').setAttribute('transform', `translate(${-(dist * .45) % 700} ${g - 10})`);
    $('dash').setAttribute('transform', `translate(${-dist % 160} ${H - 20})`);
    // back：頭到後面泡泡的距離，有馬尾要多讓一點
    return { back: document.documentElement.classList.contains('her') ? 52 : 34, x: rx, y: g + (hip + sh[1] - 40) * s, s, thigh: g + (hip + 26) * s, p };
  };
  return { size, draw };
})();
