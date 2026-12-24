// 首頁：開場動畫、五個時刻的入口、附錄、我的跑步小抄
(() => {
  const $ = id => document.getElementById(id), C = window.Common, N = window.Notes;
  // 不太會變的數字，在首頁一次填完。[欄位, 名稱, 種類]；種類是 [最小, 最大]、'time'，或選單 [[值, 文字]…]
  const pace = Array.from({ length: 15 }, (_, i) => 330 + i * 30).map(v => [v, `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`]), nums = (a, u) => a.map(v => [v, v + u]);
  const FORM = [['age', '年齡', [10, 90]], ['max', '最大心率', [120, 230]], ['rest', '平常靜止心率', [30, 120]], ['steps', '30 秒踩幾步', [50, 110]], ['pace', '輕鬆跑的配速', pace], ['days', '一週跑幾天', nums([2, 3, 4, 5], ' 天')], ['mins', '每次幾分鐘', nums([20, 30, 40, 50, 60], ' 分鐘')], ['base', '能連跑 30 分鐘嗎', [['0', '還不行'], ['1', '可以']]], ['bed', '平日幾點上床', 'time'], ['wake', '平日幾點起床', 'time']];
  // 每個時刻同一種卡片：名稱，下面一行一題，按了就進那一段。下一個該看的那題加上標籤
  const row = (i, tag) => `<a href="${C.CHAPTERS[i][2]}"${tag ? ' class="next"' : ''}><span>${tag ? `<small>${tag}</small>` : ''}${N.LIST[i].q}</span>${N.seen().includes(i) ? '<i class="done"><span>看過了</span></i>' : ''}</a>`;
  const card = ([t, a], n, next, tag) => `<h3>${n ? `<i>${n}</i>` : ''}${t}</h3><nav aria-label="${t}">${a.map(i => row(i, i === next && tag)).join('')}</nav>`;
  const filled = k => C.has(k) && !(k === 'max' && !C.me.max); // 最大心率存 0 代表不知道
  const draw = () => {
    const seen = N.seen(), left = C.CHAPTERS.findIndex((_, i) => !seen.includes(i)), last = C.MOMENTS.length - 1;
    const tag = seen.length ? '接著看' : '從這裡開始';
    $('cards').innerHTML = C.MOMENTS.slice(0, last).map((m, i) => `<li style="--c:${N.LIST[m[1][0]].c}">${card(m, i + 1, left, tag)}</li>`).join('');
    $('extra').innerHTML = card(C.MOMENTS[last], 0, left, tag);
    // 小抄：看過的段落才列，依時刻的順序
    $('cheatS').textContent = seen.length ? `看過 ${seen.length} 段，這些是下次可以直接用的決定。` : '現在是空的。每看完一段，結尾那句決策口訣和你的數字會自動收到這裡。';
    $('cheatL').innerHTML = seen.slice().sort((x, y) => x - y).map(i => {
      const n = N.LIST[i], [ok, v] = n.mine();
      return `<li style="--c:${n.c}"><b>${C.CHAPTERS[i][0]}</b><div><strong>${n.line}</strong></div>${ok ? `<p><small>你的數字</small>${v}</p>` : ''}</li>`;
    }).join('');
    $('cheatGo').textContent = seen.length ? '打開完整筆記' : '看看筆記長什麼樣子';
    $('fillN').textContent = `已填 ${FORM.filter(([k]) => filled(k)).length} / ${FORM.length}`;
  };
  $('form').innerHTML = FORM.map(([k, t, how]) => `<div><label for="f-${k}">${t}</label>${how === 'time' ? `<input id="f-${k}" type="time">` : Array.isArray(how[0]) ? `<select id="f-${k}"><option value="" disabled selected>還沒填</option>${how.map(([v, x]) => `<option value="${v}">${x}</option>`).join('')}</select>` : `<input id="f-${k}" type="number" inputmode="numeric" min="${how[0]}" max="${how[1]}" aria-describedby="err">`}</div>`).join('');
  const show1 = k => { $('f-' + k).value = filled(k) ? C.me[k] : ''; };
  const store = k => { const e = $('f-' + k); if (e.value !== '' && e.checkValidity()) C.save({ [k]: e.type === 'time' ? e.value : +e.value }); else if (k === 'max' && e.value === '' && C.has('max') && e.checkValidity()) C.save({ max: 0 }); };
  // 邊打邊存；離開格子才說哪裡不對。清空的格子回到原本的數字
  $('form').oninput = e => store(e.target.id.slice(2));
  $('form').onchange = e => {
    const k = e.target.id.slice(2), bad = !e.target.checkValidity(), f = FORM.find(x => x[0] === k); e.target.setAttribute('aria-invalid', bad);
    $('err').textContent = bad ? `${f[1]}請填 ${f[2][0]} 到 ${f[2][1]} 的整數。` : ''; if (!bad) show1(k);
  };
  const fill = () => FORM.forEach(([k]) => { if (document.activeElement !== $('f-' + k) && $('f-' + k).getAttribute('aria-invalid') !== 'true') show1(k); }); fill();
  $('pick').innerHTML = Object.entries(C.NAMES).map(([k, n]) => `<button data-v="${k}" aria-pressed="${C.me.who === k}">${n}</button>`).join('');
  $('pick').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v && v !== C.me.who) { C.save({ who: v }); location.reload(); } };

  // 開場：主角一直跑，每隔幾秒換一個時刻，數字、疑問和天空一起換。[數字, 心裡的疑問, 天空]
  const ACT = [['150', '朋友的心率，我能照抄嗎？', '#a9c3d6'], ['6:00', '這個配速，會不會太快？', '#ff9d8c'], ['36', '恢復時數這麼多，能跑嗎？', '#ffcf4a'], ['82', '睡眠分數這樣，能練嗎？', '#86bdff'], ['46', 'VO2 Max 這樣，算進步嗎？', '#bda6f5']];
  const S = window.Scene, hero = $('hero'), show = $('show'), still = matchMedia('(prefers-reduced-motion:reduce)'), STAY = 4.5;
  // 大數字放在山的前面。首頁不畫樹（css 藏起來），數字才不會被擋住
  const big = document.createElementNS('http://www.w3.org/2000/svg', 'text'); big.id = 'big'; $('mid').before(big);
  let act = -1, time = 0, last = 0, stop = false, place = {}, W = 0, H = 0;
  const number = () => { const { left, right, tall, base } = place; if (!left) return; big.style.fontSize = '100px'; const w = big.getComputedTextLength() || 150, f = Math.min(tall / .7, (right - left) / w * 100); big.style.fontSize = f + 'px'; big.setAttribute('x', (left + right) / 2); big.setAttribute('y', base); };
  const go = i => {
    act = i; const [n, q, sky] = ACT[i]; hero.style.setProperty('--sky', sky); big.textContent = n; $('say').textContent = q; number();
    if (!still.matches) [big, $('say')].forEach((e, k) => e.animate(k ? [{ opacity: 0, scale: .8 }, { opacity: 1, scale: 1 }] : [{ opacity: 0, translate: '0 45%' }, { opacity: 1, translate: '0 0' }], { duration: 550, delay: k * 180, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
  };
  const pose = dt => { const h = S.draw(dt, 2.9, .6, still.matches); if (h) { const e = $('say'); e.style.left = h.x + 44 * h.s + 'px'; e.style.top = place.say + 'px'; e.style.maxWidth = Math.min(300, W - h.x - 44 * h.s - 14) + 'px'; } };
  const fit = () => {
    W = show.clientWidth; H = show.clientHeight; if (!W) return;
    const wide = W >= 1000, ground = H - 46, text = $('pitch').offsetTop + $('pitch').offsetHeight;
    // 寬的時候人在文字右邊，窄的時候人在文字下面
    const s = wide ? Math.min(1.8, (H - 130) / 250, W / 780) : Math.max(.45, Math.min(1.15, (ground - text - 6) / 250)), x = wide ? W * .6 : Math.max(62 * s + 14, W * .22), head = ground - 205 * s;
    S.size({ x, s }); place = { left: x + 62 * s, right: W - Math.max(W * .04, 16), tall: (wide ? 118 : 112) * s, base: ground - 26 * s, say: head };
    number(); pose(0);
  };
  const frame = ts => {
    const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
    if (!stop && !still.matches && !document.hidden && hero.getBoundingClientRect().bottom > 0) { time += dt; if (time > STAY) { time = 0; go((act + 1) % ACT.length); } pose(dt); }
    requestAnimationFrame(frame);
  };
  $('stop').onclick = () => { stop = !stop; $('stop').setAttribute('aria-pressed', stop); $('stop').setAttribute('aria-label', stop ? '播放動畫' : '暫停動畫'); };
  draw(); go(0); fit(); new ResizeObserver(fit).observe(show); document.fonts?.ready.then(fit); requestAnimationFrame(frame);
  addEventListener('me-change', draw);
  addEventListener('pageshow', e => { if (e.persisted) { draw(); fill(); } }); // 看完一段按上一頁回來，小抄要是新的
  addEventListener('storage', draw);
})();
