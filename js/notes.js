// 筆記：九張卡的內容、看過的紀錄。每段結尾放一張，「我的筆記」放全部
window.Notes = (() => {
  const C = window.Common, KEY = 'runner-seen', b = C.bpm, own = () => C.has('age') || !!C.me.max;
  // 名詞的定義：筆記卡和總整理共用，只寫在這裡。寫明確的定義（是什麼、怎麼算、單位），不用譬喻
  const DEF = {
    心率: '心臟每分鐘跳動的次數，單位是 bpm（下/分鐘）。',
    最大心率: '全力運動時，心臟每分鐘最多能跳動的次數。常用「220 − 年齡」估算。',
    心率區間: '依心率占最大心率的百分比，把運動強度分成五級。每級差 10%，區間 2 是 60% 到 70%。',
    配速: '跑 1 公里所花的時間，單位是「分:秒/公里」。',
    體感: '自己感覺到的吃力程度。可以用能不能講完一整句話來判斷。',
    步頻: '每分鐘踩地的總步數，左右腳合計，單位是「步/分鐘」。',
    步幅: '一隻腳落地，到另一隻腳落地之間的距離。',
    垂直振幅: '跑步時，軀幹上下移動的距離，單位是公分。',
    觸地時間: '跑步的每一步中，腳接觸地面的時間，單位是毫秒（1000 毫秒是 1 秒）。',
    有氧: '身體主要使用氧氣來產生能量的運動狀態。強度較低，可以維持很久。',
    無氧: '能量需求很高時，身體額外動用「不使用氧氣」的途徑來產生能量。強度高，只能維持很短的時間。',
    強度課: '安排了幾段快跑的訓練，段與段之間用慢跑或走路恢復，例如間歇跑。',
    訓練負荷: '一次訓練對身體的總刺激量。這裡的算法是「吃力程度（1 到 10 分）× 分鐘數」。',
    超補償: '訓練後體能先下降，經過休息，再回升到比訓練前高一點的現象。',
    訓練效果: '手錶評估這次活動對體能的影響，有氧和無氧各給 0 到 5 分。',
    恢復時間: '手錶估算的時數：距離適合做下一次強度課，還要多久。',
    淺睡: '睡眠的第 1 期和第 2 期（N1、N2），比較容易被叫醒。',
    深睡: '睡眠的第 3 期（N3），腦波最慢、最難被叫醒，身體的修復主要在這時進行。',
    做夢睡眠: '快速動眼期（REM）。眼球快速轉動、大腦活躍，身體肌肉暫時不能動，大部分的夢發生在這時。',
    睡眠分數: '手錶依睡眠的長度、品質和恢復狀況算出的分數，滿分 100。',
    靜止心率: '清醒、完全放鬆不動時，心臟每分鐘跳動的次數。',
    HRV: '心率變異度：相鄰兩次心跳的間隔時間，變化有多大。單位是毫秒。',
    'HRV 狀態': '最近七天睡眠時的 HRV 平均，跟你自己長期的正常範圍比較後的結果。',
    壓力: '手錶用心率變異度推估的身體緊張程度，0 到 100，越高越緊張。',
    'Body Battery': '手錶用心率變異度、壓力、睡眠和活動量推估的剩餘體能，5 到 100。',
    週跑量: '一週內跑步的總距離，單位是公里。',
    同心率配速: '心率維持在同一個數字時，跑出來的配速。',
    'VO2 Max': '最大攝氧量：全力運動時，每公斤體重每分鐘最多能使用幾毫升的氧氣。手錶顯示的是推估值。' };
  // line 是決策口訣，but 是例外提醒，會自動放進筆記卡上面的口訣卡
  // words 只列名詞，定義從 DEF 拿。q 是翻開前的提問；mine 回傳 [是不是讀者自己的, 內容]
  const LIST = [
    { c: '#d3dde6', q: '為什麼不能照抄朋友的心率？', line: '別抄朋友的心率：用自己的最大心率，算自己的區間。', but: '跟感覺對不上，就信身體。能輕鬆講完整句話，就是輕鬆跑。', words: ['最大心率', '心率區間'], mine: () => [own(), `最大心率 ${b(1)}，輕鬆跑 ${b(.6)}–${b(.7)}`], watch: '心率、心率區間' },
    { c: '#ffb3a8', q: '剛起跑心率很低，可以加速嗎？', line: '剛起跑心率低，別加速。講不完一句話，就放慢。', but: '慢到要用走的也算數，跑一段、走一段都可以。', words: ['配速', '體感'], mine: () => [own(), `心率超過 ${b(.7)} 就放慢，用走的也可以`], watch: '配速、心率' },
    { c: '#ffc3cc', q: '跑這麼慢，真的有用嗎？', line: '大部分輕鬆，才能常常跑。強度課一週一次就夠。', but: '還不能連續慢跑 30 分鐘，就先不排強度課。', words: ['有氧', '無氧', '強度課'], mine: () => { const m = C.me, can = m.base === 1, d = can ? m.days : Math.min(3, m.days); return C.has('days') ? [true, `一週 ${d} 天、每次 ${can ? m.mins : Math.min(30, m.mins || 30)} 分鐘，${can && d > 2 ? '其中一次強度' : '全部輕鬆'}`] : [false, '一週 4 天，三次輕鬆、一次強度']; }, watch: '心率區間，大多停在區間 2' },
    { c: '#8fe3d8', q: '腳步很重的時候，先調什麼？', line: '腳步重，速度不變，步子縮小，步頻先加 5%。', but: '每分鐘已經 170 步以上，就不用再加。', words: ['步頻', '步幅'], mine: () => { const s = C.cadence(C.me.steps || 76); return [C.has('steps'), s.odd ? '填的步數偏低，回去檢查是不是只數了一隻腳' : s.fast ? `現在每分鐘 ${s.now} 步，不用再加` : `現在每分鐘 ${s.now} 步，可以試 ${s.goal} 步`]; }, watch: '步頻' },
    { c: '#ffd970', q: '是跑步的時候變強，還是休息的時候？', line: '恢復時間還沒歸零：可以輕鬆跑，先別練強度課。', but: '腿還很重，就算歸零了，也再等一天。', words: ['訓練效果', '恢復時間', '訓練負荷', '超補償'], mine: () => { const f = C.me.lastFeel || 7, m = C.me.lastMin || 40; return [C.has('lastMin'), `最近一次：${f} 分累 × ${m} 分鐘，負荷 ${f * m}`]; }, watch: '訓練效果、恢復時間' },
    { c: '#a8d0ff', q: '昨晚沒睡好，今天的強度課怎麼辦？', line: '昨晚沒睡好：強度課改成輕鬆跑或休息，今晚早點睡。', but: '連續好幾天都睡不好，就把這週的量也減少。', words: ['睡眠分數', '深睡', '做夢睡眠', '淺睡'], mine: () => [C.has('bed'), `${C.me.bed || '23:30'} 上床，${C.me.wake || '07:00'} 起床`], watch: '睡眠分數、睡眠時數' },
    { c: '#ffc2a3', q: '早上哪三件事，決定今天怎麼練？', line: '靜止心率、HRV、身體感覺：兩個不對勁，就減量。', but: '腿很重，只有這一項也要減量。生病就休息。', words: ['靜止心率', 'HRV', 'HRV 狀態', '壓力', 'Body Battery'], mine: () => { const r = C.me.rest || 58; return [C.has('rest'), `平常 ${r} 下，早上到 ${r + 5} 下以上要留意`]; }, watch: '靜止心率、HRV 狀態、Body Battery' },
    { c: '#cdbcf5', q: '今天跑比較慢，是退步了嗎？', line: '看四週的方向：同樣心率跑得更快，就是進步。', but: '整個人都很累時會變慢，先輕鬆一週再看。', words: ['週跑量', '同心率配速', 'VO2 Max'], mine: () => [C.has('weeks'), `最近四週：${(C.me.weeks || [12, 13, 14, 16]).join('、')} 公里`], watch: '週跑量、VO2 Max' },
    { c: '#a5e08c', q: '剛買手錶，最先要設定什麼？', line: '先填對最大心率，再設心率區間和睡眠時間。', but: '跑一陣子後，好幾次出現更高的心率，就往上調。', words: ['最大心率', '心率區間'], mine: () => [own(), `手錶上的最大心率填 ${b(1)}`], watch: '使用者設定檔、睡眠模式' }];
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
  const body = (i, line = true) => { const n = LIST[i], [ok, t] = n.mine(); return `${line ? `<p class="line">${n.line}</p>${n.but ? `<p class="but">${n.but}</p>` : ''}` : ''}<dl><dt>學到的詞</dt><dd class="words">${n.words.map(w => `<p><strong>${w}</strong>${DEF[w]}</p>`).join('')}</dd><dt>${ok ? '你的數字' : `${C.name}的例子`}</dt><dd class="own">${t}</dd><dt>手錶上看</dt><dd>${n.watch}</dd></dl>`; };

  // 段落頁：在「下一段」前面放這一段的卡
  const next = document.getElementById('next'), here = C.CHAPTERS.findIndex(c => c[2] === (location.pathname.split('/').pop() || 'index.html'));
  if (next && here >= 0) {
    // 最上面固定一條，隨時能回總整理
    const bar = document.createElement('nav'); bar.id = 'bar'; bar.setAttribute('aria-label', '課程');
    bar.innerHTML = `<span><a href="index.html">首頁</a>${here + 1}/${LIST.length} ${C.CHAPTERS[here][0]}</span><a href="notes.html#final">總整理</a>`;
    document.body.prepend(bar);
    let y = scrollY; addEventListener('scroll', () => { const d = scrollY - y; if (Math.abs(d) > 6) { bar.classList.toggle('show', d < 0); y = scrollY; } }, { passive: true });
    const s = document.createElement('section'); s.id = 'note';
    const L = LIST[here];
    s.innerHTML = `${L.but ? `<h2>下次看到，這樣決定</h2><div class="take"><p>${L.line}</p><p><b>例外</b>${L.but}</p></div><h3>這一段的筆記</h3>` : '<h2>這一段的筆記</h2>'}<article class="card" style="--c:${LIST[here].c}">${art(here)}<div id="noteBody"></div></article><p id="noteLink" role="status"></p>`;
    next.before(s);
    const draw = () => { document.getElementById('noteBody').innerHTML = body(here, !L.but); }, count = () => { const n = seen().length; s.querySelector('[role=status]').textContent = seen().includes(here) ? `已收進筆記，共 ${n} 張，還有 ${LIST.length - n} 張。`.replace('，還有 0 張', '，全部收齊了') : '看到這裡就會自動收好。'; };
    draw(); count(); addEventListener('me-change', draw);
    const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { mark(here); count(); io.disconnect(); } }, { threshold: .35 }); io.observe(s.querySelector('.take') || s.querySelector('.card'));
  }
  return { LIST, DEF, art, body, seen, own };
})();
