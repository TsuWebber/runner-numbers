// 首頁：開場動畫、五個時刻的入口、附錄、我的跑步小抄
(() => {
  const $ = id => document.getElementById(id), C = window.Common, N = window.Notes;
  // 只有一段的時刻，整張卡就是入口；有好幾段的，才在下面列出來
  const done = i => N.seen().includes(i) ? '<span class="done"><span>看過了</span></span>' : '';
  const card = ([t, q, a], n) => { const one = a.length === 1, url = i => C.CHAPTERS[i][2]; return `<h3>${n ? `<i>${n}</i>` : ''}${one ? `<a href="${url(a[0])}">${t}</a>${done(a[0])}` : t}</h3><p>${q}</p>${one ? '' : `<nav aria-label="${t}">${a.map(i => `<a href="${url(i)}">${C.CHAPTERS[i][0]}${done(i)}</a>`).join('')}</nav>`}`; };
  const draw = () => {
    const seen = N.seen(), left = C.CHAPTERS.findIndex((_, i) => !seen.includes(i)), last = C.MOMENTS.length - 1;
    $('go').href = C.CHAPTERS[Math.max(0, left)][2]; $('go').textContent = !seen.length ? '第一次來，從頭看' : left < 0 ? '從頭複習' : `接著看：${C.CHAPTERS[left][0]}`;
    $('cards').innerHTML = C.MOMENTS.slice(0, last).map((m, i) => `<li class="${m[2].length === 1 ? 'one' : ''}" style="--c:${N.LIST[m[2][0]].c}">${card(m, i + 1)}</li>`).join('');
    $('extra').className = 'one'; $('extra').innerHTML = card(C.MOMENTS[last]);
    // 小抄：看過的段落才列，依時刻的順序
    $('cheatS').textContent = seen.length ? `看過 ${seen.length} 段，這些是下次可以直接用的決定。` : '現在是空的。每看完一段，結尾那句決策口訣和你的數字會自動收到這裡。';
    $('cheatL').innerHTML = seen.slice().sort((x, y) => x - y).map(i => {
      const n = N.LIST[i], [ok, v] = n.mine();
      return `<li style="--c:${n.c}"><b>${C.CHAPTERS[i][0]}</b><div><strong>${n.line}</strong></div>${ok ? `<p><small>你的數字</small>${v}</p>` : ''}</li>`;
    }).join('');
    const todo = C.CHAPTERS.findIndex((_, i) => seen.includes(i) && !N.LIST[i].mine()[0]);
    $('cheatGo').innerHTML = `<a class="go" href="notes.html">${seen.length ? '打開完整筆記' : '看看筆記長什麼樣子'}</a>${todo < 0 ? '' : `<a class="pill" href="${C.CHAPTERS[todo][2]}#me">填${C.CHAPTERS[todo][0]}的數字</a>`}`;
  };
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
  addEventListener('pageshow', e => { if (e.persisted) draw(); }); // 看完一段按上一頁回來，小抄要是新的
  addEventListener('storage', draw);
})();
