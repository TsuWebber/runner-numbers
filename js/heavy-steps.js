(() => {
  const $ = id => document.getElementById(id), S = window.Scene, C = window.Common, G = window.Gait, M = window.Model;
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const P = [.07, .22, .38, .54, .7], PACE = 480, BASE = 152, LO = 160, HI = 167, TOP = 175, SLOW = .32, U = 130; // U：骨架單位／公尺
  const caps = [...document.querySelectorAll('.cap')], clamp = v => Math.min(1, Math.max(0, v));
  let cad = BASE, show = BASE, touched = false, shown = -1, last = 0, cw = 0, ch = 0, W = 0;

  const progress = () => { const r = $('story').getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
  const set = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  const T = (x, y, t, o = '') => `<text x="${x}" y="${y}" font-size="16" font-weight="700" fill="#fff" ${o}>${t}</text>`;

  const OLD = G.at(BASE, PACE);
  const hud = (g, n, cmp) => {
    const u = (v, t) => cmp ? `原本 ${v}` : t;
    const h = [['步頻', g.cad.toFixed(0), u(BASE, '步/分')], ['步幅', g.step.toFixed(0), u(OLD.step.toFixed(0), '公分')], ['垂直振幅', g.vo.toFixed(1), u(OLD.vo.toFixed(1), '公分')], ['觸地時間', g.gct.toFixed(2), u(OLD.gct.toFixed(2), '秒')]].slice(0, n).map(([a, b, c]) => `<div><span>${a}</span><b>${b}</b><small>${c}</small></div>`).join('');
    if ($('hud').dataset.h !== h) { $('hud').dataset.h = h; $('hud').innerHTML = h; }
  };
  const tip = () => {
    if (!touched) return `${C.name}現在每分鐘 152 步。速度固定在每公里 8 分鐘，往「多」拖拉，${C.name}會立刻用新的步頻跑。`;
    if (cad < BASE) return '踩得更少，步子跨得更大，彈得更高，腿只會更沉。往另一邊調。';
    if (cad < LO) return `有變輕一點。腳印變密、彈跳變小。再多幾步，加到 5%（${LO} 步）左右。`;
    if (cad <= HI) return `腳步輕了。只多了 ${Math.round((cad / BASE - 1) * 100)}%，彈跳就明顯變小，速度一點也沒少。繼續往下捲，算出你自己的步頻。`;
    if (cad <= TOP) return '超過一成了。腳要轉得很快，還沒習慣前反而更喘。少幾步試試。';
    return '腳轉得太急，像在踩小碎步，心率也會跟著往上。步頻不是越高越好。';
  };

  // 從上方看的腳印：正在踩的那一步會發亮
  const prints = (head, g, k) => {
    const px = g.step / 100 * U * head.s, q = head.p / Math.PI, mid = ch * (k === 5 ? .36 : .46), off = Math.min(20, ch * .13), c = head.x + 4, duty = g.gct / (60 / g.cad);
    let s = (k === 5 ? [.08, .64] : [.16, .84]).map(f => `<path d="M0 ${ch * f}H${cw}" stroke="#fff" stroke-width="3" opacity=".35"/>`).join('');
    const near = Math.round(q);
    for (let n = Math.floor(q - c / px) - 1; n <= near + 2; n++) {
      const x = c + (n - q) * px, y = mid + (n % 2 ? off : -off), on = k > 3 && n === near && Math.abs(q - n) < duty / 4, past = n <= q + .3;
      s += `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${Math.max(.7, head.s * .95)})" d="M-17-5C-12-9-5-6 1-7C10-9 19-6 19 0C19 6 10 8 1 6C-5 5-12 9-17 5C-20 2-20-2-17-5Z" fill="${on ? '#ffe14d' : '#fff'}" opacity="${on ? 1 : past ? .92 : .2}"/>`;
    }
    if (k === 5) {
      const L = cw < 1000 ? 20 : cw * .05, bar = (v, y, c, t) => `<path d="M${L} ${y - 6}V${y + 6}M${L + v} ${y - 6}V${y + 6}M${L} ${y}H${L + v}" stroke="${c}" stroke-width="3" fill="none"/>` + T(L + v + 12, y + 6, t, `style="fill:${c}"`);
      s += bar(OLD.step / 100 * U * head.s, ch * .74, '#fff', `原本一步 ${OLD.step.toFixed(0)} 公分`) + bar(px, ch * .91, '#ffe14d', `現在一步 ${g.step.toFixed(0)} 公分`);
    } else if (k >= 2) {
      const n = near - 1, a = c + (n - 1 - q) * px, b = c + (n - q) * px, y = ch * .91;
      s += `<path d="M${a} ${y - 7}V${y + 7}M${b} ${y - 7}V${y + 7}M${a} ${y}H${b}" stroke="#ffe14d" stroke-width="2.5" fill="none"/>` + T(b + 10, y + 5, `${g.step.toFixed(0)} 公分`, 'style="fill:#ffe14d"');
    }
    $('chart').innerHTML = s;
  };
  // 頭的軌跡：由相位直接算出，不需要記錄歷史
  const trace = (head, g, lift, k) => {
    if (k < 3) { if ($('trace').innerHTML) $('trace').innerHTML = ''; return; }
    const px = g.step / 100 * U * head.s, amp = lift * head.s, now = .5 - .5 * Math.cos(2 * head.p), zero = head.y + now * amp - 18 * head.s, low = W < 1000 && $('view').clientHeight < 420, L = W < 1000 ? 14 : W * .42;
    let d = ''; for (let x = head.x; x >= L; x -= 5) d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${(zero - amp * (.5 - .5 * Math.cos(2 * (head.p - (head.x - x) / px * Math.PI)))).toFixed(1)}`;
    $('trace').innerHTML = `<path d="M${L} ${zero}H${head.x}M${L} ${zero - amp}H${head.x}" stroke="#0b1b1c" stroke-dasharray="4 5" stroke-width="1.5"/>${k === 5 && touched ? `<path d="M${L} ${zero - amp * OLD.vo / g.vo}H${head.x}" stroke="#c4124f" stroke-width="2.5"/>` : ''}<path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` + `<text x="${low ? W - 14 : L}" y="${W < 1000 ? (low ? zero - amp - 8 : zero + 22) : zero - amp - 10}" text-anchor="${low ? 'end' : 'start'}" font-size="16" font-weight="700" fill="#0b1b1c">${k === 5 && touched ? `現在彈 ${g.vo.toFixed(1)} 公分，紅線是原本的高度` : `上下 ${g.vo.toFixed(1)} 公分（畫面放大）`}</text>`;
  };

  const frame = ts => {
    const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
    if (W && $('story').getBoundingClientRect().bottom > 0 && !document.hidden) {
      const p = progress(), k = P.filter(v => p >= v).length;
      if (k !== shown) { caps.forEach((c, i) => c.classList.toggle('on', i === k)); shown = k; }
      const want = k === 5 ? cad : BASE; show += (want - show) * (still.matches ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(want - show) < .2) show = want;
      const g = G.at(show, PACE), lift = g.vo / 100 * U * 3.2, step = g.step / 100 * U;
      const head = S.draw(dt, 2.08, show > 170 ? .8 : .74, still.matches, { rate: show / 60 * Math.PI * (k === 0 || k === 5 ? 1 : SLOW), step, A: step / (97 * Math.PI) * 57.3 * 1.15, lift });
      if (head) { prints(head, g, k); trace(head, g, lift, k); }
      hud(g, k === 5 ? 4 : k, k === 5 && touched);
      if (k === 5) { set($('tip'), tip()); set($('labT'), touched && cad >= LO && cad <= HI ? `${C.name}的腳步輕了` : `幫${C.name}調腳步`); }
    }
    requestAnimationFrame(frame);
  };
  // 寬螢幕上，頭的軌跡要留在右上角數字的下方
  const fit = () => { W = $('view').clientWidth; const h = $('view').clientHeight; S.size(W >= 1000 ? { x: W * .7, s: Math.min(1.75, Math.max(.7, (h - 210) / 262)) } : undefined); $('trace').setAttribute('viewBox', `0 0 ${W} ${$('view').clientHeight}`); cw = $('chart').clientWidth; ch = $('chart').clientHeight; };
  new ResizeObserver(fit).observe($('stage')); fit();
  const setCad = v => { cad = Math.min(190, Math.max(140, v)); touched = true; $('cad').value = cad; $('cadL').textContent = `步頻：每分鐘 ${cad} 步`; };
  $('cadL').textContent = `步頻：每分鐘 ${cad} 步`;
  $('cad').oninput = e => setCad(+e.target.value);
  $('skip').onclick = () => { const s = $('story'); scrollTo({ top: s.offsetTop + (s.offsetHeight - innerHeight) * .85 }); };
  requestAnimationFrame(frame);

  // 規律：同樣五公尺，不同步頻的腳印與彈跳
  $('rows').innerHTML = [[140, '跨得大，彈得高'], [152, `${C.name}累的時候`], [163, '多 7%，輕快又不喘'], [185, '腳太忙，容易喘']].map(([c, t]) => {
    const g = G.at(c, PACE), st = g.step * 2, h = g.vo * 5.2; let d = 'M0 72', f = '';
    for (let x = 0; x < 1000; x += st) { d += `Q${x + st / 2} ${72 - h * 2} ${x + st} 72`; f += `<ellipse cx="${x}" cy="77" rx="13" ry="5" fill="#0b1b1c"/>`; }
    return `<div class="gait ${c === 163 ? 'best' : ''}"><div><b>${c}</b><small>步/分</small></div><svg viewBox="0 0 1000 84" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#0c8f82" stroke-width="4" vector-effect="non-scaling-stroke"/>${f}</svg><p><strong>${t}</strong>步幅 ${g.step.toFixed(0)}、彈 ${g.vo.toFixed(1)} 公分<br>觸地 ${g.gct.toFixed(2)} 秒</p></div>`;
  }).join('');

  // 讀者的步頻
  const OPTS = ['步頻有上來就好，維持這樣跑', '步子再縮小一點，把速度降回來', '這方法沒用，回到原本的跑法'];
  let pick = -1, my = { goal: LO };
  const mark2 = on => { $('beat2').setAttribute('aria-pressed', on); $('beat2').textContent = on ? '停止節拍' : `聽每分鐘 ${my.goal} 步的節拍`; };
  const reply = () => [
    `這樣就變成加速了，輕鬆跑會不知不覺變成強度課。目標是每公里 ${M.mmss(my.pace)}、心率${C.has('age') || C.me.max ? ` ${C.bpm(.6)}–${C.bpm(.7)}` : '留在區間 2'}，只有腳步變密。`,
    `對。速度等於步頻乘以步幅，步頻多了，步幅就要少一點，大約 ${my.step} 公分，速度才會跟原本一樣。`,
    '先別急著放棄。加了步頻卻沒縮小步子，本來就會變快。把步子縮小再試一分鐘。'][pick] || '';
  const mine = () => {
    const { now, odd, fast, goal } = C.cadence(+$('steps').value), pace = +$('pace').value, g = G.at(now, pace);
    my = { goal, pace, step: G.at(goal, pace).step.toFixed(0) };
    $('now').textContent = now; $('nowS').textContent = `一步約 ${g.step.toFixed(0)} 公分`;
    $('goal').textContent = goal; $('goalS').textContent = `一步約 ${my.step} 公分`;
    $('goal').parentNode.classList.toggle('off', odd); $('beat2').classList.toggle('off', odd); if (odd && G.is(mark2)) G.stop();
    $('sum').textContent = odd ? '這個數字偏低。是不是只數了一隻腳？如果是，把它乘以二再填。也可能當時是在快走。' : fast ? '你的腳步已經很密，不需要再加。覺得重的話，先放慢或多休息。' : `多 ${Math.round((goal / now - 1) * 100)}%，等於每分鐘多踩 ${goal - now} 步，每公里 ${M.mmss(pace)} 的速度不變。跑起來本來就舒服的話，不改也沒關係。`;
    $('ask').textContent = `你跟著 ${goal} 步的節拍跑，結果配速從 ${M.mmss(pace)} 變成 ${M.mmss(pace - 30)}，也開始喘了。接下來呢？`;
    $('ans').textContent = reply(); G.is(mark2) ? G.tempo(goal) : mark2(false);
  };
  $('pace').innerHTML = Array.from({ length: 15 }, (_, i) => 330 + i * 30).map(v => `<option value="${v}">${M.mmss(v)}</option>`).join('');
  $('steps').value = C.me.steps || 76; $('pace').value = C.me.pace || PACE;
  const keep = () => { C.save({ steps: +$('steps').value, pace: +$('pace').value }); mine(); };
  $('steps').oninput = () => { const a = $('steps'), ok = a.value !== '' && a.checkValidity(); a.setAttribute('aria-invalid', !ok); $('err').textContent = ok ? '' : '請填 50 到 110 的整數，兩隻腳一起算。'; if (ok) { keep(); } };
  $('pace').onchange = () => { if ($('steps').value && $('steps').checkValidity()) keep(); };
  $('beat2').onclick = () => G.is(mark2) ? G.stop() : G.start(my.goal, mark2);
  C.options($('opts'), OPTS, [0, 2, 1]);
  $('opts').onclick = e => { const b = e.target.closest('button'); if (!b) return; pick = +b.dataset.i; [...$('opts').children].forEach(x => x.setAttribute('aria-pressed', x === b)); $('ans').textContent = reply(); };
  C.demo({ steps: '步頻和配速' }, keep); mine(); C.map($('chap'), 3);
  window.__ch4 = () => ({ cad, show, on: G.on, hud: $('hud').innerText.replace(/\n/g, ' ') });

  // 開場的猜題：[選項, 回饋]，正解固定寫在第二個，顯示順序另外排
  C.guess([['直接拉到 180 步，跟選手一樣', '180 是觀察頂尖選手比賽得來的，他們跑得快很多。一次先加 5% 就好。'],
    ['速度不變，步子縮小，先試 160 步', '對。152 多 5% 大約是 160。步子小一點，每一步就輕一點。'],
    ['步子跨大一點，少踩幾步', '跨得越大，身體彈得越高，落地也越重。速度不變時，步子要縮小。']], [0, 1, 2]);
})();
