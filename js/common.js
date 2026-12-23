// 各段共用：讀者自己的數字、故事地圖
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
  // 還沒填的時候標明是示範：names 是 { 欄位: 中文名 }，keep 會把畫面上現有的數字存成讀者的
  const demo = (names, keep) => {
    const p = document.createElement('p'), t = document.createElement('span'), b = document.createElement('button'); p.id = 'demo'; b.textContent = '剛好一樣，就用這些'; b.onclick = keep; p.append(t, b); document.getElementById('me').before(p);
    notice = () => { const left = Object.keys(names).filter(k => !has(k)); p.hidden = !left.length; t.textContent = `${left.map(k => names[k]).join('、')}先用${name}的數字示範，改成你的才準。`; };
    notice();
  };
  // 30 秒的步數 → 現在的步頻和建議：多 5%，但不超過每分鐘 175 步
  const cadence = n => { const now = n * 2, odd = now < 130, fast = now >= 170; return { now, odd, fast, goal: odd ? 160 : fast ? now : Math.min(175, Math.round(now * 1.05)) }; };
  // 選項的顯示順序；data-i 仍是原本的編號，回覆才對得上
  const options = (el, list, order) => { el.innerHTML = order.map(i => `<button data-i="${i}" aria-pressed="false">${list[i]}</button>`).join(''); };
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
    ['出門前', '最大心率、心率區間', 'index.html'], ['起跑太快', '配速、心率、體感', 'too-fast.html'], ['慢下來', '有氧、無氧、輕鬆與強度', 'slow-down.html'],
    ['腳步變重', '步頻、步幅、觸地時間', 'heavy-steps.html'], ['跑完', '訓練刺激、恢復時間', 'after-run.html'], ['睡一覺', '睡眠時數、規律、階段', 'sleep.html'],
    ['隔天早上', '靜止心率、HRV', 'morning.html'], ['四週後', '週跑量、進步趨勢', 'four-weeks.html'], ['戴上手錶', '用 Forerunner 165 驗收', 'watch.html']];
  const map = (el, here) => { el.innerHTML = CHAPTERS.map(([t, d, url], i) => `<li class="${i === here ? 'now' : ''}"><i aria-hidden="true">${i + 1}</i><b>${url && i !== here ? `<a href="${url}">${t}</a>` : t}</b>${d}${i === here ? '（你在這裡）' : ''}</li>`).join(''); };
  // 主角是小安（女生）或小帥（男生）：只換名字和樣子（css 的 .pony 馬尾），不影響任何算法。第一次進首頁會先問
  // HTML 裡一律寫小安，這裡統一換；JS 裡的文字用 C.name
  if (name !== NAMES.f) {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, n => n.parentNode.closest('script,style') ? 2 : 1);
    while (w.nextNode()) if (w.currentNode.data.includes(NAMES.f)) w.currentNode.data = w.currentNode.data.replaceAll(NAMES.f, name);
    document.querySelectorAll('[aria-label*="小安"]').forEach(e => e.setAttribute('aria-label', e.getAttribute('aria-label').replaceAll(NAMES.f, name)));
  }
  const look = () => document.documentElement.classList.toggle('her', me.who === 'f');
  look(); addEventListener('me-change', look);
  const face = f => `<svg viewBox="-75 -150 150 150" aria-hidden="true">${f ? '<path d="M14-130C50-146 62-104 44-70C42-90 34-104 16-112Z" fill="#23130d"/>' : ''}<path d="M-62 0V-34Q-60-66-24-70H24Q60-66 62-34V0Z" fill="#fff"/><path d="M-11-86V-66Q0-56 11-66V-86Z" fill="#a9653f"/><circle cx="0" cy="-108" r="27" fill="#cf8558"/><path d="M-29-106C-34-148 34-148 29-106C22-124-14-128-29-106Z" fill="#23130d"/><path d="M-14-106h9M5-106h9" stroke="#23130d" stroke-width="3" stroke-linecap="round"/><path d="M-6-93q6 5 12 0" stroke="#4a1512" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
  const askWho = () => {
    const d = document.createElement('dialog'); d.id = 'who'; d.setAttribute('aria-labelledby', 'whoT');
    d.innerHTML = `<h2 id="whoT" tabindex="-1" autofocus>這次跟誰一起跑？</h2><p>選一個人陪你跑完九段。之後在最上面也能換。</p><div>${[['m', '男生'], ['f', '女生']].map(([v, t]) => `<button data-v="${v}" aria-pressed="${has('who') && me.who === v}">${face(v === 'f')}<span>${NAMES[v]}<small>${t}</small></span></button>`).join('')}</div><p class="aside">只換名字和樣子。課程的算法男女都一樣，重點是換成你自己的數字。</p>`;
    d.onclick = e => { const b = e.target.closest('button'); if (b) { save({ who: b.dataset.v }); d.close(); if (NAMES[me.who] !== name) location.reload(); } };
    d.onclose = () => d.remove();
    document.body.append(d); d.showModal();
  };
  if (document.getElementById('stage') && !has('who') && /^(index\.html)?$/.test(location.pathname.split('/').pop())) askWho();
  return { name, askWho, get me() { return me; }, save, has, demo, options, cadence, bpm, map, CHAPTERS };
})();
