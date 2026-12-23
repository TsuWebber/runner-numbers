// 筆記：九張卡的內容、看過的紀錄。每段結尾放一張，「我的筆記」放全部
window.Notes = (() => {
  const C = window.Common, KEY = 'runner-seen', b = C.bpm, own = () => C.has('age') || !!C.me.max;
  // q 是翻開前的提問；mine 回傳 [是不是讀者自己的, 內容]
  const LIST = [
    { c: '#d3dde6', q: '為什麼不能照抄朋友的心率？', line: '每個人的天花板不同，同一個心率，累的程度也不同。', words: [['最大心率', '你的天花板，先用 220 減年齡估'], ['心率區間', '把天花板分成五層，區間 2 是輕鬆跑']], mine: () => [own(), `最大心率 ${b(1)}，輕鬆跑 ${b(.6)}–${b(.7)}`], watch: '心率、心率區間' },
    { c: '#ffb3a8', q: '剛起跑心率很低，可以加速嗎？', line: '心率會慢幾分鐘才跟上。講不完一句話，就放慢。', words: [['配速', '跑 1 公里要幾分鐘，數字越小越快'], ['體感', '能不能講完整句話']], mine: () => [own(), `心率超過 ${b(.7)} 就放慢，用走的也可以`], watch: '配速、心率' },
    { c: '#ffc3cc', q: '跑這麼慢，真的有用嗎？', line: '大部分輕鬆，才能常常跑。強度課一週一次就夠。', words: [['有氧', '氧氣夠用，能跑很久'], ['無氧', '不靠氧氣補上來，快但撐不久'], ['強度課', '中間有幾段快跑的課']], mine: () => { const m = C.me, can = m.base === 1, d = can ? m.days : Math.min(3, m.days); return C.has('days') ? [true, `一週 ${d} 天、每次 ${can ? m.mins : Math.min(30, m.mins || 30)} 分鐘，${can && d > 2 ? '其中一次強度' : '全部輕鬆'}`] : [false, '一週 4 天，三次輕鬆、一次強度']; }, watch: '心率區間，大多停在區間 2' },
    { c: '#8fe3d8', q: '腳步很重的時候，先調什麼？', line: '速度不變，步子縮小一點，腳就輕了。', words: [['步頻', '一分鐘踩幾步，兩隻腳一起算'], ['步幅', '一步跨多遠']], mine: () => { const s = C.cadence(C.me.steps || 76); return [C.has('steps'), s.odd ? '填的步數偏低，回去檢查是不是只數了一隻腳' : s.fast ? `現在每分鐘 ${s.now} 步，不用再加` : `現在每分鐘 ${s.now} 步，可以試 ${s.goal} 步`]; }, watch: '步頻' },
    { c: '#ffd970', q: '是跑步的時候變強，還是休息的時候？', line: '跑完先變弱，休息才變強。練得越重，休得越久。', words: [['訓練負荷', '累的程度乘以分鐘'], ['超補償', '休息後，比原本多補的那一點'], ['恢復時間', '多久後適合再練強度課']], mine: () => { const f = C.me.lastFeel || 7, m = C.me.lastMin || 40; return [C.has('lastMin'), `最近一次：${f} 分累 × ${m} 分鐘，負荷 ${f * m}`]; }, watch: '恢復時間' },
    { c: '#a8d0ff', q: '昨晚沒睡好，今天的強度課怎麼辦？', line: '改成輕鬆跑或休息，今晚早點睡。先固定起床時間。', words: [['深睡', '修補身體，前半夜最多'], ['REM', '做夢的階段，後半夜最多'], ['淺睡', '占一半以上，連接其他階段']], mine: () => [C.has('bed'), `${C.me.bed || '23:30'} 上床，${C.me.wake || '07:00'} 起床`], watch: '睡眠時數和規律' },
    { c: '#ffc2a3', q: '早上哪三件事，決定今天怎麼練？', line: '靜止心率、HRV、身體感覺。腿很重，就不練強度課。', words: [['靜止心率', '放鬆時一分鐘跳幾下，突然變高可能還沒恢復'], ['HRV', '每次心跳間隔的起伏，太累時會變小']], mine: () => { const r = C.me.rest || 58; return [C.has('rest'), `平常 ${r} 下，早上到 ${r + 5} 下以上要留意`]; }, watch: '靜止心率、HRV' },
    { c: '#cdbcf5', q: '今天跑比較慢，是退步了嗎？', line: '看四週的方向，不看一天的好壞。', words: [['週跑量', '一週總共跑幾公里，慢慢加'], ['同心率配速', '一樣用力時能跑多快，變快就是進步'], ['VO2 Max', '有氧能力的大方向，差 1 不用在意']], mine: () => [C.has('weeks'), `最近四週：${(C.me.weeks || [12, 13, 14, 16]).join('、')} 公里`], watch: '週跑量、VO2 Max' },
    { c: '#a5e08c', q: '分數和身體感覺不一樣，聽誰的？', line: '分數幫你快速看，決定還是看身體。', words: [['訓練效果', '這趟練到什麼，0 到 5 分'], ['睡眠分數', '昨晚睡得如何，滿分 100'], ['HRV 狀態', '七天平均跟自己的平常比'], ['Body Battery', '還剩多少體力，5 到 100']], mine: () => [own(), `手錶上的最大心率填 ${b(1)}`], watch: '早晨報告、跑步畫面、恢復時間' }];
  // 每段的代表畫面，一看就想起來
  const K = '#0b1b1c', bars = (a, f) => a.map(f).join('');
  const ART = [
    bars(['#5b6b6d', '#6db6f7', '#8fcf9f', '#f0b070', '#e58a80'], (c, i) => `<rect x="42" y="${92 - i * 20}" width="76" height="18" fill="${c}" stroke="${K}" stroke-width="${i === 1 ? 5 : 2}"/>`) + `<path d="M30 112H130" stroke="${K}" stroke-width="5"/>`,
    `<path d="M10 100C40 96 44 36 84 28S130 24 150 24" fill="none" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path d="M10 62H150" stroke="${K}" stroke-width="3" stroke-dasharray="6 7"/><circle cx="150" cy="24" r="8" fill="#fff" stroke="${K}" stroke-width="4"/>`,
    bars([24, 50, 76, 102], (y, i) => `<path d="M8 ${y}q36 ${i % 2 ? 16 : -16} 72 0t72 0" fill="none" stroke="#b3123f" stroke-width="9" stroke-linecap="round"/><circle cx="${30 + i * 30}" cy="${y + 13}" r="5" fill="#fff"/>`),
    bars([0, 1, 2, 3, 4], i => `<ellipse cx="${22 + i * 29}" cy="${i % 2 ? 78 : 44}" rx="13" ry="7" fill="${i === 3 ? '#fff' : K}" stroke="${K}" stroke-width="3"/>`),
    `<path d="M6 60H20C34 60 34 106 54 106S74 60 88 60Z" fill="#d6275a"/><path d="M88 60C100 22 128 22 142 60Z" fill="#0f8a72"/><path d="M6 60H20C34 60 34 106 54 106S74 60 88 60C100 22 128 22 142 60H154" fill="none" stroke="${K}" stroke-width="5"/>`,
    bars([[10, 24, 0], [38, 34, 2], [76, 18, 0], [98, 16, 1], [118, 14, 0], [136, 18, 1]], ([x, w, l]) => `<rect x="${x}" y="${26 + l * 28}" width="${w}" height="20" rx="4" fill="${['#fff', '#ff8fb5', '#2f6bff'][l]}" stroke="${K}" stroke-width="3"/>`) + `<path d="M6 116H156" stroke="${K}" stroke-width="5"/>`,
    bars([52, 74, 40, 84, 60, 36, 70], (h, i) => `<rect x="${10 + i * 21}" y="${108 - h}" width="16" height="${h}" fill="#b3123f"/>`) + `<path d="M6 110H156" stroke="${K}" stroke-width="5"/>`,
    bars([78, 94, 112, 134], (x, i) => `<path d="M12 ${26 + i * 24}H${x}" stroke="#43247f" stroke-width="7" stroke-linecap="round"/><circle cx="${x}" cy="${26 + i * 24}" r="9" fill="#dcf763" stroke="${K}" stroke-width="4"/>`),
    `<path d="M58 6H102L106 114H54Z" fill="${K}"/><circle cx="80" cy="60" r="44" fill="#46595a"/><circle cx="80" cy="60" r="37" fill="#000"/><path d="M59 81A30 30 0 1 1 101 81" fill="none" stroke="#a5e08c" stroke-width="7"/><path d="M68 60l9 10 17-20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`];
  const art = i => `<svg class="art" viewBox="0 0 160 120" aria-hidden="true">${ART[i]}</svg>`;

  const seen = () => { try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? [...new Set(a.filter(i => Number.isInteger(i) && i >= 0 && i < LIST.length))] : []; } catch { return []; } };
  const mark = i => { const a = seen(); if (!a.includes(i)) { try { localStorage.setItem(KEY, JSON.stringify([...a, i])); } catch {} } };
  const body = i => { const n = LIST[i], [ok, t] = n.mine(); return `<p class="line">${n.line}</p><dl><dt>學到的詞</dt><dd>${n.words.map(([w, d]) => `<p><strong>${w}</strong>${d}</p>`).join('')}</dd><dt>${ok ? '你的數字' : `${C.name}的例子`}</dt><dd class="own">${t}</dd><dt>手錶上看</dt><dd>${n.watch}</dd></dl>`; };

  // 段落頁：在「下一段」前面放這一段的卡
  const next = document.getElementById('next'), here = C.CHAPTERS.findIndex(c => c[2] === (location.pathname.split('/').pop() || 'index.html'));
  if (next && here >= 0) {
    // 最上面固定一條，隨時能回總整理
    const bar = document.createElement('nav'); bar.id = 'bar'; bar.setAttribute('aria-label', '課程');
    bar.innerHTML = `<span>${here + 1}/${LIST.length} ${C.CHAPTERS[here][0]}</span><div><button id="whoB"></button><a href="notes.html#final">總整理</a></div>`;
    document.body.prepend(bar);
    const whoB = document.getElementById('whoB'), name = () => { whoB.textContent = `${C.name}（換人）`; whoB.setAttribute('aria-label', `${whoB.textContent}，按一下選男生或女生`); };
    name(); addEventListener('me-change', name); whoB.onclick = C.askWho;
    let y = scrollY; addEventListener('scroll', () => { const d = scrollY - y; if (Math.abs(d) > 6) { bar.classList.toggle('show', d < 0); y = scrollY; } }, { passive: true });
    const s = document.createElement('section'); s.id = 'note';
    s.innerHTML = `<h2>這一段的筆記</h2><article class="card" style="--c:${LIST[here].c}">${art(here)}<div id="noteBody"></div></article><p id="noteLink"><span role="status"></span><a href="notes.html">打開我的筆記</a></p>`;
    next.before(s);
    const draw = () => { document.getElementById('noteBody').innerHTML = body(here); }, count = () => { const n = seen().length; s.querySelector('[role=status]').textContent = seen().includes(here) ? `已收進筆記，共 ${n} 張，還有 ${LIST.length - n} 張。`.replace('，還有 0 張', '，全部收齊了') : '看到這裡就會自動收好。'; };
    draw(); count(); addEventListener('me-change', draw);
    const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { mark(here); count(); io.disconnect(); } }, { threshold: .35 }); io.observe(s.querySelector('.card'));
  }
  return { LIST, art, body, seen, own };
})();
