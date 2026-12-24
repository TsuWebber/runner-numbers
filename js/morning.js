(() => {
  const $ = id => document.getElementById(id), C = window.Common, B = window.Pulse;
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const P = [.05, .19, .33, .48, .62, .77], RHR = 58, HRV = 62, LOW = 50, HIGH = 72; // 小安的平常
  const caps = [...document.querySelectorAll('.cap')], clamp = v => Math.min(1, Math.max(0, v));
  const ACT = { go: '照練', less: '減量', rest: '休息' };
  const CASES = [
    { t: '睡滿 8 小時', rhr: 57, hrv: 66, feel: '腿很輕', say: '數字都在平常範圍，腿也輕。強度課照練。' },
    { t: '只睡 5 小時', rhr: 60, hrv: 44, feel: '很想睡', bad: true, say: 'HRV 偏低，人也很想睡，兩個不對勁。強度課改成輕鬆跑，過兩天再補。' },
    { t: '強度課後又喝酒', rhr: 66, hrv: 34, feel: '腿很重', bad: true, say: '心率高了 8 下、HRV 偏低、腿又重，三個都不對勁。今天休息，明天再看。' },
    { t: '只有 HRV 偏低', rhr: 58, hrv: 46, feel: '精神不錯', say: '只有一個不對勁，單獨一天偏低很常見。可以照練，熱身時還是覺得重，就改輕鬆跑。' },
    { t: '喉嚨痛、發燒', rhr: 64, hrv: 55, feel: '生病了', bad: true, sick: true, say: 'HRV 看起來正常，但生病時身體感覺優先。今天休息，好了再跑。' }];
  const signs = c => ({ gap: c.rhr - RHR, low: c.hrv < LOW, bad: c.bad, sick: c.sick });
  let n = 0, pick = '', shown = -1, last = 0, clock = 0, mark = '', W = 0, H = 0, wide = true, ends = [], floor = 0, rh = 80, u = 14;

  const progress = () => { const r = $('story').getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
  const set = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  const hud = a => { const h = a.map(([k, v, s]) => `<div><span>${k}</span><b>${v}</b><small>${s || ''}</small></div>`).join(''); if ($('hud').dataset.h !== h) { $('hud').dataset.h = h; $('hud').innerHTML = h; } };

  // 一列心跳：柱子的寬度是間隔時間，高度把長短差距放大。左右兩端是同樣的秒數
  const row = (x, w, y, h, secs, rhr, hrv, fill, gaps) => {
    const mean = 60000 / rhr, px = t => x + t / secs * w;
    return B.beats(rhr, hrv, secs).map(b => {
      const a = px(b.t), e = Math.min(x + w, px(b.t + b.gap / 1000)), top = h * Math.min(.97, Math.max(.1, .5 + (b.gap - mean) / 210));
      return `<rect x="${(a + 1.5).toFixed(1)}" y="${(y - top).toFixed(1)}" width="${Math.max(0, e - a - 3).toFixed(1)}" height="${top.toFixed(1)}" rx="3" fill="${fill}"/>`
        + (gaps && e - a > 30 ? `<text x="${(a + e) / 2}" y="${y - 8}" font-size="${wide ? 17 : 13}" text-anchor="middle" fill="#0b1b1c">${(b.gap / 1000).toFixed(2)}</text>` : '');
    }).join('') + `<path d="M${x} ${y + 1.5}H${x + w}" stroke="#0b1b1c" stroke-width="3"/>`;
  };
  const T = (x, y, t, o = '') => `<text x="${x}" y="${y}" font-size="${u}" fill="#0b1b1c" ${o}>${t}</text>`;
  // 小安上半身，胸口有心臟；cx 中心、y 底部、h 高度
  const bust = (cx, y, h, sad) => { const s = h / 150; return `<g transform="translate(${cx} ${y}) scale(${s})"><g id="chest"><path d="M-62 0V-34Q-60-66-24-70H24Q60-66 62-34V0Z" fill="#fff"/><path d="M-11-86V-66Q0-56 11-66V-86Z" fill="#a9653f"/></g><path class="pony" d="M14-130C50-146 62-104 44-70C42-90 34-104 16-112Z" fill="#23130d"/><circle cx="0" cy="-108" r="27" fill="#cf8558"/><path d="M-29-106C-34-148 34-148 29-106C22-124-14-128-29-106Z" fill="#23130d"/><path d="M-14-106h9M5-106h9" stroke="#23130d" stroke-width="3" stroke-linecap="round"/><path d="M-6-${sad ? 91 : 93}q6 ${sad ? -5 : 5} 12 0" stroke="#4a1512" stroke-width="3" fill="none" stroke-linecap="round"/><g transform="translate(14 -34)"><path id="heart" d="M0 14C-26-4-14-22 0-10C14-22 26-4 0 14Z" fill="#b3123f"/></g></g>`; };
  // 平常範圍對照：同一個 34，落在兩個人的不同位置
  const scales = (x, w, y0, gap) => [[C.name, LOW, HIGH, '偏低'], ['朋友', 26, 42, '正常']].map(([name, a, b, word], i) => {
    const y = y0 + i * gap, px = v => x + (v - 10) / 80 * w, h = Math.min(30, gap * .32);
    return T(x, y - h - 9, `${name}的平常 ${a} 到 ${b}`) + `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="${h / 2}" fill="#fff" opacity=".6"/><rect x="${px(a)}" y="${y - h}" width="${px(b) - px(a)}" height="${h}" rx="${h / 2}" fill="#0b1b1c"/><circle cx="${px(34)}" cy="${y - h / 2}" r="${h * .62}" fill="#b3123f" stroke="#fff" stroke-width="3"/>` + T(px(34), y + u + 6, `34 ${word}`, 'text-anchor="middle"');
  }).join('');

  const draw = (k, rhr, hrv) => {
    const g = wide ? W * .05 : 20, w = W - g * 2, secs = k === 3 ? (wide ? 12 : 6) : (wide ? 16 : 9), lab = k === 6, two = k === 2 || k === 4 || lab;
    let rows = '', heads = '';
    const y2 = floor, y1 = floor - rh - u - 22;
    if (k === 5) heads = scales(g, w, y1 + 4, rh + u + 14);
    else {
      const add = (y, h, name, r, v, c, gaps) => { heads += T(g, y - h - 8, name) + (k === 2 ? T(W - g, y - h - 8, `這 ${secs} 秒跳了 ${B.beats(r, v, secs).length} 下`, 'text-anchor="end"') : ''); rows += row(g, w, y, h, secs, r, v, c, gaps); };
      if (two) add(y1, rh, k === 4 ? `平常：HRV ${HRV}` : k === 2 ? `平常：${RHR} 下` : `平常：${RHR} 下，HRV ${HRV}`, RHR, HRV, '#fff');
      if (two) add(y2, rh, k === 4 ? `今早：HRV ${hrv}` : k === 2 ? `今早：${rhr} 下` : `今早：${rhr} 下，HRV ${hrv}`, rhr, hrv, '#e8506f');
      else { const h = Math.min(rh * 1.7, wide ? 190 : 130); add(y2, h, k === 3 ? '每一下間隔幾秒' : k ? `平常：${RHR} 下` : '心跳', RHR, HRV, '#fff', k === 3); heads += T(W - g, y2 - h - 8, k === 3 ? '高：間隔長　矮：間隔短' : '一根柱子是一次心跳', 'text-anchor="end"'); }
      heads += T(W - g, floor + u + 10, `${secs} 秒`, 'text-anchor="end"');
    }
    const upper = (k === 5 || two ? y1 - rh : y2 - Math.min(rh * 1.7, wide ? 190 : 130)) - u - 18, from = (wide ? 150 : ends[k]) + 8, room = Math.min(upper - from, wide ? 240 : 170);
    const person = room > 84 ? bust(wide ? W * .74 : W * .5, upper, room, lab ? CASES[n].bad : k === 2 ? rhr > 61 : k === 4 && hrv < LOW) : '';
    $('beat').innerHTML = `<defs><clipPath id="now"><rect id="nowR" x="0" y="0" width="${W}" height="${H}"/></clipPath></defs>${person}<g opacity="${still.matches || k === 5 ? 1 : .38}">${rows}</g><g clip-path="url(#now)">${rows}</g>${heads}`;
    return { g, w, secs, rhr: two ? rhr : RHR, hrv: two ? hrv : HRV, list: B.beats(two ? rhr : RHR, two ? hrv : HRV, secs) };
  };

  let geo = null;
  const frame = ts => {
    const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
    if (W && $('story').getBoundingClientRect().bottom > 0 && !document.hidden) {
      const p = progress(), k = P.filter(v => p >= v).length, c = CASES[n];
      if (k !== shown) { caps.forEach((x, i) => x.classList.toggle('on', i === k)); shown = k; }
      const rhr = k === 6 ? c.rhr : 66, hrv = k === 6 ? c.hrv : k === 2 ? HRV : 34, m = [k, rhr, hrv, W, H, floor, rh].join();
      if (m !== mark) {
        if (mark.split(',')[0] !== String(k)) clock = 0;
        mark = m; geo = draw(k, rhr, hrv);
        hud([[], [['靜止心率', RHR, '下／分鐘']], [['平常', RHR, '下／分鐘'], ['今早', rhr, rhr > RHR ? `多 ${rhr - RHR} 下` : '一樣']], [['HRV', HRV, '毫秒']], [['平常 HRV', HRV, '毫秒'], ['今早 HRV', hrv, hrv < LOW ? '偏低' : '毫秒']], [['今早 HRV', 34, '毫秒']],
          [['靜止心率', rhr, `平常 ${RHR}`], ['HRV', hrv, `平常 ${LOW}–${HIGH}`], ['感覺', c.feel]]][k]);
      }
      // 照真實速度走過這一排，心臟跟著跳、胸口跟著呼吸
      if (!still.matches && geo) {
        clock = (clock + dt) % (geo.secs + .6); $('nowR').setAttribute('width', geo.g + Math.min(1, clock / geo.secs) * geo.w);
        const b = geo.list.filter(x => x.t <= clock).pop(), since = b ? clock - b.t : 1, heart = $('heart'), chest = $('chest');
        if (heart) { heart.setAttribute('transform', `scale(${1 + .32 * Math.exp(-since * 7)})`); chest.setAttribute('transform', `scale(${1 + .035 * Math.sin(2 * Math.PI * clock / B.BREATH)} 1)`); }
      }
    }
    requestAnimationFrame(frame);
  };
  // 圖讓位給文字：先量文字下緣，再決定柱子的高度
  const fit = () => {
    W = $('view').clientWidth; H = $('view').clientHeight; if (!W) return; wide = W >= 1000; u = wide ? 18 : 14; mark = '';
    $('beat').setAttribute('viewBox', `0 0 ${W} ${H}`);
    const w = $('words'); ends = caps.map(c => w.offsetTop + c.offsetHeight); floor = H - u - 24 - (H > 780 ? 24 : 0);
    rh = Math.max(24, Math.min(wide ? 120 : 84, (floor - Math.max(...ends.slice(1)) - 2 * u - 50) / 2));
  };
  const ask = () => {
    const c = CASES[n], want = B.judge(signs(c)).act;
    set($('labT'), pick ? (pick === want ? '判斷得好' : `建議${ACT[want]}`) : `第 ${n + 1} 個早上：${c.t}`);
    set($('tip'), pick ? c.say : `${C.name}${c.feel}，今天排了強度課。比一比上下兩排，再看右上的數字，你會叫${C.name}怎麼做？`.replace('右上', wide ? '右上' : '最上面'));
    $('acts').hidden = !!pick; $('more').hidden = !pick; set($('more'), n === CASES.length - 1 ? '再看一次' : `下一個早上（${n + 2}/${CASES.length}）`);
    fit(); // 標題可能換行，重新讓位
  };
  new ResizeObserver(() => { ask(); }).observe($('stage'));
  $('acts').onclick = e => { const b = e.target.closest('button'); if (!b) return; pick = b.dataset.a; ask(); $('more').focus({ preventScroll: true }); };
  $('more').onclick = () => { n = (n + 1) % CASES.length; pick = ''; clock = 0; ask(); $('acts').firstElementChild.focus({ preventScroll: true }); };
  $('skip').onclick = () => { const s = $('story'); scrollTo({ top: s.offsetTop + (s.offsetHeight - innerHeight) * .9 }); };
  ask(); document.fonts?.ready.then(fit); requestAnimationFrame(frame);

  // 規律
  $('table').innerHTML = [['go', '都正常，或只有一個數字不對勁', '照原本的課表練，跑的時候留意感覺。'], ['less', '2 個，或腿很重', '強度課改成輕鬆跑，或跑短一點。'], ['rest', '3 個，或生病', '不跑。散散步，今晚早點睡。']].map(([a, q, d]) => `<div class="act ${a}"><span>${q}</span><b>${ACT[a]}</b><p>${d}</p></div>`).join('');
  $('days').innerHTML = CASES.map(c => { const j = B.judge(signs(c)); return `<div class="day"><strong>${c.t}</strong><svg viewBox="0 0 600 72" preserveAspectRatio="none" role="img" aria-label="靜止心率 ${c.rhr}，HRV ${c.hrv}">${row(0, 600, 70, 64, 14, c.rhr, c.hrv, '#b3123f')}</svg><p>靜止 <b>${c.rhr}</b>　HRV <b>${c.hrv}</b><br>${c.feel}，${ACT[j.act]}</p></div>`; }).join('');

  // 讀者自己的早上
  const IDS = ['r0', 'r1', 'h0', 'h1'], OPTS = ['多練一點，把心率壓到跟朋友一樣', '不比，看自己幾週下來有沒有變低', '心臟可能有問題，先停止跑步'];
  let choice = -1, my = {};
  const reply = () => ['為了追別人的數字硬練，只會更累。靜止心率本來就因人而異。', `對。你的起點是 ${my.r0}。規律練幾週後，它可能會慢慢往下，那才是你自己的進步。`, '單看數字不同，不代表有問題。如果心跳跟自己的平常差很多，或頭暈、胸痛，才需要就醫。'][choice] || '';
  const mine = v => {
    const [r0, r1, h0, h1] = v, has = h0 && h1, feel = $('feel').value, d = r1 - r0, s = { gap: d, low: !!has && h1 < h0 * .85, bad: feel !== 'ok', sick: feel === 'sick' }, j = B.judge(s); my = { r0 };
    $('act').textContent = ACT[j.act];
    $('why').innerHTML = [`靜止心率${d ? `比平常${d > 0 ? '高' : '低'} ${Math.abs(d)} 下` : '跟平常一樣'}${d >= 20 ? '，高太多了，先休息' : d >= 10 ? '，高很多，至少先減量' : d >= 5 ? '，算一個不對勁' : d <= -10 ? '，低很多，先減量' : '，沒問題'}`, ...(Math.abs(d) >= 10 ? ['躺著靜靜等五分鐘再量一次，先排除量錯。還是差這麼多就別跑強度課；連續幾天都這樣，或會頭暈、胸悶，就去看醫師'] : []), has ? `HRV ${s.low ? '比平常低 15% 以上，算一個不對勁' : '在平常附近，沒問題'}` : 'HRV 沒有填，先不算', s.sick ? '生病了，不管數字都先休息' : s.bad ? '腿重、很累，算一個不對勁，強度課先不要練' : '身體感覺不錯'].map(t => `<li>${t}</li>`).join('');
    const w = $('mine2').clientWidth || 340, a = has ? h0 : 50, b = has ? h1 : 50; $('mine2').setAttribute('viewBox', `0 0 ${w} 200`);
    const t = (y, x) => `<text x="0" y="${y}" font-size="16" fill="#0b1b1c">${x}</text>`, secs = w > 700 ? 16 : 9;
    $('mine2').innerHTML = t(14, `平常：${r0} 下${has ? `，HRV ${h0}` : ''}`) + row(0, w, 92, 70, secs, r0, a, '#fff') + t(118, `今早：${r1} 下${has ? `，HRV ${h1}` : ''}`) + row(0, w, 196, 70, secs, r1, b, '#e8506f');
    $('ask').textContent = `朋友的靜止心率是 ${Math.max(38, r0 - 12)}，你平常是 ${r0}。你會怎麼做？`; $('ans').textContent = reply();
  };
  const read = save => {
    const v = IDS.map(i => $(i)), bad = v.map((e, i) => !e.checkValidity() || (i < 2 && e.value === '') || (i > 1 && (v[2].value === '') !== (v[3].value === '') && e.value === ''));
    v.forEach((e, i) => e.setAttribute('aria-invalid', bad[i]));
    $('err').textContent = bad[0] || bad[1] ? '靜止心率平常填 30 到 120，今早填 30 到 140 的整數。' : bad[2] || bad[3] ? '兩格 HRV 要一起填（5 到 250），或一起空著。' : '';
    if (bad.some(Boolean)) return;
    if (save) C.save({ rest: +v[0].value, restNow: +v[1].value, hrv: +v[2].value || 0, hrvNow: +v[3].value || 0 });
    mine(v.map(e => +e.value));
  };
  $('r0').value = C.me.rest || 58; $('r1').value = C.me.restNow || 57; $('h0').value = C.me.hrv || ''; $('h1').value = C.me.hrvNow || '';
  IDS.forEach(i => { $(i).oninput = () => read(true); }); $('feel').onchange = () => read(true); new ResizeObserver(() => read(false)).observe($('me'));
  C.options($('opts'), OPTS, [2, 0, 1]);
  $('opts').onclick = e => { const b = e.target.closest('button'); if (!b) return; choice = +b.dataset.i; [...$('opts').children].forEach(x => x.setAttribute('aria-pressed', x === b)); $('ans').textContent = reply(); };
  C.demo({ rest: '靜止心率' }, () => read(true)); read(false); C.map($('chap'), 6);

  // 開場的猜題：[選項, 回饋]，正解固定寫在第二個，顯示順序另外排
  C.guess([['照練，計畫就是計畫', '有兩個數字不對勁了。硬練只會更累，今天先減量，別練強度課。'],
    ['先減量，強度課改天', '對。靜止心率和 HRV 都離開平常的範圍，今天跑少一點、輕鬆一點。'],
    ['問朋友，朋友平常也是 66 就照練', '66 對朋友可能很正常，對小安卻多了 8 下。要跟自己的平常比，不跟別人比。']], [2, 1, 0]);
})();
