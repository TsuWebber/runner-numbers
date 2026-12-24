(() => {
  const $ = id => document.getElementById(id), M = window.Model, S = window.Scene, C = window.Common, Z = M.ZONES;
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const P = [.06, .2, .35, .49, .62, .76], LEFT = [10, 10, 8, 7, 6, 5, 0], WARM = 85, FRIEND = { max: 198, hr: 150 };
  const caps = [...document.querySelectorAll('.cap')], clamp = v => Math.min(1, Math.max(0, v)), ease = v => v * v * (3 - 2 * v);
  const roof = () => C.bpm(1);
  // 某個最大心率下，這個心率在幾樓：0 是休息區，6 是超過天花板
  const floorOf = (hr, max) => hr > max ? 6 : Z.filter(z => hr >= Math.round(max * z.from)).length;
  const mix = (c, a) => c.map((v, i) => Math.round(v * a + [11, 27, 28][i] * (1 - a)));
  const FEEL = ['', '跑得動，還能唱歌', '今天天氣真好，跑完要不要吃早餐？', '天氣…真好…', '等…一下…', '呼…呼…'];
  // 每一格的畫面淡入多少：手錶特寫、大樓、兩棟並排、20 分鐘、快走、戶外
  const look = { watch: 0, grow: 0, duo: 0, plan: 0, walk: 0, out: 0 }, WANT = [{}, { watch: 1 }, { grow: 1 }, { grow: 1, duo: 1 }, { plan: 1 }, { walk: 1, out: 1 }, { grow: 1, out: 1 }];
  let hr = 58, max = 185, shown = -1, last = 0, mark = '', W = 0, H = 0, wide = true, lab = { hr: FRIEND.hr, touched: false };

  const progress = () => { const r = $('story').getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
  const set = (el, t) => { if (el.textContent !== t) el.textContent = t; };

  // 一棟樓：高度與最大心率成正比，兩棟共用同一把尺，所以同一個心率一定同高
  const tower = (x, w, m, at, sign, grow, k, base, ghosts) => {
    const y = v => base - (v - 50) * k * grow, shaft = wide ? 76 : 62, now = floorOf(at, m), T = (tx, ty, t, o) => `<text x="${tx}" y="${ty}" ${o}>${t}</text>`;
    let s = `<rect x="${x - 6}" y="${y(m) - 6}" width="${w + 12}" height="${base - y(m) + 6}" rx="4" fill="#0b1b1c"/>`;
    const top = Math.round(m * .5), lh = base - y(top);
    s += `<rect x="${x}" y="${y(top) + 2}" width="${w - shaft}" height="${Math.max(0, lh - 2)}" fill="${now ? '#3a5054' : '#f3e3b0'}"/>`;
    if (grow > .9) s += T(x + 12, y(top) + lh / 2 + 6, '休息區', `font-size="${wide ? 17 : 14}" font-weight="700" fill="${now ? '#fff' : '#0b1b1c'}"`);
    Z.forEach(z => {
      const a = y(m * z.from), b = y(m * (z.from + .1)), h = a - b, on = z.n === now, fs = Math.min(wide ? 19 : w < 180 ? 14 : 15, h * .62), col = on ? '#0b1b1c' : '#fff';
      s += `<rect x="${x}" y="${b + 2}" width="${w - shaft}" height="${Math.max(0, h - 3)}" fill="rgb(${on ? z.color : mix(z.color, .4)})"/>`;
      if (grow > .9) s += T(x + 12, b + h / 2 + fs * .36, `${z.n} 樓${w < 180 ? ' ' : '　'}${z.name}`, `font-size="${fs}" font-weight="700" fill="${col}"`) + (w - shaft > 215 ? T(x + w - shaft - 12, b + h / 2 + fs * .36, `${Math.round(m * z.from)}–${Math.round(m * (z.from + .1))}`, `font-size="${fs}" font-weight="600" text-anchor="end" fill="${col}"`) : '');
    });
    const cx = x + w - shaft / 2;
    s += `<path d="M${cx} ${y(m) + 4}V${base - 4}" stroke="#5e7779" stroke-width="3"/>`;
    if (grow > .9) {
      (ghosts || []).forEach(([v, t]) => { s += `<path d="M${cx - 30} ${y(v)}H${x + w + 12}" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/>` + T(x + w + (wide ? 18 : 15), y(v) + 5, t, `font-size="${wide ? 17 : 13}" font-weight="700" fill="#fff"`); });
      const cy = Math.max(y(m) + 10, Math.min(base - 14, y(at)));
      s += `<rect x="${cx - 31}" y="${cy - 15}" width="62" height="30" rx="15" fill="#fff"/><path transform="translate(${cx - 18} ${cy}) scale(.62)" d="M0 9C-14 0-12-10-6-10C-3-10-1-8 0-6C1-8 3-10 6-10C12-10 14 0 0 9Z" fill="#c4124f"/>` + T(cx + 9, cy + 7, Math.round(at), 'font-size="20" font-weight="700" text-anchor="middle" fill="#0b1b1c"');
    }
    if (grow > .15) s += T(x, y(m) - 16, sign, `font-size="${wide ? 20 : 15}" font-weight="700" fill="#fff"`);
    return s;
  };

  const T = (x, y, t, o) => `<text x="${x}" y="${y}" ${o}>${t}</text>`, HEART = 'M0 9C-14 0-12-10-6-10C-3-10-1-8 0-6C1-8 3-10 6-10C12-10 14 0 0 9Z';
  // 手腕特寫：手在左、手肘在右。w 從 0（鬆、壓在腕骨上）到 1（移到腕骨後面、貼緊）
  const wrist = w => {
    const s = wide ? Math.min(1.5, W * .5 / 400, (H - 200) / 260) : Math.min(1.1, (W - 24) / 330, H * .4 / 200), x = 118 + 92 * w, gap = 13 * (1 - w), ok = w > .85;
    return `<g transform="translate(${wide ? W * .46 : 14} ${wide ? H * .55 : H * .76}) scale(${s})">
      <path d="M96-40C150-46 260-58 420-62H${W / s + 40}V62H420C260 58 150 46 96 40Z" fill="#cf8558"/>
      <path d="M104-42C70-54 34-50 14-34C-6-18-6 24 12 36C34 52 74 52 104 42Z" fill="#cf8558"/><path d="M2-14H40M0 4H42M6 22H42" stroke="#a9653f" stroke-width="4" stroke-linecap="round"/><path d="M96-40C78-66 48-74 30-62C22-56 28-46 40-44" fill="#cf8558" stroke="#a9653f" stroke-width="3"/>
      <circle cx="122" cy="-24" r="15" fill="#e2a27a" stroke="#fff" stroke-width="2.5" stroke-dasharray="4 4"/><path d="M122-42V-82" stroke="#fff" stroke-width="2.5"/>${T(122, -90, '腕骨', 'font-size="17" font-weight="700" text-anchor="middle" fill="#fff"')}
      <g transform="translate(${x} 0) rotate(${7 * (1 - w)})"><rect x="-23" y="${-54 - gap}" width="46" height="${108 + gap * 2}" rx="12" fill="#0b1b1c"/><rect x="-42" y="-42" width="84" height="84" rx="24" fill="#0b1b1c" stroke="#fff" stroke-width="3"/>
        ${ok ? `<path transform="translate(-20 0)" d="${HEART}" fill="#ff5d85"/>` + T(12, 10, '58', 'font-size="30" font-weight="700" text-anchor="middle" fill="#fff"') : T(0, 9, '– –', 'font-size="28" font-weight="700" text-anchor="middle" fill="#ffc94d"')}</g>
      ${T(x, 92, ok ? '貼緊，讀得準' : '太鬆，讀不準', `font-size="18" font-weight="700" text-anchor="middle" fill="${ok ? '#dcf763' : '#ffc94d'}"`)}</g>`;
  };
  // 20 分鐘：跑累了就走，t 是走到第幾分鐘
  const plan = t => {
    const L = wide ? W * .44 : 20, len = wide ? W * .34 : W - 140, base = H - 104, u = len / 20, tall = wide ? 150 : Math.min(120, H * .2);
    let s = T(L, base - tall - 16, '今天的 20 分鐘（示意）', `font-size="${wide ? 20 : 15}" font-weight="700" fill="#fff"`);
    for (let i = 0, m = 0; i < 8; i++) {
      const run = i % 2 === 0, d = run ? 3 : 2, h = run ? tall : tall * .5, on = clamp((t - m) / d), x = L + m * u;
      s += `<rect x="${x + 1}" y="${base - h}" width="${d * u - 3}" height="${h}" rx="5" fill="#fff" opacity=".22"/><rect x="${x + 1}" y="${base - h}" width="${Math.max(0, (d * u - 3) * on)}" height="${h}" rx="5" fill="${run ? '#dcf763' : '#8fc6ff'}"/>` + T(x + d * u / 2, base - 10, run ? '跑' : '走', `font-size="${wide ? 18 : 14}" font-weight="700" text-anchor="middle" fill="${on > .6 ? '#0b1b1c' : '#fff'}"`);
      m += d;
    }
    return s + [0, 10, 20].map(m => T(L + m * u, base + 24, m === 20 ? '20 分' : m, `font-size="${wide ? 17 : 14}" font-weight="700" text-anchor="${m ? m === 20 ? 'end' : 'middle' : 'start'}" fill="#fff"`)).join('');
  };
  const walk = (v, min) => {
    const x = wide ? W * .46 : 24, y = wide ? H * .56 : H - 170, f = wide ? 120 : 76;
    return T(x, y - f * .92, min >= 5 ? '快走滿 5 分鐘' : `快走第 ${Math.floor(min) + 1} 分鐘`, `font-size="${wide ? 22 : 16}" font-weight="700" fill="#fff"`) + `<path transform="translate(${x + f * .24} ${y - f * .34}) scale(${f / 46})" d="${HEART}" fill="#ff5d85"/>` + T(x + f * .62, y, Math.round(v), `font-size="${f}" font-weight="700" fill="#fff"`);
  };
  // 玄關：門在主角後面，長椅上放著鞋
  const room = (x, s, bench) => {
    const g = H - 46, w = 150 * s, h = 285 * s;
    return `<rect x="${x - w / 2 - 6}" y="${g - h - 6}" width="${w + 12}" height="${h + 6}" fill="#173f63"/><rect x="${x - w / 2}" y="${g - h}" width="${w}" height="${h}" fill="#f3e3b0"/><path d="M${x - w * .34} ${g - h * .9}h${w * .68}v${h * .34}h${-w * .68}Z M${x - w * .34} ${g - h * .46}h${w * .68}v${h * .36}h${-w * .68}Z" fill="none" stroke="#cdb878" stroke-width="3"/><circle cx="${x - w * .4}" cy="${g - h * .5}" r="${5 * s + 1}" fill="#0b1b1c"/>`
      + `<g opacity="${bench}" transform="translate(${wide ? W * .46 : 24} ${g}) scale(${wide ? 1.5 : 1})"><path d="M0-34H130M14-34V0M116-34V0" stroke="#173f63" stroke-width="10" stroke-linecap="round" fill="none"/>${[24, 72].map(a => `<path d="M${a}-40V-60C${a + 8}-56 ${a + 14}-56 ${a + 18}-60C${a + 24}-50 ${a + 38}-50 ${a + 38}-40Z" fill="#fff"/><path d="M${a}-41H${a + 38}" stroke="#dcf763" stroke-width="4"/>`).join('')}</g>`;
  };

  const draw = (k, part, max, hr, mine) => {
    const { grow, duo, out } = look, base = H - 58, top = wide ? 100 : Math.min(H * .47, 350), k1 = (base - top) / (Math.max(212, max) - 50), X = wide ? W * .88 : W - 58, S1 = wide ? Math.min(1.5, H / 520) : Math.min(.85, H / 1000);
    const layer = (o, f) => o > .01 ? `<g opacity="${o.toFixed(3)}">${f()}</g>` : '';
    let s = layer(out, () => { let c = ''; for (let i = 0; i < Math.ceil(W / 90); i++) { const h = (wide ? 90 : 50) + (i * 47 % 5) * (wide ? 26 : 13); c += `<rect x="${i * 90}" y="${base - h}" width="86" height="${h}" fill="#1f4569"/>`; } return c; });
    s += layer((1 - out) * (1 - look.watch) * (1 - duo), () => room(X, S1, k === 0 ? 1 : 0)) + `<rect y="${base}" width="${W}" height="60" fill="#0b1b1c"/>`;
    s += layer(look.watch, () => wrist(k === 1 ? ease(clamp(part * 1.5 - .25)) : k > 1 ? 1 : 0)) + layer(look.plan, () => plan(k === 4 ? part * 1.25 * 20 : k > 4 ? 20 : 0)) + layer(look.walk, () => walk(hr, k === 5 ? part * 5 : k > 5 ? 5 : 0));
    const gap = wide ? 64 : 22, L = wide ? W * .43 : 20, one = wide ? Math.min(350, W * .27) : W - 146, two = wide ? Math.min(310, W * .235) : (W - 40 - gap) / 2, w = one + (two - one) * duo;
    if (grow > .01) s += tower(L, w, max, hr, duo > .5 ? `${C.name} 35 歲：${max}` : `${mine ? '你的' : `${C.name}的`}最大心率 ${Math.round(max)}`, grow, k1, base);
    if (duo > .02) {
      const x2 = L + two + gap; s += `<g opacity="${duo}">` + tower(x2, two, FRIEND.max, FRIEND.hr, `阿哲 22 歲：${FRIEND.max}`, 1, k1, base) + `<path d="M${L + two - (wide ? 7 : 0)} ${base - (FRIEND.hr - 50) * k1}H${x2 + 6}" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 6"/></g>`;
    }
    $('tower').innerHTML = s;
  };

  const tip = () => {
    const m = roof(), f = floorOf(lab.hr, m), a = C.bpm(.6), b = C.bpm(.7);
    if (!lab.touched) return FRIEND.hr > m ? '阿哲的 150 比你的天花板還高。調整心率，找到能聊天的那一層。' : `阿哲的 150，在你的大樓是 ${f} 樓。調整${C.me.max ? '' : '年齡和'}心率，找到能聊天的那一層。`;
    return ['還在休息區，身體還沒動起來。再往上一點。', '一樓像快走，適合暖身。再往上一層就是輕鬆跑。', `就是這裡。你的輕鬆跑是 ${a}–${b}，能一邊跑一邊聊天。`, '三樓開始有點喘，句子變短。再往下一層。', '四樓只擠得出幾個字，留給強度課。輕鬆跑要再往下兩層。', '快頂到天花板了，只撐得了一下子。輕鬆跑在二樓。'][f];
  };
  const labels = () => {
    const m = roof(); $('ageR').value = C.me.age; $('ageR').disabled = !!C.me.max; $('hrR').max = m;
    set($('ageL'), C.me.max ? `已使用你填的最大心率 ${m}（可在下方出門卡修改）` : `你的年齡：${C.me.age} 歲`);
    if (lab.touched) lab.hr = Math.min(lab.hr, m);
    $('hrR').value = Math.min(lab.hr, m); set($('hrL'), `你現在的位置：心率 ${Math.min(lab.hr, m)}`);
    const f = floorOf(Math.min(lab.hr, m), m); $('hrR').setAttribute('aria-valuetext', `心率 ${Math.min(lab.hr, m)}，${f ? f + ' 樓' + Z[f - 1].name : '休息區'}`);
    set($('tip'), tip()); set($('labT'), lab.touched && f === 2 ? '找到你的二樓了' : '算出今天的心率');
  };

  const frame = ts => {
    const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
    if (W && $('story').getBoundingClientRect().bottom > 0 && !document.hidden) {
      const p = progress(), k = P.filter(v => p >= v).length, part = i => clamp((p - P[i - 1]) / (P[i] - P[i - 1]));
      if (k !== shown) { caps.forEach((c, i) => c.classList.toggle('on', i === k)); shown = k; $('stage').classList.toggle('bare', k === 1 || k === 3); $('stage').classList.toggle('ready', k === 6); }
      const mine = k === 6, q = k > 0 && k < 6 ? part(k) : 0, f = still.matches ? 1 : 1 - Math.exp(-dt * 8), go = (v, to, e) => Math.abs(to - v) < e ? to : v + (to - v) * f;
      // 數字：58 起跳，看大樓時一路升到 150，暖身時從 58 慢慢走到 85（接第 2 段的起點）
      const wantMax = mine ? roof() : 185, wantHr = [58, 58, 58 + ease(clamp(q * 1.25)) * 92, 150, 58, 58 + q * (WARM - 58), Math.min(lab.hr, roof())][k];
      max = go(max, wantMax, .3); hr = go(hr, wantHr, .3); for (const n in look) look[n] = go(look[n], WANT[k][n] || 0, .01);
      const min = Math.ceil(LEFT[k] + ((LEFT[k + 1] ?? 0) - LEFT[k]) * q - .001); set($('left'), min > 0 ? `離起跑 ${min} 分鐘` : '可以起跑了');
      const e = hr / max, fl = floorOf(Math.round(hr), max), head = S.draw(dt, k < 5 ? 0 : k === 5 ? 1.1 : e < .5 ? 0 : 1.7 + (e - .5) * 5.5, k < 5 ? .3 : e, still.matches);
      const say = k === 0 ? '阿哲：我都跑 150，你也試試！' : wide && k === 6 ? FEEL[Math.min(5, fl)] : ''; set($('say'), say);
      if (head) { $('say').style.left = head.x - head.back * head.s + 'px'; $('say').style.top = head.y + 'px'; }
      $('mid').style.opacity = look.walk; $('dash').style.opacity = look.out;
      const m = [...Object.values(look).map(v => v.toFixed(3)), max.toFixed(1), hr.toFixed(1), q.toFixed(3), k, W, H].join(); if (m !== mark) { mark = m; draw(k, q, max, hr, mine); }
    }
    requestAnimationFrame(frame);
  };
  const fit = () => {
    W = $('view').clientWidth; H = $('view').clientHeight; if (!W) return; wide = W >= 1000; mark = '';
    $('tower').setAttribute('viewBox', `0 0 ${W} ${H}`); S.size(wide ? { x: W * .88, s: Math.min(1.5, H / 520) } : { x: W - 58, s: Math.min(.85, H / 1000) });
  };
  new ResizeObserver(fit).observe($('stage')); fit();
  $('ageR').oninput = e => { C.save({ age: +e.target.value }); $('age').value = C.me.age; sync(); };
  $('hrR').oninput = e => { lab.touched = true; lab.hr = +e.target.value; labels(); };

  // 規律：同一個心率，不同年齡在幾樓
  const AGES = [20, 35, 50, 65];
  $('grid').tHead.innerHTML = `<tr><th scope="col">心率</th>${AGES.map(a => `<th scope="col">${a} 歲</th>`).join('')}</tr>`;
  $('grid').tBodies[0].innerHTML = [170, 150, 130, 110].map(h => `<tr><th scope="row">${h}</th>${AGES.map(a => { const f = floorOf(h, 220 - a), z = Z[f - 1]; return z ? `<td style="background:rgb(${z.color})"><b>${f} 樓</b>${z.name}</td>` : '<td class="over"><b>—</b>超過天花板</td>'; }).join('')}</tr>`).join('');

  // 出門卡
  const sync = () => {
    // 還沒說能連跑 30 分鐘的人，只給 20 和 30（跟第 3 段的規則一致）
    const list = C.me.base === 1 ? [20, 30, 40, 50, 60] : [20, 30], now = Math.min(list.at(-1), C.me.mins || 20);
    $('mins').innerHTML = list.map(v => `<option value="${v}"${v === now ? ' selected' : ''}>${v} 分鐘</option>`).join('');
    $('easy').lastChild.textContent = `${C.bpm(.6)}–${C.bpm(.7)}`;
    $('cMin').textContent = `跑 ${now} 分鐘，累了就走`; $('cMax').textContent = `心率超過 ${C.bpm(.7)}，就放慢`;
    $('mine').innerHTML = Z.map(z => `<div class="${z.n === 2 ? 'on' : ''}"><span>區間 ${z.n} ${z.name}</span><b>${C.bpm(z.from)}–${C.bpm(z.from + .1)}</b></div>`).join('');
    labels();
  };
  const read = () => {
    const a = $('age'), m = $('maxhr'), okA = a.value !== '' && a.checkValidity(), okM = m.checkValidity();
    a.setAttribute('aria-invalid', !okA); m.setAttribute('aria-invalid', !okM);
    $('err').textContent = !okA ? '年齡請填 10 到 90 的整數。' : !okM ? '最大心率請填 120 到 230 的整數，不知道就留空。' : '';
    if (okA && okM) { C.save({ age: +a.value, max: +m.value || 0 }); sync(); }
  };
  $('age').value = C.me.age; $('maxhr').value = C.me.max || ''; $('age').oninput = $('maxhr').oninput = read; $('mins').onchange = () => { C.save({ mins: +$('mins').value }); sync(); };
  C.demo({ age: '年齡' }, read); sync();
  requestAnimationFrame(frame);

  // 開場的猜題：[選項, 回饋]，正解固定寫在第二個，顯示順序另外排
  C.guess([['一樣累，數字相同，強度就相同', '不一樣。強度要看 150 占自己最大心率的幾成。小安 35 歲，150 已經到區間 4，會很喘。'],
    ['比阿哲累，要換成自己的數字', '對。小安的最大心率大約 185，150 已經到區間 4。所以要先算出自己的區間。'],
    ['比阿哲輕鬆，年紀大心跳比較慢', '相反。年紀越大，最大心率通常越低，所以同樣 150，小安離上限更近，會更喘。']], [2, 0, 1]);
})();
