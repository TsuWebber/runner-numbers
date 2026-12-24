(() => {
  const $ = id => document.getElementById(id), M = window.Model, S = window.Scene, C = window.Common, Z = M.ZONES;
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const P = [.07, .24, .41, .57, .72], FRIEND = { max: 198, hr: 150 };
  const caps = [...document.querySelectorAll('.cap')], clamp = v => Math.min(1, Math.max(0, v)), ease = v => v * v * (3 - 2 * v);
  const roof = () => C.bpm(1);
  // 某個最大心率下，這個心率在幾樓：0 是休息區，6 是超過天花板
  const floorOf = (hr, max) => hr > max ? 6 : Z.filter(z => hr >= Math.round(max * z.from)).length;
  const mix = (c, a) => c.map((v, i) => Math.round(v * a + [11, 27, 28][i] * (1 - a)));
  const FEEL = ['', '跑得動，還能唱歌', '今天天氣真好，跑完要不要吃早餐？', '天氣…真好…', '等…一下…', '呼…呼…'];
  let hr = 58, max = 185, duo = 0, shown = -1, last = 0, mark = '', W = 0, H = 0, wide = true, lab = { hr: FRIEND.hr, touched: false };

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

  const draw = (grow, max, hr, k0, mine, ghosts) => {
    const base = H - 58, top = wide ? 100 : Math.min(H * .47, 350), k = (base - top) / (Math.max(212, max) - 50);
    let s = '';
    for (let i = 0; i < Math.ceil(W / 90); i++) { const h = (wide ? 90 : 50) + (i * 47 % 5) * (wide ? 26 : 13); s += `<rect x="${i * 90}" y="${base - h}" width="86" height="${h}" fill="#1f4569"/>`; }
    const gap = wide ? 64 : 22, L = wide ? W * .43 : 20, one = wide ? Math.min(350, W * .27) : W - 146, two = wide ? Math.min(310, W * .235) : (W - 40 - gap) / 2, w = one + (two - one) * duo;
    if (grow > .01) s += tower(L, w, max, hr, duo > .5 ? `${C.name} 35 歲：${max}` : `${mine ? '你的' : `${C.name}的`}最大心率 ${Math.round(max)}`, grow, k, base, ghosts);
    if (duo > .02) {
      const x2 = L + two + gap; s += `<g opacity="${duo}">` + tower(x2, two, FRIEND.max, FRIEND.hr, `阿哲 22 歲：${FRIEND.max}`, 1, k, base) + `<path d="M${L + two - (wide ? 7 : 0)} ${base - (FRIEND.hr - 50) * k}H${x2 + 6}" stroke="#fff" stroke-width="2.5" stroke-dasharray="7 6"/></g>`;
    }
    $('tower').innerHTML = s;
  };

  const tip = () => {
    const m = roof(), f = floorOf(lab.hr, m), a = C.bpm(.6), b = C.bpm(.7);
    if (!lab.touched) return FRIEND.hr > m ? '阿哲的 150，比你的天花板還高，根本不可能照抄。調整心率，找到你能輕鬆聊天的那一層。' : `${C.me.max ? '天花板用你填的最大心率。' : '先調年齡，定好天花板。'}阿哲的 150，在你的大樓是 ${f} 樓「${Z[f - 1].name}」。再調整心率，找到能輕鬆聊天的那一層。`;
    return ['還在休息區，身體還沒動起來。再往上一點。', '一樓像快走，適合暖身。再往上一層就是輕鬆跑。', `就是這裡。你的輕鬆跑是 ${a}–${b}，能一邊跑一邊聊天，也跑得久。繼續往下捲。`, '三樓開始有點喘，句子變短。再往下一層。', '四樓只擠得出幾個字，留給強度課。輕鬆跑要再往下兩層。', '快頂到天花板了，只撐得了一下子。輕鬆跑在二樓。'][f];
  };
  const labels = () => {
    const m = roof(); $('ageR').value = C.me.age; $('ageR').disabled = !!C.me.max; $('hrR').max = m;
    set($('ageL'), C.me.max ? `已使用你填的最大心率 ${m}（可在下方小抄修改）` : `你的年齡：${C.me.age} 歲`);
    if (lab.touched) lab.hr = Math.min(lab.hr, m);
    $('hrR').value = Math.min(lab.hr, m); set($('hrL'), `你現在的位置：心率 ${Math.min(lab.hr, m)}`);
    const f = floorOf(Math.min(lab.hr, m), m); $('hrR').setAttribute('aria-valuetext', `心率 ${Math.min(lab.hr, m)}，${f ? f + ' 樓' + Z[f - 1].name : '休息區'}`);
    set($('tip'), tip()); set($('labT'), lab.touched && f === 2 ? '找到你的二樓了' : '蓋出你的大樓');
  };

  const frame = ts => {
    const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
    if (W && $('story').getBoundingClientRect().bottom > 0 && !document.hidden) {
      const p = progress(), k = P.filter(v => p >= v).length, part = i => clamp((p - P[i - 1]) / (P[i] - P[i - 1]));
      if (k !== shown) { caps.forEach((c, i) => c.classList.toggle('on', i === k)); shown = k; $('stage').classList.toggle('duo', k === 3); }
      const grow = ease(clamp((p - .015) / .055)), mine = k === 5;
      const wantMax = mine ? roof() : 185, wantHr = [58, 58, 80 + ease(clamp(part(3) * 1.25)) * 98, 150, part(5) < .45 ? 161 : 147, Math.min(lab.hr, roof())][k];
      const f = still.matches ? 1 : 1 - Math.exp(-dt * 8);
      max += (wantMax - max) * f; hr += (wantHr - hr) * f; duo += ((k === 3 ? 1 : 0) - duo) * f;
      if (Math.abs(wantMax - max) < .3) max = wantMax; if (Math.abs(wantHr - hr) < .3) hr = wantHr; if (Math.abs((k === 3 ? 1 : 0) - duo) < .01) duo = k === 3 ? 1 : 0;
      const e = hr / max, fl = floorOf(Math.round(hr), max), head = S.draw(dt, e < .5 ? 0 : 1.7 + (e - .5) * 5.5, e, still.matches);
      const say = k === 0 ? '阿哲：我都用 150 跑，你也試試！' : wide && k !== 3 && k > 1 ? FEEL[Math.min(5, fl)] : ''; set($('say'), say);
      if (head) { $('say').style.left = head.x - head.back * head.s + 'px'; $('say').style.top = head.y + 'px'; }
      const m = [grow.toFixed(3), max.toFixed(1), hr.toFixed(1), duo.toFixed(2), k, W, H].join(); if (m !== mark) { mark = m; draw(grow, max, hr, k, mine, k === 4 ? [[161, '練習前'], [147, '練習後']] : null); }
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
  $('skip').onclick = () => { const s = $('story'); scrollTo({ top: s.offsetTop + (s.offsetHeight - innerHeight) * .85 }); };

  // 規律：同一個心率，不同年齡在幾樓
  const AGES = [20, 35, 50, 65];
  $('grid').tHead.innerHTML = `<tr><th scope="col">心率</th>${AGES.map(a => `<th scope="col">${a} 歲</th>`).join('')}</tr>`;
  $('grid').tBodies[0].innerHTML = [170, 150, 130, 110].map(h => `<tr><th scope="row">${h}</th>${AGES.map(a => { const f = floorOf(h, 220 - a), z = Z[f - 1]; return z ? `<td style="background:rgb(${z.color})"><b>${f} 樓</b>${z.name}</td>` : '<td class="over"><b>—</b>超過天花板</td>'; }).join('')}</tr>`).join('');

  // 出門小抄
  const OPTS = ['好，一起用 150 跑', '各看各的心率，我照自己的數字跑', '那我不看心率了，跟著你的速度'];
  let pick = -1, kind = 0;
  const reply = () => {
    const f = floorOf(FRIEND.hr, roof()), r = `${C.bpm(.6)}–${C.bpm(.7)}`;
    return [f === 6 ? '150 比你的最大心率還高，照抄不了。' : f <= 2 ? `你的天花板比較高，150 剛好也在 ${f} 樓，這次可以。不過要記得，換一個人就不一定了。` : `150 在你的大樓是 ${f} 樓「${Z[f - 1].name}」，已經不是輕鬆跑。你的輕鬆跑是 ${r}。`,
      `對。你停在 ${r}，阿哲跑阿哲的。兩個人都在自己的二樓，才是真的一起輕鬆跑。`,
      `跟著別人的速度，很容易不知不覺超速。看自己的 ${r}，或用「能不能講完整句話」來判斷。`][pick] || '';
  };
  const sync = () => {
    const [lo, hi] = kind ? [.8, .9] : [.6, .7];
    $('easy').firstChild.textContent = kind ? '今天快的那幾段，心率到' : '今天的心率，停在'; $('easy').lastChild.textContent = `${C.bpm(lo)}–${C.bpm(hi)}`;
    $('todo').textContent = kind ? `先慢跑熱身，快的那幾段才上四樓，中間慢跑或走路，降到 ${C.bpm(.7)} 左右再跑下一段。剛開始跑的人，先練到能連續慢跑 30 分鐘再排強度課。` : `超過 ${C.bpm(.7)} 就放慢，想用走的也可以。跑完應該還有力氣聊天。`;
    [...$('kind').children].forEach((b, i) => b.setAttribute('aria-pressed', i === kind));
    $('mine').innerHTML = Z.map(z => `<div class="${z.n === (kind ? 4 : 2) ? 'on' : ''}"><span>區間 ${z.n} ${z.name}</span><b>${C.bpm(z.from)}–${C.bpm(z.from + .1)}</b></div>`).join('');
    $('ask').textContent = '你今天想輕鬆跑。阿哲又傳訊息：「一起用 150 跑！」你怎麼回？';
    $('ans').textContent = reply(); labels();
  };
  const read = () => {
    const a = $('age'), m = $('maxhr'), okA = a.value !== '' && a.checkValidity(), okM = m.checkValidity();
    a.setAttribute('aria-invalid', !okA); m.setAttribute('aria-invalid', !okM);
    $('err').textContent = !okA ? '年齡請填 10 到 90 的整數。' : !okM ? '最大心率請填 120 到 230 的整數，不知道就留空。' : '';
    if (okA && okM) { C.save({ age: +a.value, max: +m.value || 0 }); sync(); }
  };
  $('age').value = C.me.age; $('maxhr').value = C.me.max || ''; $('age').oninput = $('maxhr').oninput = read;
  $('kind').onclick = e => { const b = e.target.closest('button'); if (b) { kind = +b.dataset.k; sync(); } };
  C.options($('opts'), OPTS, [0, 2, 1]);
  $('opts').onclick = e => { const b = e.target.closest('button'); if (!b) return; pick = +b.dataset.i; [...$('opts').children].forEach(x => x.setAttribute('aria-pressed', x === b)); $('ans').textContent = reply(); };
  C.demo({ age: '年齡' }, read); sync(); C.map($('chap'), 0);
  requestAnimationFrame(frame);

  // 開場的猜題：[選項, 回饋]，正解固定寫在第二個，顯示順序另外排
  C.guess([['一樣累，數字相同，強度就相同', '不一樣。強度要看 150 占自己最大心率的幾成。小安 35 歲，150 已經到區間 4，會很喘。'],
    ['比阿哲累，要換成自己的數字', '對。小安的最大心率大約 185，150 已經到區間 4。所以要先算出自己的區間。'],
    ['比阿哲輕鬆，年紀大心跳比較慢', '相反。年紀越大，最大心率通常越低，所以同樣 150，小安離上限更近，會更喘。']], [2, 0, 1]);
})();
