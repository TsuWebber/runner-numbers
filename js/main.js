(() => {
  const $ = id => document.getElementById(id), M = window.Model, S = window.Scene;
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const START = 300, END = 240, GOAL = 60, RATE = 15; // 起跑配速、故事秒數、需維持秒數、互動時的時間倍率
  // 捲動進度 → 故事秒數；每段文字分到相同的捲動距離
  const P = [.07, .23, .39, .55, .71], T = [0, 30, 70, 225, END];
  const story = [M.runner.start];
  for (let t = 1; t <= END; t++) story.push(M.step(story[t - 1], START, 1));

  const caps = [...document.querySelectorAll('.cap')];
  let lab = null, shown = -1, last = 0, mark = '', cw = 0, ch = 0;

  const fresh = () => ({ t: END, hr: story[END], pace: START, hold: 0, done: false, touched: false, log: story.map((hr, t) => [t, hr, START]) });
  const progress = () => { const r = $('story').getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); };
  const timeAt = p => { for (let i = 1; i < P.length; i++) if (p < P[i]) return T[i - 1] + Math.max(0, (p - P[i - 1]) / (P[i] - P[i - 1])) * (T[i] - T[i - 1]); return END; };

  const speech = hr => {
    const e = hr / M.runner.max;
    return e < .7 ? '今天天氣真好，跑完要不要一起去吃早餐？' : e < .8 ? '今天天氣真好⋯跑完要不要⋯一起吃早餐？' : e < .9 ? '今天⋯天氣⋯真好⋯' : '呼⋯呼⋯等⋯等我⋯';
  };
  const tip = () => {
    const goal = M.steadyHr(lab.pace), top = M.runner.max * .7, low = M.runner.max * .6, z = M.zone(goal);
    if (lab.done) return `做到了。你把配速放到每公里 ${M.mmss(lab.won)}，${Common.name}又能好好講話。繼續往下捲，看看為什麼差這麼多。`;
    if (!lab.touched) return `${Common.name}快撐不住了。拉動配速，讓心率降到區間 2，並維持一分鐘。`;
    if (goal >= top) return `再慢一點。照這個配速跑下去，心率會停在 ${Math.round(goal)} 左右，屬於區間 ${z.n}。`;
    if (goal < low) return '太慢了，心率會掉出區間 2。可以稍微快一點。';
    if (lab.hr >= top) return '這個速度可以。腿已經慢下來，心率還在慢慢往下降，等它一下。';
    return `進到區間 2 了，維持住。${Common.name}又能講完整句話。`;
  };

  const setPace = v => { lab.pace = Math.min(630, Math.max(270, v)); lab.touched = true; $('ctl').value = -lab.pace; aria(); };
  const aria = () => $('ctl').setAttribute('aria-valuetext', `每公里 ${Math.floor(lab.pace / 60)} 分 ${lab.pace % 60} 秒`);
  const reset = () => { lab = fresh(); $('ctl').value = -START; aria(); };

  const chart = (log, now, pace) => {
    const w = cw, h = ch, right = w < 1000 ? 58 : 96, lo = M.runner.max * .34, hi = M.runner.max * 1.01;
    const from = Math.max(0, now - 420), span = Math.max(END, Math.min(420, now) + 20), x = t => (t - from) / span * (w - right), y = v => h - (v - lo) / (hi - lo) * h;
    let s = M.ZONES.map((z, i) => { const a = y(M.runner.max * z.from), b = i < 4 ? y(M.runner.max * M.ZONES[i + 1].from) : 0, c = `rgb(${z.color})`; return `<rect y="${b + 1}" width="${w}" height="${a - b - 2}" fill="${c}" opacity=".2"/><text x="${w - 12}" y="${(a + b) / 2 + 5}" text-anchor="end" font-size="${w < 1000 ? 13 : 15}" font-weight="700" fill="${c}">區間 ${z.n}</text>`; }).join('');
    const pts = log.filter(p => p[0] >= from && p[0] <= now);
    if (now > 0 && pts.length) {
      const cur = log.length ? pts[pts.length - 1] : null;
      s += `<path d="M${pts.map(p => x(p[0]).toFixed(1) + ' ' + y(M.steadyHr(p[2])).toFixed(1)).join('L')}L${w - right} ${y(M.steadyHr(pace)).toFixed(1)}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 7" stroke-linecap="round" opacity=".85"/>`;
      s += `<path d="M${pts.map(p => x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1)).join('L')}" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
      s += `<circle cx="${x(cur[0])}" cy="${y(cur[1])}" r="7" fill="#fff"/><text x="12" y="${h - 10}" font-size="15" fill="#fff">已跑 ${M.mmss(now)}　${w < 440 ? '實線：現在　虛線：落點' : '實線：現在的心率　虛線：這個配速的落點'}</text>`;
    } else s += `<text x="12" y="${h - 10}" font-size="15" fill="#fff">心率會畫在這裡</text>`;
    $('chart').innerHTML = s;
  };

  const frame = ts => {
    const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
    const box = $('story').getBoundingClientRect();
    if (box.bottom > 0 && !document.hidden) {
      const p = progress(), inLab = p >= P[4];
      if (inLab && !lab) reset();
      if (!inLab && lab) lab = null;
      const t = lab ? lab.t : timeAt(p), run = p >= P[0];
      const k = lab ? 5 : !run ? 0 : 1 + T.slice(1, 4).filter(v => t >= v).length;
      if (k !== shown) { caps.forEach((c, i) => c.classList.toggle('on', i === k)); shown = k; $('stage').classList.toggle('lab', !!lab); }
      if (lab) {
        const d = dt * RATE; lab.t += d; lab.hr = M.step(lab.hr, lab.pace, d);
        if (lab.t - lab.log[lab.log.length - 1][0] >= 1.5) lab.log.push([lab.t, lab.hr, lab.pace]);
        if (lab.log.length > 1200) lab.log.splice(0, 400);
        const inside = M.zone(lab.hr).n === 2 && lab.touched;
        if (!lab.done) { lab.hold = inside ? lab.hold + d : 0; if (lab.hold >= GOAL) { lab.done = true; lab.won = lab.pace; } }
        const msg = tip(); if ($('tip').textContent !== msg) $('tip').textContent = msg;
        const title = lab.done ? `${Common.name}回來了` : `換你帶${Common.name}跑`; if ($('labT').textContent !== title) $('labT').textContent = title;
        $('hold').firstChild.style.width = Math.min(100, lab.hold / GOAL * 100) + '%';
        $('hold').lastChild.textContent = lab.done ? '已維持一分鐘' : `區間 2 維持 ${Math.floor(lab.hold)} / ${GOAL} 秒`;
      }
      const i = Math.floor(t), hr = lab ? lab.hr : story[i] + ((story[i + 1] ?? story[i]) - story[i]) * (t - i), pace = lab ? lab.pace : START, z = M.zone(hr);
      const head = S.draw(dt, run ? 1000 / pace : 0, hr / M.runner.max, still.matches);
      document.documentElement.style.setProperty('--sky', `rgb(${M.color(hr)})`);
      $('pace').textContent = run ? M.mmss(pace) : '—'; $('hr').textContent = Math.round(hr);
      const calm = hr < M.runner.max * .5; $('zoneN').textContent = calm ? '還沒進區間' : '區間 ' + z.n; $('zoneT').textContent = calm ? '放鬆' : z.name; $('pct').textContent = `最大心率的 ${Math.round(hr / M.runner.max * 100)}%`;
      const say = run ? speech(hr) : ''; if ($('say').textContent !== say) $('say').textContent = say;
      if (head) { $('say').style.left = head.x - head.back * head.s + 'px'; $('say').style.top = head.y + 'px'; }
      const m = [Math.round(t * 2), pace, cw, ch, run].join(); if (m !== mark) { mark = m; chart(lab ? lab.log : story.map((v, j) => [j, v, START]), run ? t : 0, pace); }
    }
    requestAnimationFrame(frame);
  };

  const fit = () => { S.size(); cw = $('chart').clientWidth; ch = $('chart').clientHeight; mark = ''; };
  new ResizeObserver(fit).observe($('stage')); fit();
  $('ctl').oninput = e => { if (lab) setPace(-e.target.value); };
  $('skip').onclick = () => { const s = $('story'); scrollTo({ top: s.offsetTop + (s.offsetHeight - innerHeight) * .8 }); };
  requestAnimationFrame(frame);

  $('ladder').innerHTML = [300, 360, 420, 480, 540, 600].map(p => { const h = M.steadyHr(p), z = M.zone(h); return `<div><span>${M.mmss(p)}</span><i style="width:${h / M.runner.max * 100}%;background:rgb(${z.color})"><span>心率 ${Math.round(h)}</span><span>區間 ${z.n} ${z.name}</span></i></div>`; }).join('');

  let pick = -1;
  const { bpm } = Common;
  const OPTS = ['現在很輕鬆，可以再加快', '先維持這個速度，再過兩分鐘看心率', '心率太低，應該是手錶不準'];
  const reply = () => [
    `先別急。${Common.name}就是這樣開始喘的：一分鐘時心率還沒追上，你看到的 ${bpm(.65)} 會繼續往上爬。`,
    `對，等心率跟上再決定。三分鐘後還在 ${bpm(.7)} 以下，就是真的輕鬆；超過了就放慢。`,
    `不一定。剛起跑時心率偏低很正常，因為它還在追。跑了幾分鐘仍停在 ${bpm(.5)} 以下，再檢查手錶有沒有戴緊。`][pick] || '';
  const mine = () => {
    $('easy').lastChild.textContent = `${bpm(.6)}–${bpm(.7)}`;
    $('mine').innerHTML = M.ZONES.map((z, i) => `<div class="${z.n === 2 ? 'on' : ''}"><span>區間 ${z.n} ${z.name}</span><b>${bpm(z.from)}–${bpm(z.from + .1)}</b></div>`).join('');
    $('ask').textContent = `你起跑一分鐘，手錶顯示心率 ${bpm(.65)}，感覺很輕鬆。接下來呢？`;
    $('ans').textContent = reply();
  };
  const read = () => {
    const a = $('age'), m = $('maxhr'), okA = a.value !== '' && a.checkValidity(), okM = m.checkValidity();
    a.setAttribute('aria-invalid', !okA); m.setAttribute('aria-invalid', !okM);
    $('err').textContent = !okA ? '年齡請填 10 到 90 的整數。' : !okM ? '最大心率請填 120 到 230 的整數，不知道就留空。' : '';
    if (!okA || !okM) return;
    Common.save({ age: +a.value, max: +m.value || 0 });
    mine();
  };
  $('age').value = Common.me.age; $('maxhr').value = Common.me.max || '';
  $('age').oninput = $('maxhr').oninput = read;
  Common.options($('opts'), OPTS, [1, 0, 2]);
  $('opts').onclick = e => { const b = e.target.closest('button'); if (!b) return; pick = +b.dataset.i; [...$('opts').children].forEach(x => x.setAttribute('aria-pressed', x === b)); $('ans').textContent = reply(); };
  Common.demo({ age: '年齡' }, read); mine();

  Common.map($('chap'), 1);
  window.__lab = () => lab;

  // 開場的猜題：[選項, 回饋]，正解固定寫在第二個，顯示順序另外排
  Common.guess([['再快一點，心率還很低', '先不要。心率比腿慢，要一到三分鐘才跟上。現在加速，等一下會更喘。'],
    ['先放慢，心率還沒跟上', '對。剛起跑的低心率不能當作可以加速。先放慢，過幾分鐘再看。'],
    ['維持 5:00，感覺很輕鬆', '現在輕鬆，是因為心率還沒跟上。維持 5:00，心率會繼續往上，不到四分鐘就想停。']], [1, 0, 2]);
})();
