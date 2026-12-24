(() => {
  const $ = id => document.getElementById(id), S = window.Scene, C = window.Common, R = window.Recovery;
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const P = [.07, .22, .38, .54, .7], N = 240, LOAD = 280, GAPS = [1, 2, 3, 4, 5, 7];
  const caps = [...document.querySelectorAll('.cap')], clamp = v => Math.min(1, Math.max(0, v)), ease = v => v * v * (3 - 2 * v);
  // 極端值壓縮，地形才不會衝出畫面
  const soft = v => v < 0 ? -5 * (1 - Math.exp(v / 5)) : 4 * (1 - Math.exp(-v / 4));
  let rpe = 7, min = 40, gap = 1, touched = false, shown = -1, last = 0, W = 0, H = 0, wide = true, day = 0, mark = '', now = null, ground = 0, rx = 0, left = 0, textEnd = 0, labEnd = 0, textRight = 0, size = 1;

  const curve = (load, g, span) => { const p = R.plan(load, g, span); return { y: Float32Array.from({ length: N + 1 }, (_, i) => soft(p.at(i / N * span))), runs: p.runs.map(r => r.t) }; };
  // 故事用概念曲線：只表達先後順序，不對應實際天數
  const idea = t => t < .4 ? -2 * Math.sin(Math.PI * Math.pow(t / .4, .75)) : .95 * Math.sin(Math.PI * (t - .4) / .6);
  const story = { y: Float32Array.from({ length: N + 1 }, (_, i) => { let s = 0; for (let j = -8; j <= 8; j++) s += idea(clamp((i + j) / N)); return i ? s / 17 : 0; }), runs: [0] }, flat = new Float32Array(N + 1);
  let labCurve = curve(LOAD, 1, 14);
  const progress = () => { const r = $('story').getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
  const set = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  const whole = d => Math.max(1, Math.round(d + .3)), near = d => d < 1 ? '隔天就好' : `約 ${whole(d)} 天`;

  const hud = a => { const h = a.map(([k, v, s]) => `<div><span>${k}</span><b>${v}</b><small>${s}</small></div>`).join(''); if ($('hud').dataset.h !== h) { $('hud').dataset.h = h; $('hud').innerHTML = h; } };
  const state = () => R.verdict(rpe * min, gap);
  const often = () => gap === 1 ? '每天都跑' : `每 ${gap} 天跑一次`;
  const tip = () => {
    const load = rpe * min, d = R.days(load), s = state();
    if (!touched) return `${C.name}想天天這樣跑。看地形，兩週下來只會越陷越深。改一改間隔、強度或時間。`;
    if (s === 'soon') return `負荷 ${load}，大約要 ${whole(d)} 天才補得回來。${often()}，每次都從洞裡出發，越跑越弱。`;
    if (s === 'late') return `${often()}，身體早就恢復了，多補的那一點也快退光。每次幾乎都從頭來，進步很慢。`;
    if (gap === 1) return '這麼輕的跑步，隔天再跑也撐得住，能力慢慢往上。不過一週還是留一兩天完全休息。';
    return `${often()}，剛剛好。洞補起來了才跑下一次，一階一階往上。繼續往下捲。`;
  };
  const drawGap = () => { $('gap').innerHTML = GAPS.map(g => `<button data-g="${g}" aria-pressed="${g === gap}">${g === 1 ? '每天' : g + ' 天'}</button>`).join(''); };
  const change = () => {
    labCurve = curve(rpe * min, gap, 14); set($('rpeL'), `累的程度：${rpe} 分`); set($('minL'), `時間：${min} 分鐘`);
    set($('tip'), tip()); set($('labT'), touched && state() === 'ok' ? '這樣排，會變強' : `幫${C.name}排下一次`);
  };

  const low = (f, end) => Math.min(H - 60, Math.max(H * f, end + 250 * size + 12));
  const T = (x, y, t, o = '') => `<text x="${x}" y="${y}" font-size="${wide ? 18 : 15}" font-weight="700" ${o}>${t}</text>`;
  const draw = (k, geo, runs, span) => {
    const { X0, X1, base, u } = geo, px = i => X0 + i / N * (X1 - X0), py = v => base - v * u;
    let line = ''; for (let i = 0; i <= N; i += 2) line += `L${px(i).toFixed(1)} ${py(now[i]).toFixed(1)}`;
    const top = `M0 ${base}L${X0} ${base}${line}L${W} ${py(now[N]).toFixed(1)}`;
    let s = `<path d="${top}V${H}H0Z" fill="#0b1b1c"/><clipPath id="up"><rect width="${W}" height="${base}"/></clipPath><clipPath id="dn"><rect y="${base}" width="${W}" height="${H}"/></clipPath>`
      + `<path d="${top}V${base}Z" fill="#0f8a72" clip-path="url(#up)"/><path d="${top}V${base}Z" fill="#d6275a" clip-path="url(#dn)"/>`
      + `<path d="M0 ${base}H${W}" stroke="#0b1b1c" stroke-width="2" stroke-dasharray="6 6"/><path d="${top}" fill="none" stroke="#0b1b1c" stroke-width="5" stroke-linejoin="round"/>`;
    const c = N >> 1, low = now[c] < -.05; const aside = k === 2 && !wide; s += T(aside ? X1 : px(c), base + (low ? -12 : wide ? 28 : 24), '原本的能力', `text-anchor="${aside ? 'end' : 'middle'}" fill="${low ? '#0b1b1c' : '#fff'}"`);
    if (span === 10) [[0, '跑完'], [.2, '恢復中'], [.7, '變強'], [1, '退回']].forEach(([f, t]) => { const x = X0 + f * (X1 - X0); s += T(x, H - 16, t, `fill="#fff" text-anchor="${f === 1 ? 'end' : 'middle'}"`) + `<path d="M${x} ${H - 44}v8" stroke="#fff" stroke-width="2"/>`; });
    const every = wide ? 2 : 7;
    if (span === 14) for (let d = 0; d <= span; d += every) { const x = X0 + d / span * (X1 - X0); s += T(x, H - 16, d ? `${d} 天` : '跑步', `fill="#fff" text-anchor="${d === span ? 'end' : 'middle'}"`) + `<path d="M${x} ${H - 44}v8" stroke="#fff" stroke-width="2"/>`; }
    runs.forEach(t => { const x = X0 + t / span * (X1 - X0), y = py(now[Math.round(t / span * N)]); s += `<path d="M${x} ${y}v-${wide ? 34 : 24}" stroke="#0b1b1c" stroke-width="3"/><path d="M${x} ${y - (wide ? 36 : 26)}l${wide ? 18 : 12} ${wide ? 7 : 5}l-${wide ? 18 : 12} ${wide ? 7 : 5}z" fill="#fff" stroke="#0b1b1c" stroke-width="2"/>`; });
    if (k === 2) s += T(px(N * (wide ? .26 : .27)), base + u * (wide ? .6 : 1.3), '疲勞', 'fill="#fff" text-anchor="middle"');
    if (k === 3 || k === 4) s += T(px(N * .7), base - u * .28, '超補償', 'fill="#fff" text-anchor="middle"');
    $('land').innerHTML = s;
  };

  const frame = ts => {
    const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
    if (W && $('story').getBoundingClientRect().bottom > 0 && !document.hidden) {
      const p = progress(), k = P.filter(v => p >= v).length, part = i => ease(clamp((p - P[i - 1]) / (P[i] - P[i - 1]) * 1.25)), lab = k === 5;
      if (k !== shown) { caps.forEach((c, i) => c.classList.toggle('on', i === k)); shown = k; }
      const span = lab ? 14 : 10, want = lab ? labCurve.y : k < 2 ? flat : story.y, f = still.matches ? 1 : 1 - Math.exp(-dt * 9);
      let moving = false; for (let i = 0; i <= N; i++) { const d = want[i] - now[i]; if (Math.abs(d) > .002) { now[i] += d * f; moving = true; } else now[i] = want[i]; }
      const wantDay = [0, 0, part(2) * 1.6, 1.6 + part(3) * 5.2, 6.8 + part(4) * 3.2, 14][k], before = day; day += (wantDay - day) * f; if (Math.abs(wantDay - day) < .01) day = wantDay;
      const geo = lab ? { X0: wide ? left : 30, X1: wide ? W - 90 : W - 44, base: wide ? H * .56 : low(.74, labEnd), u: wide ? H * .055 : H * .03 } : { X0: wide ? left : 44, X1: W - (wide ? 70 : 34), base: wide ? H * .6 : low(.68, textEnd), u: wide ? H * .125 : Math.min(H * .085, (H - low(.68, textEnd) - 46) / 2.05) };
      const x = geo.X0 + day / span * (geo.X1 - geo.X0), i = Math.min(N, day / span * N), v = now[Math.floor(i)] + ((now[Math.ceil(i)] ?? 0) - now[Math.floor(i)]) * (i % 1), y = geo.base - v * geo.u;
      const tired = v < -.25, walk = Math.abs(day - before) > .004 && !still.matches;
      const head = S.draw(dt, walk ? 1.3 : 0, k < 2 ? .9 : tired ? .82 : .6, still.matches);
      $('scene').style.transform = `translate(${x - rx}px,${y - ground}px)`;
      const say = [, '7 分累！', tired ? '腿好重…' : '', !tired && day > 2 ? '腿輕了，好想跑！' : '', day > 9 ? '好像又回到原點了' : ''][k] || (k === 0 ? '明天再來一次！' : ''); set($('say'), say);
      // 泡泡跟頭同高；左邊放不下就放右邊
      if (head) { const el = $('say'), gapX = 34 * head.s, backX = head.back * head.s, right = x - backX - el.offsetWidth < (wide ? textRight + 12 : 16); el.classList.toggle('right', right); el.style.left = (right ? Math.min(x + gapX, W - 8 - el.offsetWidth) : x - backX) + 'px'; el.style.top = head.y + y - ground + 'px'; }
      const d = lab ? R.days(rpe * min) : 2, load = lab ? rpe * min : LOAD;
      hud(k === 0 ? [] : [['累的程度', lab ? rpe : 7, '滿分 10'], ['時間', lab ? min : 40, '分鐘'], ['訓練負荷', load, `${lab ? rpe : 7} × ${lab ? min : 40}`]].concat(k > 2 ? [['補回來', whole(d), d < 1 ? '天內' : '天左右']] : []));
      const m = [k, moving, W, H, gap].join(); if (moving || m !== mark) { mark = m; draw(k, geo, lab ? labCurve.runs : k > 0 ? [0] : [], span); }
    }
    requestAnimationFrame(frame);
  };
  now = Float32Array.from(flat);
  // 地形讓位給文字：小安的頭頂要在文字下緣以下
  const fit = () => { W = $('view').clientWidth; H = $('view').clientHeight; if (!W) return; wide = W >= 1000; mark = ''; $('land').setAttribute('viewBox', `0 0 ${W} ${H}`); rx = W / 2; ground = H - 46;
    const w = $('words'), end = c => w.offsetTop + c.offsetHeight; textEnd = Math.max(...caps.slice(0, 5).map(end)); labEnd = end(caps[5]); textRight = w.offsetLeft + w.offsetWidth;
    left = Math.max(W * .44, textRight + 56); size = wide ? Math.min(.72, H / 1100) : Math.max(.2, Math.min(.46, H / 1500, (H - 72 - labEnd) / 250)); S.size({ x: rx, s: size }); };
  new ResizeObserver(fit).observe($('stage')); fit();
  $('rpe').oninput = e => { rpe = +e.target.value; touched = true; change(); };
  $('min').oninput = e => { min = +e.target.value; touched = true; change(); };
  $('gap').onclick = e => { const b = e.target.closest('button'); if (!b) return; gap = +b.dataset.g; touched = true; [...$('gap').children].forEach(x => x.setAttribute('aria-pressed', x === b)); change(); };
  $('skip').onclick = () => { const s = $('story'); scrollTo({ top: s.offsetTop + (s.offsetHeight - innerHeight) * .85 }); };
  drawGap(); change(); fit(); document.fonts?.ready.then(fit); requestAnimationFrame(frame);

  // 規律：不同的跑步，各要補多久
  $('loads').innerHTML = [['輕鬆跑 30 分鐘', 3, 30], ['輕鬆長跑 70 分鐘', 4, 70], ['強度課 45 分鐘', 7, 45], ['全力比賽 55 分鐘', 9, 55]].map(([t, r, m]) => {
    const d = R.days(r * m); return `<div class="load"><p><strong>${t}</strong>${r} 分累 × ${m}</p><b>${r * m}</b><div class="week" role="img" aria-label="${near(d)}補回來"><i style="width:${Math.min(100, d / 7 * 100)}%"></i>${Array.from({ length: 7 }, (_, i) => `<span>${i + 1}天</span>`).join('')}</div></div>`;
  }).join('');

  // 開場的直覺判斷：先猜，再往下看原因
  C.guess([['完全躺平，36 小時內都不要動', '不用躺平。這 36 小時說的是「下一次強度課」要等多久，中間可以散步或輕鬆跑。'],
    ['可以輕鬆跑，先別練有快跑的強度課', '對。這 36 小時說的是「下一次強度課」要等多久，不是不能動。腿不重的話，明天可以輕鬆跑。'],
    ['身體沒感覺的話，照樣練強度課', '沒感覺，不代表已經恢復。太快再練強度課，疲勞會一直疊上去。先輕鬆跑或休息。']], [0, 1, 2]);

  // 讀者最近一次跑步
  const FEEL = ['幾乎沒感覺', '很輕鬆，像散步', '輕鬆，可以一直聊天', '還算輕鬆', '有點累', '累，句子變短', '很累，只能講幾個字', '非常累', '快撐不住', '拚盡全力'];
  const OPTS = ['計畫就是計畫，照跑', '改成輕鬆跑或休息，強度課往後移一天', '一定是練錯了，這週都不跑了'];
  let pick = -1, my = {};
  const reply = () => ['從洞裡出發，只會越陷越深，也比較容易受傷。強度課晚一天，效果通常更好。', `對。腿還重，代表洞還沒補完。你上次的負荷是 ${my.load}，等腿輕了再上強度課，計畫可以移動，身體不行。`, '不用這麼緊張，跑完會累是正常的。完全不動太多天，多補的那一點反而會退掉。散步或輕鬆跑都可以。'][pick] || '';
  const mine = () => {
    const m = +$('mins').value, f = +$('feel').value, load = m * f, d = R.days(load), rest = Math.min(7, Math.max(2, Math.ceil(d))); my = { load };
    $('load').textContent = load; $('loadS').textContent = `${f} 分累 × ${m} 分鐘`; $('rest').textContent = d > 7 ? '7+' : rest;
    $('sum').textContent = load < 150 ? '這趟很輕，明天腿不重的話，可以再輕鬆跑一次。' : load < 320 ? '這趟有份量。明天休息、散步，或跑 20 到 30 分鐘的輕鬆跑。' : '這趟很重。先休息一兩天，之後用輕鬆跑暖回來，不要急著補課。';
    $('ask').textContent = '隔天早上，你下樓梯時腿還很重，但今天排了強度課。怎麼辦？'; $('ans').textContent = reply();
  };
  $('feel').innerHTML = FEEL.map((t, i) => `<option value="${i + 1}">${i + 1} 分：${t}</option>`).join('');
  $('mins').value = C.me.lastMin || 30; $('feel').value = C.me.lastFeel || 4;
  const keep = () => { C.save({ lastMin: +$('mins').value, lastFeel: +$('feel').value }); mine(); };
  $('mins').oninput = () => { const a = $('mins'), ok = a.value !== '' && a.checkValidity(); a.setAttribute('aria-invalid', !ok); $('err').textContent = ok ? '' : '請填 5 到 300 的整數。'; if (ok) { keep(); } };
  $('feel').onchange = () => { if ($('mins').value && $('mins').checkValidity()) keep(); };
  C.options($('opts'), OPTS, [1, 2, 0]);
  $('opts').onclick = e => { const b = e.target.closest('button'); if (!b) return; pick = +b.dataset.i; [...$('opts').children].forEach(x => x.setAttribute('aria-pressed', x === b)); $('ans').textContent = reply(); };
  C.demo({ lastMin: '這趟跑步' }, keep); mine(); C.map($('chap'), 4);
})();
