// 各段共用：讀者自己的數字、段落清單
window.Common = (() => {
  const KEY = 'runner-me', XIAOAN = { age: 35, max: 0, who: 'f' }; // 還沒填之前，用小安的數字示範
  const int = (lo, hi) => v => Number.isInteger(+v) && v !== '' && +v >= lo && +v <= hi ? +v : undefined, orZero = f => v => +v === 0 ? 0 : f(v);
  const clock = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : undefined;
  // 每個欄位的合法範圍。讀進來不合格的就丟掉，不讓壞資料弄壞頁面
  const FIELDS = {
    who: v => v === 'f' || v === 'm' ? v : undefined, // 小安的樣子：女生或男生
    age: int(10, 90), max: orZero(int(120, 230)), rest: int(30, 120), restNow: int(30, 140), hrv: orZero(int(5, 250)), hrvNow: orZero(int(5, 250)),
    steps: int(50, 110), pace: v => int(330, 750)(v) % 30 === 0 ? +v : undefined, days: int(2, 5), mins: v => [20, 30, 40, 50, 60].includes(+v) ? +v : undefined, base: int(0, 1),
    lastMin: int(5, 300), lastFeel: int(1, 10), bed: clock, wake: clock, wakeOff: clock,
    weeks: v => Array.isArray(v) && v.length === 4 && v.every(x => typeof x === 'number' && x >= 0 && x <= 200) ? v : undefined };
  const load = () => {
    let raw = {}; try { raw = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
    return Object.fromEntries(Object.entries(FIELDS).map(([k, f]) => [k, raw[k] == null ? undefined : f(raw[k])]).filter(([, v]) => v !== undefined));
  };
  let mine = load(), me = { ...XIAOAN, ...mine }, notice = () => {};
  const NAMES = { f: '小安', m: '小帥' }, name = NAMES[me.who]; // 主角的名字，換人時整頁重新載入
  // 先重讀再合併，另一個分頁剛存的東西才不會被蓋掉
  const save = v => { mine = { ...load(), ...v }; me = { ...XIAOAN, ...mine }; try { localStorage.setItem(KEY, JSON.stringify(mine)); } catch {} notice(); dispatchEvent(new Event('me-change')); };
  const has = k => mine[k] !== undefined;
  // 別的分頁改了數字，或按上一頁回來時，重新載入才會看到最新的
  let timer = 0; const stale = () => { if (JSON.stringify(load()) !== JSON.stringify(mine)) { clearTimeout(timer); timer = setTimeout(() => location.reload(), 300); } };
  addEventListener('storage', e => { if (e.key === KEY || e.key === null) stale(); });
  addEventListener('pageshow', e => { if (e.persisted) stale(); });
  // 還沒填的時候標明是示範：names 是 { 欄位: 中文名 }。點過格子再離開，就算確認，keep 會存成讀者的
  const demo = (names, keep) => {
    const p = document.createElement('p'), box = document.getElementById('me'); p.id = 'demo'; box.before(p);
    box.addEventListener('focusout', () => { if (!p.hidden && [...box.querySelectorAll('input')].every(e => e.checkValidity() && e.getAttribute('aria-invalid') !== 'true')) keep(); });
    notice = () => { p.hidden = Object.keys(names).every(has); p.textContent = `現在是${name}的數字，改成你的。`; };
    notice();
  };
  // 30 秒的步數 → 現在的步頻和建議：多 5%，但不超過每分鐘 175 步
  const cadence = n => { const now = n * 2, odd = now < 130, fast = now >= 170; return { now, odd, fast, goal: odd ? 160 : fast ? now : Math.min(175, Math.round(now * 1.05)) }; };
  // 選項的顯示順序；data-i 仍是原本的編號，回覆才對得上
  const options = (el, list, order) => { el.innerHTML = order.map(i => `<button data-i="${i}" aria-pressed="false">${list[i]}</button>`).join(''); };
  // 開場的猜題（#guess、#guessA、#guessW）：list 是 [選項, 回饋]，選了才出現回饋和數字說明。文字寫小安，這裡會換成現在的主角
  const guess = (list, order) => {
    const el = document.getElementById('guess'); options(el, list.map(x => x[0]), order);
    el.onclick = e => { const b = e.target.closest('button'); if (!b) return; [...el.children].forEach(x => x.setAttribute('aria-pressed', x === b)); document.getElementById('guessA').textContent = list[+b.dataset.i][1].replaceAll(NAMES.f, name); document.getElementById('guessW').hidden = false; };
  };
  // 故事最下面固定一條：現在第幾格、往下滑才會繼續。各段的程式切換 .cap 的 on，這裡跟著更新
  const cue = () => {
    const stage = document.getElementById('stage'); if (!stage) return;
    const caps = [...stage.querySelectorAll('.cap')], d = document.createElement('div'); d.id = 'cue'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = `<div>${caps.map(() => '<i></i>').join('')}</div><span></span>`; stage.append(d);
    const draw = () => { const k = caps.findIndex(c => c.classList.contains('on')); if (k < 0) return; [...d.firstChild.children].forEach((e, i) => e.classList.toggle('on', i <= k)); d.lastChild.textContent = k === 0 ? '往下滑，畫面會跟著動' : k === caps.length - 1 ? '試完再往下滑' : '繼續往下滑'; };
    const see = new MutationObserver(draw); caps.forEach(c => see.observe(c, { attributes: true, attributeFilter: ['class'] })); draw();
  };
  cue();
  // 手機橫放時高度不夠，圖和操作放不下，請讀者轉直
  const turn = () => {
    const story = document.getElementById('story'), stage = document.getElementById('stage'); if (!stage) return;
    const d = document.createElement('div'); d.id = 'turn'; d.innerHTML = '<div><strong>把手機轉成直的</strong><p>這段故事要直著看，圖和操作才放得下。不方便轉的話，可以先看下面的重點。</p><a class="go" href="#map">先看重點</a></div>'; stage.append(d);
    // 轉向會改變故事長度，記住看到哪裡，轉回來才接得上
    const q = matchMedia('(max-height:479px) and (min-aspect-ratio:3/2)'), at = () => { const r = story.getBoundingClientRect(); return r.bottom > innerHeight * .5 ? Math.max(0, -r.top / (r.height - innerHeight)) : -1; };
    let p = 0, hold = q.matches; addEventListener('scroll', () => { if (!q.matches && !hold) p = at(); }, { passive: true });
    q.onchange = () => {
      hold = true; if (p >= 0) scrollTo({ top: story.offsetTop + (q.matches ? 0 : (story.offsetHeight - innerHeight) * Math.min(1, p)), behavior: 'instant' });
      if (!q.matches) setTimeout(() => { hold = false; }, 300);
    };
  };
  turn();
  const bpm = f => Math.round((me.max || 220 - me.age) * f);
  const CHAPTERS = [
    ['出門前', '最大心率、心率區間', 'before-run.html'], ['起跑太快', '配速、心率、體感', 'too-fast.html'], ['慢下來', '有氧、無氧、輕鬆與強度', 'slow-down.html'],
    ['腳步變重', '步頻、步幅、觸地時間', 'heavy-steps.html'], ['跑完', '訓練效果、恢復時間', 'after-run.html'], ['睡一覺', '睡眠時數、規律、階段', 'sleep.html'],
    ['隔天早上', '靜止心率、HRV', 'morning.html'], ['四週後', '週跑量、進步趨勢', 'four-weeks.html'], ['設定手錶', 'Forerunner 165 設定步驟', 'watch.html']];
  // 五個時刻＋附錄：[名稱, 收錄哪幾段（CHAPTERS 的編號）]。段落編號不能重排，runner-seen 存的就是它
  const MOMENTS = [['出門前', [0]], ['跑步中', [1, 2, 3]], ['跑完看紀錄', [4]], ['隔天睡醒', [5, 6]], ['跑一個月後', [7]], ['附錄：設定手錶', [8]]];
  // 主角是小安（女生）或小帥（男生）：只換名字和樣子（css 的 .pony 馬尾），不影響任何算法。預設小安，想換的人在首頁換
  // HTML 裡一律寫小安，這裡統一換；JS 裡的文字用 C.name
  if (name !== NAMES.f) {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, n => n.parentNode.closest('script,style') ? 2 : 1);
    while (w.nextNode()) if (w.currentNode.data.includes(NAMES.f)) w.currentNode.data = w.currentNode.data.replaceAll(NAMES.f, name);
    document.querySelectorAll('[aria-label*="小安"]').forEach(e => e.setAttribute('aria-label', e.getAttribute('aria-label').replaceAll(NAMES.f, name)));
  }
  const look = () => document.documentElement.classList.toggle('her', me.who === 'f');
  look(); addEventListener('me-change', look);
  return { name, NAMES, get me() { return me; }, save, has, demo, options, guess, cadence, bpm, CHAPTERS, MOMENTS };
})();
