(() => {
  const $ = id => document.getElementById(id), C = window.Common;
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const P = [.05, .18, .31, .44, .56, .68, .82], LAB = 7;
  const URL = ['index.html', 'too-fast.html', 'slow-down.html', 'heavy-steps.html', 'after-run.html', 'sleep.html', 'morning.html', 'four-weeks.html'];
  const see = n => `<a href="${URL[n - 1]}">第 ${n} 段</a>`;
  const caps = [...document.querySelectorAll('.cap')], clamp = v => Math.min(1, Math.max(0, v));
  const Z = ['#a9b7b8', '#58a9f5', '#52cf7c', '#ffa341', '#ff6258'], G4 = ['#ff6258', '#ffa341', '#52cf7c', '#58a9f5'];
  // 手錶上的數字：顯示值、名稱、回答什麼問題、怎麼看、在哪一段學過
  const I = {
    sleep: ['82', '睡眠分數', '昨晚睡得好不好', '滿分 100，看睡多久、各階段夠不夠、夜裡穩不穩。', 6],
    hrv: ['平衡', 'HRV 狀態', '身體跟平常比，有沒有恢復', '七天的平均落在你自己的平常範圍內，就是平衡。', 7],
    bb: ['78', 'Body Battery', '現在還剩多少體力', '像手機電量，5 到 100。早上高，代表休息得夠。', 7],
    pace: ['6:00', '配速', '我跑多快', '跑 1 公里要 6 分鐘。數字越小越快，但看不出身體累不累。', 2],
    hr: ['158', '心率', '身體現在有多用力', '158 落在區間 4，是強度課的程度。輕鬆跑看到這個數字，就該放慢。', 2],
    cad: ['170', '步頻', '一分鐘踩幾步', '兩腳合計 170 步。覺得腳步重時，先把步子縮小。', 4],
    rec: ['36h', '恢復時間', '多久後適合再練強度課', '還要 36 小時。這段時間可以休息或輕鬆跑。', 5],
    aer: ['3.6', '有氧訓練效果', '這趟對耐力有多少幫助', '3 到 3.9 分，代表有進步的效果。', 5],
    ana: ['1.4', '無氧訓練效果', '這趟對衝刺能力有多少幫助', '1 到 1.9 分，只有一點點。這堂課本來就不是練衝刺。', 3],
    bb2: ['31', 'Body Battery', '現在還剩多少體力', '跑了強度課又上班一天，晚上剩 31，屬於偏低。該早點睡了。', 7],
    stress: ['28', '壓力', '身體現在緊不緊繃', '用心跳間隔估出來的，0 到 100。量的是身體反應，不是心情。', 7],
    vo2: ['46', 'VO2 Max', '這幾個月有沒有進步', '有氧能力的大方向。隔幾週看一次，差 1 不用在意。', 8],
    rhr: ['58', '靜止心率', '放鬆時心臟一分鐘跳幾下', '跟自己的平常比。突然高 5 下以上，可能還沒恢復。', 7] };
  const PAGES = [['07:00　早上', ['sleep', 'hrv', 'bb']], ['18:30　跑步中', ['pace', 'hr', 'cad']], ['19:20　跑完', ['rec', 'aer', 'ana']], ['22:00　晚上', ['bb2', 'stress']], ['體能', ['vo2', 'rhr']]];
  const TASKS = [['跑到一半很喘。身體到底多用力？', ['hr']], ['剛跑完強度課。多久後能再練強度課？', ['rec']], ['昨晚翻來翻去，到底睡得怎樣？', ['sleep']], ['這陣子的心跳起伏，跟平常比還好嗎？', ['hrv']], ['練了兩個月，有氧能力變好了嗎？', ['vo2']]];
  // 故事每一格：接進手錶的東西 [名稱, 第幾段（0 是前面沒教過）, 它怎麼影響這個數字]，以及手錶顯示的數字。數字一開始就在，接線只說明它用了哪些材料
  const MIX = [null, { t: '跑步中', pills: [['配速', 2, '跑 1 公里要多久'], ['心率', 1, '身體多用力'], ['步頻', 4, '一分鐘踩幾步']], items: ['pace', 'hr', 'cad'], ring: [Z, .7] },
    { t: '跑完', pills: [['心率', 1, '撐得越高越久，分數越高'], ['配速', 2, '短時間衝刺，拉高無氧'], ['平常練多少', 8, '練得越習慣，分數越難拿']], items: ['aer', 'ana'], ring: [['#a9b7b8', '#9fcdf8', '#52cf7c', '#ffd08f', '#ffa341'], 3.6 / 5] },
    { t: '跑完', pills: [['這趟的刺激', 5, '練得越重，時間越長'], ['VO2 Max', 8, '體能越好，同一趟越不累'], ['睡眠', 6, '睡不好，時間變長'], ['壓力', 0, '身體緊繃，時間變長']], items: ['rec'], ring: [['#ffa341'], .375] },
    { t: '早上', pills: [['睡多久', 6, '跟同年齡的建議比'], ['睡眠階段', 6, '深睡、做夢夠不夠'], ['夜裡的狀態', 7, '常醒、太緊繃會扣分']], items: ['sleep'], ring: [G4, .82] },
    { t: '早上', pills: [['每晚的 HRV', 7, '睡覺時的心跳起伏'], ['七天平均', 8, '不會被某一晚影響'], ['自己的平常', 7, '只跟自己比']], items: ['hrv'], ring: [['#ffa341', '#52cf7c', '#ffa341'], .5] },
    { t: '早上', pills: [['睡眠', 6, '睡得好，充最多電'], ['休息', 0, '放鬆時少耗，或充一點'], ['壓力', 0, '身體緊繃，會耗電'], ['活動', 5, '越激烈越久，耗越多']], items: ['bb'], ring: [G4, .78] }];
  let page = 0, task = 0, tapped = '', done = false, shown = -1, mark = '', W = 0, H = 0, wide = true, box = {}, ends = [];

  const progress = () => { const r = $('story').getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
  const tx = (x, y, s, t, c = '#fff', a = 'middle') => `<text x="${x}" y="${y}" font-size="${s}" fill="${c}" text-anchor="${a}">${t}</text>`;
  const at = f => { const a = (135 + 270 * f) * Math.PI / 180; return [92 * Math.cos(a), 92 * Math.sin(a)]; };
  const ring = ([cs, f]) => cs.map((c, i) => { const [x, y] = at(i / cs.length + .008), [u, v] = at((i + 1) / cs.length - .008); return `<path d="M${x} ${y}A92 92 0 ${270 / cs.length > 180 ? 1 : 0} 1 ${u} ${v}" fill="none" stroke="${c}" stroke-width="9"/>`; }).join('') + `<circle cx="${at(f)[0]}" cy="${at(f)[1]}" r="8" fill="#fff" stroke="#000" stroke-width="4"/>`;
  // 錶面座標以圓心為 0，半徑 100
  const face = (title, ids, tap) => tx(0, -58, 15, title, '#b7c9ca') + ids.map((id, i) => {
    const big = i === 0, two = ids.length === 3, x = big ? 0 : two ? (i === 1 ? -39 : 39) : 0, y = big ? -11 : 43, s = big ? 48 : 26, w = big ? 120 : 74, [v, n] = I[id], short = n.replace('訓練效果', '');
    const body = tx(x, y, id === 'hrv' ? s * .86 : s, v) + tx(x, y + (big ? 18 : 14), big ? 16 : 12.5, short, '#b7c9ca');
    return tap ? `<g role="button" tabindex="0" data-id="${id}" aria-label="${n} ${v}"><rect class="ring" x="${x - w / 2}" y="${y - s * .86}" width="${w}" height="${s * .86 + (big ? 23 : 19)}" rx="9" fill="#000" fill-opacity="0" stroke="${tapped === id ? '#dcf763' : '#ffffff55'}" stroke-width="2.5"/>${body}</g>` : body;
  }).join('');
  const watch = (cx, cy, R, inner, live) => {
    const s = R / 118, btn = (a, id, name) => `<g ${live && id ? `role="button" tabindex="-1" data-nav="${id}" aria-label="${name}"` : ''} transform="rotate(${a})"><rect x="112" y="-15" width="16" height="30" rx="5" fill="#46595a"/></g>`, l = Math.max(R * 1.08, box.h / 2) / s;
    return `<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-62 ${-l}H62L74-70V70L62 ${l}H-62L-74 70V-70Z" fill="#1d2b2d"/>${btn(-32)}${btn(32)}${btn(212)}${btn(180, 'up', 'UP')}${btn(148, 'down', 'DOWN')}<circle r="118" fill="#46595a"/><circle r="110" fill="#15201f"/><circle r="101" fill="#000"/>${inner}</g>`;
  };
  const draw = (k, part) => {
    const { x, w, h } = box, y = wide ? box.y : ends[k] + 10, hh = wide ? h : H - y - 16, side = w >= 560;
    let s = '';
    if (k === 0 || k === LAB) {
      const R = Math.min(w / 2 / 1.12, hh / 2 / 1.04, 250), cx = x + w / 2, cy = y + hh / 2; box.h = hh;
      s = `<path d="M${x} ${cy - R * .62}H${x + w}V${cy + R * .62}H${x}Z" fill="#cf8558"/>` + watch(cx, cy, R, k ? face(PAGES[page][0], PAGES[page][1], true) : tx(0, 14, 58, '07:00') + tx(0, 42, 17, `早安，${C.name}`, '#b7c9ca') + tx(0, -44, 17, '12 個數字', '#a5e08c'), k === LAB);
    } else {
      const m = MIX[k], c = m.pills.length, g = 8;
      // 寬的時候放左邊，窄的時候放上面，都是一排一個；接線跟著捲動長出來
      const pw = side ? Math.min(210, w * .34) : w, ph = side ? Math.min(66, (hh - g * (c - 1)) / c) : 28, top = side ? 0 : c * (ph + 5) + 8;
      const R = Math.min((side ? w - pw - 40 : w) / 2 / 1.12, (hh - top) / 2 / 1.04, 230), cx = side ? x + pw + 40 + (w - pw - 40) / 2 : x + w / 2, cy = y + top + (hh - top) / 2, y0 = side ? cy - (c * ph + (c - 1) * g * 2) / 2 : y;
      const step = i => clamp(part * (c + .6) - i);
      let lines = '', pills = '';
      m.pills.forEach(([t, n, how], i) => {
        const a = step(i), px = x, py = y0 + i * (ph + (side ? g * 2 : 5)), sx = side ? px + pw : cx, sy = py + ph / 2;
                lines += `<path d="M${sx} ${sy}${side ? `C${sx + 40} ${sy} ${cx - R - 30} ${cy} ${cx - R * .9} ${cy}` : `V${cy - R * .9}`}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${1 - a}" fill="none" stroke="#0b1b1c" stroke-width="5" opacity="${a ? 1 : 0}"/>`;
        pills += `<g><rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="${Math.min(14, ph / 3)}" fill="#fff"/>` + (side ? tx(px + 14, py + ph / 2 - 4, 20, t, '#0b1b1c', 'start') + (n ? tx(px + pw - 12, py + ph / 2 - 5, 13, `第 ${n} 段`, '#46595a', 'end') : '') + tx(px + 14, py + ph / 2 + 19, 15, how, '#0b1b1c', 'start') : tx(px + 10, py + 19.5, 15, t, '#0b1b1c', 'start') + tx(px + pw - 10, py + 19, 14, how, '#0b1b1c', 'end')) + '</g>';
      });
      box.h = side || !wide ? Math.min(hh, R * 2.6) : hh;
      s = `<svg x="0" y="${y + top}" width="${W}" height="${hh - top}" viewBox="0 ${y + top} ${W} ${hh - top}">${watch(cx, cy, R, '')}</svg>` + lines + `<g transform="translate(${cx} ${cy}) scale(${R / 118})"><circle r="101" fill="#000"/>${ring(m.ring)}${face(m.t, m.items)}</g>` + pills;
      box.h = h;
    }
    const f = document.activeElement?.dataset?.id; $('watch').innerHTML = s; if (f) $('watch').querySelector(`[data-id="${f}"]`)?.focus({ preventScroll: true });
  };
  const frame = () => {
    if (W && $('story').getBoundingClientRect().bottom > 0) {
      const p = progress(), k = P.filter(v => p >= v).length, part = k > 0 && k < LAB ? (still.matches ? 1 : clamp((p - P[k - 1]) / (P[k] - P[k - 1]) * 8)) : 1;
      if (k !== shown) { caps.forEach((x, i) => x.classList.toggle('on', i === k)); shown = k; }
      const m = [k, part.toFixed(3), page, tapped, W, H, ends[k], box.h].join(); if (m !== mark) { mark = m; draw(k, part); }
    }
    requestAnimationFrame(frame);
  };
  const fit = () => {
    W = $('view').clientWidth; H = $('view').clientHeight; if (!W) return; wide = W >= 1000; mark = '';
    $('watch').setAttribute('viewBox', `0 0 ${W} ${H}`);
    const w = $('words'), g = Math.max(W * .05, 20), x = wide ? w.offsetLeft + w.offsetWidth + W * .05 : g;
    ends = caps.map(c => w.offsetTop + c.offsetHeight); box = { x, y: 24, w: W - x - g, h: H - 48 };
  };
  const say = () => {
    const [q, want] = TASKS[task], it = I[tapped];
    done = done || want.includes(tapped);
    $('labT').textContent = q;
    $('tip').innerHTML = !it ? '在手錶上找出能回答的數字，點它。按「上一頁」「下一頁」換畫面。' : want.includes(tapped) ? `找到了，看<strong>${it[1]}</strong>。${it[3]}忘記了就回${see(it[4])}。` : `<strong>${it[1]}</strong>回答的是「${it[2]}」。${done ? '' : '再找找看。'}`;
    $('more').hidden = !done; $('more').textContent = task === TASKS.length - 1 ? '再玩一次' : `下一題（${task + 2}/${TASKS.length}）`;
    fit();
  };
  const turn = d => { page = (page + d + PAGES.length) % PAGES.length; tapped = ''; say(); if (shown === LAB) draw(LAB, 1); }; // 立刻重畫，馬上點才不會點到上一頁
  $('up').onclick = () => turn(-1); $('down').onclick = () => turn(1);
  const press = e => { const n = e.target.closest('[data-nav]'), b = e.target.closest('[data-id]'); if (n) turn(n.dataset.nav === 'up' ? -1 : 1); else if (b) { tapped = b.dataset.id; say(); } else return; e.preventDefault(); };
  $('watch').onclick = press; $('watch').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') press(e); };
  $('more').onclick = () => { task = (task + 1) % TASKS.length; tapped = ''; done = false; say(); $('down').focus({ preventScroll: true }); };
  $('skip').onclick = () => { const s = $('story'); scrollTo({ top: s.offsetTop + (s.offsetHeight - innerHeight) * .92 }); };
  new ResizeObserver(say).observe($('stage')); say(); document.fonts?.ready.then(fit); requestAnimationFrame(frame);

  // 四個分數的刻度，數字依官方手冊
  const bar = a => `<div class="scale">${a.map(([t, r, c]) => `<span style="background:${c}">${t}<small>${r}</small></span>`).join('')}</div>`;
  $('scores').innerHTML = [
    ['訓練效果', 'Training Effect', `強度 × 時間（${see(5)}）、有氧和無氧（${see(3)}）`, [['沒效果', '0–0.9', '#d5dddd'], ['一點點', '1–1.9', '#b9dafa'], ['維持', '2–2.9', '#8fe0a8'], ['進步', '3–3.9', '#ffd08f'], ['大進步', '4–4.9', '#ffa341'], ['過頭', '5', '#ff8d84']]],
    ['睡眠分數', 'Sleep Score', `睡眠時數和階段（${see(6)}）`, [['差', '不到 60', '#ff8d84'], ['尚可', '60–79', '#ffc27a'], ['良好', '80–89', '#8fe0a8'], ['極佳', '90–100', '#8cc4f8']]],
    ['HRV 狀態', 'HRV Status', `HRV，和自己的平常比（${see(7)}）`, [['不良', '低於同齡', '#ff8d84'], ['偏低', '遠低於平常', '#ffb08a'], ['不平衡', '高或低於平常', '#ffd08f'], ['平衡', '平常範圍內', '#8fe0a8']]],
    ['Body Battery', '身體能量', `HRV（${see(7)}）、壓力、睡眠（${see(6)}）、活動（${see(5)}）`, [['很低', '5–25', '#ff8d84'], ['低', '26–50', '#ffc27a'], ['中', '51–75', '#8fe0a8'], ['高', '76–100', '#8cc4f8']]]
  ].map(([t, e, d, s]) => `<div><b>${t}</b>　${e}<p>裡面有：${d}</p>${bar(s)}</div>`).join('');
  $('find').innerHTML = [['現在跑得太用力嗎', '心率和心率區間 Heart Rate Zone', 1], ['腳步是不是太重', '步頻 Cadence', 4], ['這趟練到什麼', '訓練效果 Training Effect', 5], ['什麼時候能再練強度', '恢復時間 Recovery Time', 5], ['昨晚睡得夠嗎', '睡眠分數 Sleep Score', 6], ['今天恢復了沒', 'HRV 狀態、靜止心率 Resting Heart Rate', 7], ['這幾週有沒有進步', 'VO2 Max，加上同心率下的配速', 8]].map(([q, a, n]) => `<div><strong>${q}</strong><span>${a}</span><span>在${see(n)}學過</span></div>`).join('');

  // 設定單：把前面各段存下來的數字帶過來
  const EX = () => {
    const b = C.bpm, r = (a, z) => `${b(a)} 到 ${b(z)}`;
    return [['跑步前', '課表寫「輕鬆跑」。手錶上的心率，你要保持在哪裡？', [`${r(.6, .7)} 下`, `${r(.7, .8)} 下`, `${r(.8, .9)} 下`], 0, `輕鬆跑在區間 2，你的是 ${r(.6, .7)} 下。`, 1],
      ['跑步中', `輕鬆跑到一半，配速跟平常一樣，心率卻到了 ${b(.84)}。怎麼辦？`, ['配速沒變，照跑', '放慢，必要時用走的', '加快，早點跑完'], 1, `配速一樣，不代表身體一樣輕鬆。放慢到 ${b(.7)} 以下。`, 2],
      ['跑完', '有氧訓練效果 4.2，恢復時間 40 小時。明天課表是強度課，怎麼辦？', ['照練，養成習慣', '完全不能動，躺一天', '改成輕鬆跑或休息，強度課往後排'], 2, '恢復時間說的是下一次強度課，不是不能動。輕鬆跑或休息都可以。', 5],
      ['隔天早上', '睡眠分數 55，HRV 狀態不平衡，腿也很重。今天排了強度課，怎麼辦？', ['休息，或只輕鬆動一動', '先喝咖啡再照練', '只看 Body Battery 決定'], 0, '睡眠、HRV、感覺都不對勁。強度課改天再練。', 7],
      ['每個月', 'VO2 Max 比上週少 1，但這四週同樣心率越跑越快。怎麼看？', ['退步了，下週多跑一半', '手錶壞了', '方向是對的，照計畫慢慢加'], 2, '差 1 是推估值的正常起伏。四週的方向比一天的數字重要。', 8]];
  };
  let qi = 0, ch = -1, miss = [];
  const exam = () => {
    const E = EX(), n = E.length;
    if (qi === n) {
      const ok = n - miss.length; $('examT').textContent = `答對 ${ok} 題，共 ${n} 題`;
      $('ask').textContent = miss.length ? '下面幾段再看一次，就補起來了。' : '跑前、跑中、跑後、每週，你都會用數字做決定了。'; $('opts').innerHTML = '';
      $('ans').innerHTML = miss.map(i => `${E[i][0]}：回去看${see(E[i][5])}`).join('<br>'); $('nextQ').hidden = false; $('nextQ').textContent = '重新作答'; return;
    }
    const [t, q, o, a, why, s] = E[qi];
    $('examT').textContent = `最後驗收 ${qi + 1}/${n}：${t}`; $('ask').textContent = q;
    $('opts').innerHTML = o.map((x, i) => `<button data-i="${i}" aria-pressed="${ch === i}">${x}</button>`).join('');
    $('ans').innerHTML = ch < 0 ? '' : `${ch === a ? '對。' : `比較好的做法是「${o[a]}」。`}${why}${ch === a ? '' : `可以回去看${see(s)}。`}`;
    $('nextQ').hidden = ch < 0; $('nextQ').textContent = qi === n - 1 ? '看結果' : '下一題';
  };
  // 第一次的選擇才算分，之後可以改選看說明
  $('opts').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; if (ch < 0 && i !== EX()[qi][3]) miss.push(qi); ch = i; exam(); $('opts').children[i].focus({ preventScroll: true }); };
  $('nextQ').onclick = () => { if (qi === EX().length) { qi = 0; miss = []; } else qi++; ch = -1; exam(); };
  const sheet = () => {
    const m = C.me, b = C.bpm, w = Array.isArray(m.weeks) && m.weeks.some(Boolean) ? m.weeks : null, no = (n, t) => ['還沒填', `到${see(n)}填${t}`];
    const got = ['rest', 'bed', 'weeks', 'days'].filter(C.has).length; $('from').textContent = got ? '前面填過的數字都帶過來了，還沒填的可以點回去補。' : '前面的段落還沒填過數字。先填年齡，其他的可以點回去補。';
    $('sheet').innerHTML = [['最大心率', b(1), m.max ? '下，你填的數字' : C.has('age') ? '下，用年齡估的' : `下，這是${C.name}的`], ['輕鬆跑（區間 2）', `${b(.6)}–${b(.7)}`, '下，大部分時間跑這裡'], ['強度課（區間 4）', ...(C.has('base') && !m.base ? ['先不排', '能連續慢跑 30 分鐘後再加'] : [`${b(.8)}–${b(.9)}`, C.has('base') ? '下，一週一次就夠' : '下，一週一次。還不能連跑 30 分鐘就先不排'])],
      ['平常靜止心率', ...(m.rest ? [m.rest, `下，早上高於 ${m.rest + 5} 要留意`] : no(7, '靜止心率'))], ['平常上床', ...(m.bed ? [m.bed, '在手錶上設成睡眠時間'] : no(6, '作息'))], ['平常起床', ...(m.wake ? [m.wake, '早晨報告會在這時候出現'] : no(6, '作息'))], ['這週跑量', ...(w ? [`${w[3]} 公里`, '下週怎麼加，看第 8 段'] : no(8, '跑量'))], ['每週幾天', ...(m.days ? [`${m.days} 天`, '大部分都跑輕鬆的'] : no(3, '跑步天數'))]
    ].map(([t, v, d]) => `<div><small>${t}</small><b>${v}</b><small>${d}</small></div>`).join('');
  };
  const read = save => {
    const a = $('age'), m = $('max'), bad = [a.value === '' || !a.checkValidity(), !m.checkValidity()];
    [a, m].forEach((e, i) => e.setAttribute('aria-invalid', bad[i])); $('err').textContent = bad[0] ? '年齡請填 10 到 90 的整數。' : bad[1] ? '最大心率請填 120 到 230，或空著。' : '';
    if (bad.some(Boolean)) return;
    if (save) C.save({ age: +a.value, max: +m.value || 0 }); sheet(); exam();
  };
  $('age').value = C.me.age; $('max').value = C.me.max || ''; ['age', 'max'].forEach(i => { $(i).oninput = () => read(true); });
  C.demo({ age: '年齡' }, () => read(true)); read(false); C.map($('chap'), 8);
})();
