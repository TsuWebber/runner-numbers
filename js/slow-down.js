(() => {
  const $ = id => document.getElementById(id), M = window.Model, S = window.Scene, C = window.Common, P3 = window.Plan;
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const DAYS = ['一', '二', '三', '四', '五', '六', '日'], TYPE = ['休息', '輕鬆', '強度'];
  const P = [.07, .22, .37, .52, .7], SEC = 7; // 各畫面的捲動位置；快轉四週花幾秒
  const caps = [...document.querySelectorAll('.cap')], clamp = v => Math.min(1, Math.max(0, v)), ease = v => v * v * (3 - 2 * v);
  let week = [0, 2, 0, 2, 0, 2, 2], res = null, day = 0, going = false, seen = false;
  let shown = -1, last = 0, mark = '', cw = 0, ch = 0, hard = 0, grow = 0, thigh = null;

  const progress = () => { const r = $('story').getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
  const set = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  const hud = a => { const h = a.map(([k, v, s]) => `<div><span>${k}</span><b>${v}</b><small>${s}</small></div>`).join(''); if ($('hud').dataset.h !== h) { $('hud').dataset.h = h; $('hud').innerHTML = h; } };
  const level = f => f > P3.TIRED ? '很高' : f > 42 ? '中等' : '低';

  const verdict = r => {
    const h = week.filter(x => x === 2).length, e = week.filter(x => x === 1).length;
    if (!r.runs) return '四週都在休息，身體沒有收到要變強的訊號。';
    if (r.fail) return `有 ${r.fail} 次強度課跑不完。還沒恢復又來一次，累了四週，進步卻有限。把其中幾次換成輕鬆跑試試。`;
    if (r.heavy) return `有 ${r.heavy} 次輕鬆跑，腳重得一點也不輕鬆。留幾天休息，身體才有時間變強。`;
    if (h + e <= 2) return `每次都跑完了，但一週 ${h + e} 次，刺激有點少。加一次輕鬆跑看看。`;
    if (!h) return '全部跑完，而且穩定進步。這對剛開始跑的人已經很好。想再多一點，把其中一次換成強度。';
    if (h > 1) return `都跑完了，不過一週 ${h} 次強度很接近極限，沒睡好或工作忙就會垮。留一次就好，其他換成輕鬆跑。`;
    return '找到了。大部分輕鬆，留一次強度，每次都跑得完，進步也比全排強度多。繼續往下捲，比較不同排法。';
  };
  const tip = () => going ? `第 ${Math.min(4, Math.floor(day / 7) + 1)} 週，照你排的課表跑⋯` : res ? verdict(res) : `${C.name}很有鬥志，把四次都排成強度。先按「快轉四週」看看會怎樣，再點日子改成輕鬆或休息。`;
  const drawWeek = () => { $('week').innerHTML = week.map((t, i) => `<button class="t${t}" data-i="${i}" ${going ? 'disabled' : ''} aria-label="星期${DAYS[i]}，${TYPE[t]}"><span>${DAYS[i]}</span>${TYPE[t][0]}</button>`).join(''); };
  const start = () => { res = P3.simulate(week); day = 0; going = true; seen = true; drawWeek(); $('run').disabled = true; };
  const finish = () => { going = false; day = 28; drawWeek(); $('run').disabled = false; };

  // 下方圖表：故事時畫能量來源，操作時畫四週的課表與疲勞
  const T = (x, y, t, o = '') => `<text x="${x}" y="${y}" font-size="15" fill="#fff" ${o}>${t}</text>`;
  const energy = h => {
    const L = cw < 760 ? 20 : cw * .05, w = cw - 2 * L, y = ch * .38, bh = Math.min(52, ch * .32), full = w * .62, a = full * (.62 + .38 * h), n = w * .3 * h;
    $('chart').innerHTML = T(L, y - 14, '能量從哪裡來', 'font-weight="700"') + `<rect x="${L}" y="${y}" width="${a}" height="${bh}" rx="6" fill="#8df5ee"/><rect x="${L + a + 4}" y="${y}" width="${n}" height="${bh}" rx="6" fill="#e9b7ff"/>`
      + T(L + 14, y + bh / 2 + 6, '有氧', 'font-weight="700" style="fill:#17030a;font-size:18px"') + (h > .5 ? T(L + a + 18, y + bh / 2 + 6, '無氧', 'font-weight="700" style="fill:#17030a;font-size:18px"') : '')
      + T(L, y + bh + 26, h > .5 ? '總需求變大，有氧快到上限，無氧補上來' : '需求不高，幾乎都靠有氧');
  };
  const four = (r, d) => {
    const L = cw < 760 ? 12 : cw * .05, R = cw < 760 ? 12 : 120, w = (cw - L - R) / 28, base = ch - 30, top = 14, y = v => base - v / 82 * (base - top);
    let s = '';
    for (let i = 0; i < 28; i++) {
      const t = week[i % 7], x = L + i * w + 1.5, h = [0, .24, .5][t] * (base - top), done = r && i < d, q = done ? r.days[i] : null, c = ['', '#6db6f7', '#ffa341'][t];
      if (i % 7 === 0) s += T(L + i * w, ch - 9, cw < 760 ? `${i / 7 + 1}週` : `第 ${i / 7 + 1} 週`);
      if (!t) continue;
      s += q && q.state === 'fail' ? `<rect x="${x + 1}" y="${base - h}" width="${w - 5}" height="${h}" fill="none" stroke="#ff8fa3" stroke-width="2" stroke-dasharray="4 3"/>` : `<rect x="${x}" y="${base - h}" width="${w - 3}" height="${h}" rx="2" fill="${c}" opacity="${done ? (q.state === 'heavy' ? .55 : 1) : .28}"/>`;
    }
    s += `<path d="M${L} ${base}H${cw - R}" stroke="#fff" opacity=".4"/><path d="M${L} ${y(P3.TIRED)}H${cw - R}" stroke="#fff" stroke-dasharray="3 6" opacity=".7"/>` + (cw < 760 ? T(L, y(P3.TIRED) + 17, '太累') : T(cw - R + 10, y(P3.TIRED) + 5, '太累'));
    if (r && d >= 1) {
      const pts = r.days.slice(0, Math.floor(d)).map((q, i) => [L + (i + .5) * w, y(q.fatigue)]), e = pts[pts.length - 1];
      s += `<path d="M${pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="#fff" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${e[0]}" cy="${e[1]}" r="6" fill="#fff"/>` + (cw < 760 ? '' : T(cw - R + 10, Math.max(16, y(0) - 8), '線：疲勞'));
    }
    $('chart').innerHTML = s;
  };

  const frame = ts => {
    const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
    if ($('story').getBoundingClientRect().bottom > 0 && !document.hidden) {
      const p = progress(), k = P.filter(v => p >= v).length;
      if (k !== shown) { caps.forEach((c, i) => c.classList.toggle('on', i === k)); shown = k; mark = ''; }
      const lens = ease(clamp((p - .015) / .055)), inside = lens > .55;
      if (lens < 1) { const h = S.draw(dt, 1000 / P3.BASE, .69, still.matches); if (h) thigh = h; }
      if (thigh) {
        $('scene').style.visibility = lens >= 1 ? 'hidden' : ''; $('scene').style.transformOrigin = `${thigh.x}px ${thigh.thigh}px`; $('scene').style.transform = `scale(${1 + lens * 3})`;
        $('muscle').style.clipPath = lens >= 1 ? 'none' : `circle(${lens * Math.hypot(innerWidth, innerHeight)}px at ${thigh.x}px ${thigh.thigh}px)`;
      }
      $('stage').classList.toggle('in', inside); $('stage').classList.toggle('zoom', lens > .1 && lens < .95);

      if (going && k === 5) { day += dt * 28 / SEC; if (day >= 28) finish(); }
      const q = res && res.days[Math.min(27, Math.floor(day))], today = going && q ? q.type : 0;
      const wk = clamp((p - P[3]) / (P[4] - P[3]) * 1.15);
      const wantHard = k === 3 ? 1 : k === 5 && today === 2 ? 1 : 0, wantGrow = k === 4 ? wk : k === 5 ? (q && day > 0 ? clamp((q.body + q.speed) / 34) : 0) : 0;
      const follow = still.matches ? 1 : 1 - Math.exp(-dt * 6);
      hard += (wantHard - hard) * follow; grow += (wantGrow - grow) * (k === 4 ? 1 : follow);
      if (lens > 0) Muscle.draw(dt, grow, hard, k === 2 ? ['送氧氣進來', '用氧氣產生能量'] : k === 4 ? ['越來越密', '越來越多'] : null, still.matches);

      if (k === 2 || k === 1) hud([['配速', M.mmss(P3.BASE), '每公里'], ['心率', '128', '每分鐘']]);
      else if (k === 3) hud([['配速', '5:00', '每公里'], ['心率', '180', '每分鐘']]);
      else if (k === 4) hud([['持續跑了', Math.round(wk * 8) + ' 週', '每週都有跑']]);
      else if (k === 5) hud([[res && !going ? '四週最高疲勞' : '疲勞', q && day > 0 ? level(going ? q.fatigue : res.peak) : '低', '越高越跑不動'], ['心率 128 的配速', M.mmss(P3.BASE - (q && day > 0 ? (q.body + q.speed) * .6 : 0)), '原本 8:45']]);
      else hud([]);
      if (k === 5) { set($('tip'), tip()); set($('labT'), going ? '四週快轉中' : res ? `四週後，快了 ${res.gain} 秒` : `幫${C.name}排一週`); }
      const m = k === 5 ? ['w', week.join(''), Math.floor(day), !!res, cw, ch].join() : ['e', Math.round(hard * 60), cw, ch].join();
      if (m !== mark) { mark = m; k === 5 ? four(res, day) : energy(hard); }
    }
    requestAnimationFrame(frame);
  };
  const fit = () => { S.size(); Muscle.size(); cw = $('chart').clientWidth; ch = $('chart').clientHeight; mark = ''; };
  new ResizeObserver(fit).observe($('stage')); fit(); drawWeek();
  $('week').onclick = e => { const b = e.target.closest('button'); if (!b || going) return; const i = +b.dataset.i; week[i] = (week[i] + 1) % 3; res = null; day = 0; drawWeek(); $('week').children[i].focus(); };
  $('run').onclick = start;
  $('skip').onclick = () => { const s = $('story'); scrollTo({ top: s.offsetTop + (s.offsetHeight - innerHeight) * .8 }); };
  requestAnimationFrame(frame);

  $('plans').innerHTML = [['四次都強度', [0, 2, 0, 2, 0, 2, 2]], ['一週只跑一次', [0, 0, 0, 0, 0, 1, 0]], ['四次都輕鬆', [0, 1, 0, 1, 0, 1, 1]], ['三次輕鬆，一次強度', [0, 1, 0, 2, 0, 1, 1]]].map(([t, w]) => {
    const r = P3.simulate(w);
    return `<div class="plan"><div><h3>${t}</h3><div class="dots">${w.map(x => `<i class="t${x}"></i>`).join('')}</div></div><div class="cells" aria-hidden="true">${r.days.map(d => `<i class="t${d.type} ${d.state}"></i>`).join('')}</div><div><b>快 ${r.gain} 秒</b><small>${r.fail ? `${r.runs} 次中有 ${r.fail} 次跑不完` : `${r.runs} 次全部跑完`}</small></div></div>`;
  }).join('');

  // 讀者的一週
  const PICK = { 2: [2, 5], 3: [1, 3, 5], 4: [1, 3, 5, 6], 5: [0, 1, 3, 5, 6] };
  const OPTS = ['下次每趟都跑快一點，才有效', '照計畫，維持輕鬆', '這週再多加一次強度課'];
  let pick = -1, my = {};
  const reply = () => [
    `這樣就變成每趟都中等累，最難恢復，也最難持續。把心率留在 ${my.lo}–${my.hi}，輕鬆本來就是目的。`,
    `對。跑完覺得還能再跑，正是輕鬆跑該有的感覺。連續兩三週都這樣，再把每次多加五分鐘。`,
    my.hard ? '你這週已經有一次強度了，再加一次，恢復的時間就不夠。想多練，先加輕鬆跑的時間。' : '先不急。等你能連續慢跑 30 分鐘，再加第一次強度課。想多練，先把輕鬆跑加長五分鐘。'][pick] || '';
  const mine = () => {
    const can = $('base').value === '1', n = can ? +$('days').value : Math.min(3, +$('days').value), min = can ? +$('mins').value : Math.min(30, +$('mins').value), cut = n < +$('days').value || min < +$('mins').value, hardOk = can && n >= 3, w = Array(7).fill(0);
    PICK[n].forEach(i => w[i] = 1); if (hardOk) w[3] = 2;
    my = { lo: C.bpm(.6), hi: C.bpm(.7), hard: hardOk };
    $('mine').innerHTML = w.map((t, i) => `<div class="t${t}"><span>週${DAYS[i]}</span><b>${TYPE[t]}</b>${t ? `<span>${min} 分</span>` : ''}</div>`).join('');
    const easy = (n - hardOk) * min;
    $('sum').textContent = `輕鬆跑共 ${easy} 分鐘，心率維持 ${my.lo}–${my.hi}。` + (hardOk ? `強度課 ${min} 分鐘裡，先慢跑熱身，中間跑幾段一到兩分鐘的快跑，心率到 ${C.bpm(.8)}–${C.bpm(.9)}，其餘都慢跑。` : can ? '一週兩天，兩次都輕鬆就好；有第三天再加強度。' : (cut ? '還不能連跑 30 分鐘時，先從一週最多 3 天、每次最多 30 分鐘開始，中間各休一天。' : '') + '每次都跑一段、走一段，喘了就走。等能連續慢跑 30 分鐘，再加天數或強度。');
    $('ask').textContent = `你照這個計畫跑了第二次，心率 ${C.bpm(.66)}，跑完覺得好像沒運動到。接下來呢？`;
    $('ans').textContent = reply();
  };
  const keep = () => { C.save({ days: +$('days').value, mins: +$('mins').value, base: +$('base').value }); mine(); };
  $('age').value = C.me.age;
  ['days', 'mins', 'base'].forEach(i => { if (C.me[i] !== undefined) $(i).value = C.me[i]; $(i).onchange = keep; });
  $('age').oninput = () => { const a = $('age'), ok = a.value !== '' && a.checkValidity(); a.setAttribute('aria-invalid', !ok); $('err').textContent = ok ? '' : '年齡請填 10 到 90 的整數。'; if (ok) { C.save({ age: +a.value }); mine(); } };
  C.options($('opts'), OPTS, [2, 1, 0]);
  $('opts').onclick = e => { const b = e.target.closest('button'); if (!b) return; pick = +b.dataset.i; [...$('opts').children].forEach(x => x.setAttribute('aria-pressed', x === b)); $('ans').textContent = reply(); };
  C.demo({ days: '跑步天數', age: '年齡' }, () => { if ($('age').checkValidity() && $('age').value) C.save({ age: +$('age').value }); keep(); });
  mine();
  C.map($('chap'), 2);
  window.__ch3 = () => ({ week, res, day, going });

  // 開場的猜題：[選項, 回饋]，正解固定寫在第二個，顯示順序另外排
  C.guess([['每次都跑快一點，才有效果', '每次都快，身體來不及恢復，一週跑不了幾次。大部分輕鬆跑，才能常常跑。'],
    ['大部分輕鬆跑，一週一次強度課', '對。輕鬆跑可以常常做，耐力是這樣累積的。強度課一週一次就夠。'],
    ['全部都慢慢跑，快跑沒有用', '快跑也有用，只是很累，一週做不了幾次。能連續慢跑 30 分鐘後，再加一次就好。']], [0, 2, 1]);
})();
