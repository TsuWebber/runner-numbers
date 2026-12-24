(() => {
  const $ = id => document.getElementById(id), C = window.Common, G = window.Progress;
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const P = [.05, .19, .33, .46, .57, .7, .83], END = 3.72, NEAR = 2.9, LAB = 7;
  const caps = [...document.querySelectorAll('.cap')], clamp = v => Math.min(1, Math.max(0, v));
  const DAYS = [[.05, -.04, -.01], [-.05, .06, -.01], [0, -.05, .05], [-.1, .08, .02]]; // 每次跑步離平均多遠（公里）
  const mmss = s => { s = Math.round(s); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const km = v => String(+v.toFixed(1));
  let grow = .1, shownGrow = .1, zoom = 0, dot = 0, cut = false, shown = -1, mark = '', W = 0, H = 0, wide = true, box = null, last = 0;

  const progress = () => { const r = $('story').getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
  const set = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  const hud = a => { const h = a.map(([k, v, s]) => `<div><span>${k}</span><b>${v}</b><small>${s}</small></div>`).join(''); if ($('hud').dataset.h !== h) { $('hud').dataset.h = h; $('hud').innerHTML = h; } };

  // 跑步的小安：腳底在 (x, y)，h 是身高；step 決定腿的位置，累了會往前彎
  const runner = (x, y, h, step, tired) => {
    const s = h / 100, a = Math.sin(step) * 26, lean = 6 + tired * 26;
    return `<g transform="translate(${x} ${y}) scale(${s})" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M0-46L${a * .7}-24L${a - 12}${a > 0 ? -3 : -14}M0-46L${-a * .7 + 4}-24L${-a - 12}${a > 0 ? -14 : -3}" stroke="#cf8558" stroke-width="10"/><g transform="rotate(${lean} 0 -46)"><path d="M0-46V-70" stroke="#fff" stroke-width="20"/><path d="M0-70L${-a * .6}-56L${-a * .6 + 14}-52" stroke="#cf8558" stroke-width="8"/><path class="pony" d="M-6-99C-22-104-30-88-24-73C-20-82-14-86-7-88Z" fill="#23130d"/><circle cx="3" cy="-90" r="12" fill="#cf8558"/><path d="M-10-89C-12-108 14-108 15-94C8-99-2-98-10-89Z" fill="#23130d"/></g></g>`;
  };
  // 週跑量：一格 3 公里，最後一格可以不滿
  const blocks = (x, y, s, v) => Array.from({ length: Math.ceil(v / 3 - .01) }, (_, i) => `<rect x="${(x + i * (s + 2)).toFixed(1)}" y="${y - s}" width="${(s * Math.min(1, v / 3 - i)).toFixed(1)}" height="${s}" rx="2" fill="#43247f"/>`).join('');

  const draw = (k, w4, from, min, dots) => {
    const { x, y, w, h } = box, u = wide ? 17 : 13, lh = h / 4, th = lh - u - (wide ? 16 : 8), X = d => x + Math.max(0, (d - from) / (END - from)) * w;
    let s = '';
    w4.forEach((v, i) => {
      const top = y + i * lh, ty = top + u, by = ty + 5, d = v.dist * min / 30, tip = X(d), fw = tip - x, rh = Math.min(th * 1.05, 92), cy = by + th / 2;
      const label = k === 6 ? `VO2 Max ${v.vo2.toFixed(1)}` : `${d.toFixed(2)} 公里`, need = label.length * u * .62 + 16;
      s += `<text x="${x}" y="${ty - 2}" font-size="${u}" fill="#0b1b1c">第 ${i + 1} 週</text>`;
      if (k >= 4) s += blocks(x + u * 3.6, ty - 2, u * .62, v.km) + `<text x="${x + w}" y="${ty - 2}" font-size="${u}" text-anchor="end" fill="#0b1b1c">${km(v.km)} 公里</text>`;
      s += `<rect x="${x}" y="${by}" width="${w}" height="${th}" rx="6" fill="#43247f"/><rect x="${x}" y="${by}" width="${fw}" height="${th}" rx="6" fill="#dcf763"/>`;
      if (dots < 1) s += `<g opacity="${1 - dots}">${runner(tip + rh * .2, by + th - 2, rh * .92, d * 60 + i * 1.3, clamp(v.tired / 5))}</g>`;
      if (dots) s += DAYS[i].map((o, j) => `<circle cx="${X(d + o)}" cy="${cy}" r="${Math.min(9, th * .24)}" fill="${!j && (i === 0 || i === 3) ? '#ff5c8a' : '#fff'}" stroke="#0b1b1c" stroke-width="3" opacity="${dots}"/>`).join('');
      if (min > 1) s += fw > need ? `<text x="${x + 10}" y="${cy + u * .36}" font-size="${u}" fill="#0b1b1c">${label}</text>` : `<text x="${tip + rh * .55 + 6}" y="${cy + u * .36}" font-size="${u}" fill="#fff">${label}</text>`;
    });
    // 第 1 週的終點，往下拉一條線，誰超過一看就知道
    if (from > 0) { const l = X(w4[0].dist); s += `<path d="M${l} ${y + u + 5 + th}V${y + h - 3}" stroke="#fff" stroke-width="3" stroke-dasharray="6 6" opacity="${from / NEAR}"/>`; }
    const f = wide ? 15 : 12;
    s += `<text x="${x}" y="${y + h + f}" font-size="${f}" fill="#0b1b1c">${from < .01 ? '起點' : `從 ${from.toFixed(1)} 公里處開始畫`}</text>` + (from > NEAR * .9 ? `<text x="${x + w}" y="${y + h + f}" font-size="${f}" text-anchor="end" fill="#0b1b1c">虛線：第 1 週的終點</text>` : '');
    $('track').innerHTML = s;
  };

  const frame = ts => {
    const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
    if (box && $('story').getBoundingClientRect().bottom > 0) {
      const p = progress(), k = P.filter(v => p >= v).length, part = (i, a = 1.35) => clamp((p - P[i - 1]) / (P[i] - P[i - 1]) * a);
      if (k !== shown) { caps.forEach((x, i) => x.classList.toggle('on', i === k)); shown = k; }
      // 進到這一格就自己走到結果，停在哪裡都看得到完整的畫面
      const go = (v, to, sp) => still.matches || Math.abs(to - v) < .001 ? to : v + (to - v) * (1 - Math.exp(-dt * sp));
      shownGrow = go(shownGrow, k === LAB ? grow : k > 4 ? .5 : .1, k === LAB ? 12 : 6); zoom = go(zoom, k > 1 ? 1 : 0, 5); dot = go(dot, k === 3 ? 1 : 0, 8);
      const g = shownGrow, w4 = G.weeks(g, k === LAB && cut);
      const min = k === 0 ? 0 : k === 1 ? 30 * part(1, 1.15) : 30, from = NEAR * zoom, dots = dot;
      const m = [k, g.toFixed(4), min.toFixed(2), from.toFixed(3), dots.toFixed(2), cut, W, H, box.y].join();
      if (m !== mark) {
        mark = m; draw(k, w4, from, min, dots);
        const a = w4[0], b = w4[3], diff = Math.round(a.pace) - Math.round(b.pace), word = diff > 0 ? `快 ${diff} 秒` : diff < 0 ? `慢 ${-diff} 秒` : '一樣';
        hud([[], [['心率', G.HR, '下／分鐘'], ['時間', Math.floor(min), '分鐘']],
          [['第 1 週', mmss(a.pace), '每公里'], ['第 4 週', mmss(b.pace), word]],
          [['第 1 週最好', (a.dist + .05).toFixed(2), '公里'], ['第 4 週最差', (b.dist - .1).toFixed(2), '公里']],
          [['第 1 週', km(a.km), '公里'], ['第 4 週', km(b.km), '公里']],
          [['每週多', `${Math.round(g * 100)}%`, '跑量'], ['同心率配速', mmss(b.pace), `第 4 週，${word}`]],
          [['第 1 週', a.vo2.toFixed(1), 'VO2 Max'], ['第 4 週', b.vo2.toFixed(1), '太累，被拉低']],
          [['第 4 週跑量', km(b.km), '公里'], ['同心率配速', mmss(b.pace), word], ['VO2 Max', b.vo2.toFixed(1), `原本 ${a.vo2.toFixed(1)}`]]][k]);
      }
    }
    requestAnimationFrame(frame);
  };
  // 文字先排好，剩下的空間才給跑道
  const fit = () => {
    W = $('view').clientWidth; H = $('view').clientHeight; if (!W) return; wide = W >= 1000; mark = '';
    $('track').setAttribute('viewBox', `0 0 ${W} ${H}`);
    const w = $('words'), foot = wide ? 34 : 22, g = Math.max(W * .05, 20);
    const y = wide ? 158 : Math.max(...caps.map(c => w.offsetTop + c.offsetHeight)) + 10, x = wide ? w.offsetLeft + w.offsetWidth + W * .045 : g;
    const h = Math.min(H - y - foot, wide ? 640 : 460); box = { x, y: wide ? y : H - foot - h, w: W - x - g, h };
  };
  const say = () => {
    const w = G.weeks(grow, cut), d = Math.round((w[3].dist - w[0].dist) * 100) * 10, pct = Math.round(grow * 100), t = w[3].tired;
    set($('growL'), pct > 0 ? `每週比上週多 ${pct}%` : pct < 0 ? `每週比上週少 ${-pct}%` : '每週跑一樣多'); $('grow').setAttribute('aria-valuetext', $('growL').textContent);
    set($('labT'), d >= 80 ? '進步了' : d >= 30 ? '進步一點點' : d > -30 ? '沒什麼進步' : '退步了');
    set($('tip'), d <= -30 ? (cut ? `少了 ${-d} 公尺。第 4 週有減量，但前面加太多，疲勞還沒退完。` : `少了 ${-d} 公尺。不是體能變差，是太累，蓋掉了進步。試試第 4 週減量。`)
      : pct < 0 ? (d < 30 ? '跑量一直往下掉，身體沒有得到足夠的練習，成績就停在原地。' : `多跑 ${d} 公尺。跑量越來越少，還有一點進步，但會慢慢停下來。`)
      : d < 30 ? '跑量多了不少，成績卻沒動。疲勞把進步抵掉了。試試第 4 週減量，或加慢一點。'
      : cut && pct >= 15 ? `多跑 ${d} 公尺。第 4 週少跑一些，疲勞退掉，進步就露出來了。`
      : cut ? `多跑 ${d} 公尺。前面加得不快，本來就不太累，有沒有減量差別不大。`
      : t > .4 ? `多跑 ${d} 公尺，不過疲勞開始累積了。再加快就會抵掉進步。`
      : pct === 0 ? `多跑 ${d} 公尺。跑量不變也會進步，而且最不容易累。` : `多跑 ${d} 公尺，疲勞也來得及退。慢慢加就夠了。`);
  };
  new ResizeObserver(() => { say(); fit(); }).observe($('stage'));
  $('grow').oninput = e => { grow = e.target.value / 100; say(); };
  $('cut').onclick = () => { cut = !cut; $('cut').setAttribute('aria-pressed', cut); say(); };
  $('skip').onclick = () => { const s = $('story'); scrollTo({ top: s.offsetTop + (s.offsetHeight - innerHeight) * .92 }); };
  say(); fit(); document.fonts?.ready.then(fit); requestAnimationFrame(frame);

  // 規律：四種加法
  $('plans').innerHTML = [['每週一樣多', 0, 0, '穩穩進步，最不累'], ['每週多一成', .1, 0, '進步，疲勞也退得掉'], ['每週多三成', .3, 0, '疲勞蓋掉進步'], ['多三成，第 4 週減量', .3, 1, '疲勞退了，進步才出現']].map(([t, g, c, d]) => {
    const w = G.weeks(g, c), m = Math.round((w[3].dist - w[0].dist) * 100) * 10;
    return `<div><svg viewBox="0 0 200 150" preserveAspectRatio="none" role="img" aria-label="${w.map(v => Math.round(v.km)).join('、')} 公里">${w.map((v, i) => `<rect x="${i * 51}" y="${150 - v.km * 5.4}" width="46" height="${v.km * 5.4}" rx="4" fill="${i === 3 ? '#43247f' : '#cdbcf5'}"/>`).join('')}</svg><strong>${t}</strong><b>${m > 0 ? '多' : '少'} ${Math.abs(m)} 公尺</b><p>${d}</p></div>`;
  }).join('');

  // 讀者自己的四週
  const IDS = ['w0', 'w1', 'w2', 'w3'], OPTS = ['明天多跑一點，把進度追回來', '先記下來，看接下來幾週的平均', '代表退步了，改練更硬的課'];
  let choice = -1, my = null;
  const reply = () => my && ['一次跑慢，可能只是沒睡好或天氣熱。為了追進度多跑，只會更累。', `對。一天的好壞說明不了什麼。下週照計畫跑 ${my.range}，過四週再比平均。`, '一天看不出退步。先看早上的數字和睡眠，連續幾週都變慢，才需要調整。'][choice] || '';
  const mine = v => {
    const n = G.next(v), lo = Math.round(n.from), hi = Math.max(lo, Math.round(n.to)), range = lo === hi ? `${hi} 公里` : `${lo} 到 ${hi} 公里`; my = { range };
    $('act').textContent = range;
    $('why').textContent = { hold: `這週比前三週平均多了 ${Math.round(n.jump * 100)}%，加得有點快。下週先退回來，讓身體跟上。`, cut: '你已經連續三週往上加。下週輕鬆一點，讓疲勞退掉。', back: '這週跑得比平常少。下週慢慢接回來，不用一次補滿。', add: '這週和平常差不多，身體應該習慣了。想加的話，最多加一成。', new: '你才剛開始，或剛停了一陣子。下週先跑一樣多，連續跑滿三四週，有了自己平常的量，再慢慢加。' }[n.act];
    const w = $('mine2').clientWidth || 340, u = w > 700 ? 17 : 14, top = Math.max(...v, n.to, 1), bw = Math.min(150, (w - 40) / 5), Y = z => 190 - z / top * 158;
    $('mine2').setAttribute('viewBox', `0 0 ${w} 220`);
    $('mine2').innerHTML = [...v, null].map((z, i) => {
      const x = i * (bw + 10), c = x + bw / 2, t = (y, s) => `<text x="${c}" y="${y}" font-size="${u}" text-anchor="middle" fill="#0b1b1c">${s}</text>`;
      return (z === null ? `<rect x="${x + 2}" y="${Y(n.to)}" width="${bw - 4}" height="${190 - Y(n.to)}" rx="6" fill="#dcf763" stroke="#0b1b1c" stroke-width="3" stroke-dasharray="7 5"/>` + t(Y(n.to) - 8, lo === hi ? hi : `${lo}–${hi}`)
        : `<rect x="${x}" y="${Y(z)}" width="${bw}" height="${190 - Y(z)}" rx="6" fill="#43247f"/>` + t(Y(z) - 8, km(z))) + t(212, ['三週前', '兩週前', '上週', '這週', '下週'][i]);
    }).join('') + `<path d="M0 190H${5 * bw + 40}" stroke="#0b1b1c" stroke-width="3"/>`;
    $('ask').textContent = `你這週跑了 ${km(v[3])} 公里。最近一次輕鬆跑，心率跟平常一樣，每公里卻慢了 20 秒。你會怎麼做？`; $('ans').textContent = reply();
  };
  const read = save => {
    const e = IDS.map($), bad = e.map(x => x.value === '' || !x.checkValidity()), v = e.map(x => +x.value), none = !bad.some(Boolean) && !v.some(Boolean);
    e.forEach((x, i) => x.setAttribute('aria-invalid', bad[i] || none));
    $('err').textContent = bad.some(Boolean) ? '四格都要填，0 到 200 公里之間。沒跑就填 0。' : none ? '至少有一週要大於 0。還沒開始跑的話，先從第 1 段看起。' : '';
    if (bad.some(Boolean) || none) return;
    if (save) C.save({ weeks: v }); mine(v);
  };
  (C.me.weeks || [10, 12, 11, 12]).forEach((v, i) => { $(IDS[i]).value = v; });
  IDS.forEach(i => { $(i).oninput = () => read(true); }); new ResizeObserver(() => read(false)).observe($('me'));
  C.options($('opts'), OPTS, [1, 0, 2]);
  $('opts').onclick = e => { const b = e.target.closest('button'); if (!b) return; choice = +b.dataset.i; [...$('opts').children].forEach(x => x.setAttribute('aria-pressed', x === b)); $('ans').textContent = reply(); };
  C.demo({ weeks: '跑量' }, () => read(true)); read(false); C.map($('chap'), 7);

  // 開場的猜題：[選項, 回饋]，正解固定寫在第二個，顯示順序另外排
  C.guess([['沒有，VO2 Max 幾乎沒動', 'VO2 Max 變得慢，一個月看不太出來。先看同樣心率跑多快：每公里快了 16 秒。'],
    ['有，同樣的心率跑得比較快', '對。心臟一樣用力，每公里卻快了 16 秒，這就是進步。'],
    ['看不出來，下週多跑一半再說', '不用多跑一半，加太快疲勞會累積，反而變慢。數字裡已經看得到進步了。']], [1, 2, 0]);
})();
