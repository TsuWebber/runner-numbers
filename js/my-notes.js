(() => {
  const $ = id => document.getElementById(id), C = window.Common, N = window.Notes, b = C.bpm, all = N.LIST.length;
  const seen = N.seen(), left = N.LIST.map((_, i) => i).filter(i => !seen.includes(i)), name = i => C.CHAPTERS[i][0], url = i => C.CHAPTERS[i][2];
  $('state').textContent = !left.length ? '九段都看完了。總整理在下面，可以印出來或存在手機。' : seen.length ? `收了 ${seen.length} 張，還有 ${left.length} 張。收齊後，這裡會多一張總整理。` : '還沒有筆記。每看完一段，就會自動收一張進來。';
  $('dots').innerHTML = N.LIST.map((n, i) => `<i class="${seen.includes(i) ? 'on' : ''}" style="--c:${n.c}"></i>`).join('');
  $('go').href = left.length ? url(left[0]) : url(0); $('go').textContent = left.length ? `${seen.length ? '接著看' : '從頭開始'}：${name(left[0])}` : '從頭複習';

  // 總整理一：名詞表。[名詞, 手錶上的英文, 是什麼, 怎麼看, 第幾段]
  const m = C.me, rest = m.rest || 58, TERMS = [
    ['跑步時', [
      ['心率', 'Heart Rate', '心臟現在一分鐘跳幾下。', '越高，身體越用力。', 2],
      ['最大心率', 'Max HR', '心臟一分鐘最多能跳幾下，是你的天花板。', `${N.own() ? '你的' : `${C.name}的`}是 ${b(1)}。`, 1],
      ['心率區間', 'HR Zones', '把最大心率分成五層，看現在有多用力。', `輕鬆跑在區間 2，也就是 ${b(.6)}–${b(.7)}。`, 1],
      ['配速', 'Pace', '跑 1 公里要幾分鐘。', '數字越小，跑得越快。', 2],
      ['步頻', 'Cadence', '一分鐘踩幾步，兩隻腳一起算。', '覺得腳步重，先試著多 5%。', 4],
      ['步幅', 'Stride Length', '一步跨多遠。', '速度不變時，步頻越高，步幅越小。', 4],
      ['垂直振幅', 'Vertical Oscillation', '跑步時，身體上下彈多高。', '彈得越高，越多力氣沒有用來往前。', 4],
      ['觸地時間', 'Ground Contact Time', '每一步，腳踩在地上多久。', '短一點，通常腳步更輕快。', 4]]],
    ['練習的種類', [
      ['有氧', 'Aerobic', '主要靠氧氣產生能量，能跑很久。', '輕鬆跑練的就是這個。', 3],
      ['無氧', 'Anaerobic', '需求太高時，身體加開的不靠氧氣的方式。', '來得快，但撐不久，像衝刺。', 3],
      ['強度課', '', '中間有幾段快跑的課。', '一週一次就夠，前後排輕鬆跑或休息。', 3]]],
    ['跑完和恢復', [
      ['訓練負荷', '', '這趟有多重：累的程度（1 到 10）乘以分鐘。', '跟自己的上一週比，不要突然變多。', 5],
      ['超補償', '', '休息之後，能力比原本多補回來的那一點。', '變強發生在休息時，不是跑步當下。', 5],
      ['訓練效果', 'Training Effect', '這趟練到什麼，0 到 5 分，分有氧和無氧。', '3 到 3.9 分代表有進步，5 分是過頭了。', 9],
      ['恢復時間', 'Recovery Time', '建議隔多久，再跑下一次強度課。', '這段時間可以休息或輕鬆跑。', 9]]],
    ['睡覺時', [
      ['淺睡', 'Light', '容易叫醒的睡眠。', '佔整晚一半以上，很正常。', 6],
      ['深睡', 'Deep', '修補身體的睡眠，很難叫醒。', '大多在前半夜。', 6],
      ['做夢睡眠', 'REM', '眼睛會動、最常做夢，幫忙記憶和學習。', '大多在後半夜，太早起就會少掉。', 6],
      ['睡眠分數', 'Sleep Score', '昨晚睡得如何，滿分 100。', '80 分以上算良好。', 9]]],
    ['早上和平常', [
      ['靜止心率', 'Resting HR', '放鬆躺著時，心臟一分鐘跳幾下。', `${C.has('rest') ? '你' : C.name}平常 ${rest}，到 ${rest + 5} 以上要留意。`, 7],
      ['HRV', '心率變異度', '每次心跳的間隔，忽長忽短的程度。', '比自己的平常低，可能還沒恢復。不要跟別人比。', 7],
      ['HRV 狀態', 'HRV Status', '最近七天的 HRV，跟你自己的平常比。', '「平衡」就是在平常範圍內。', 9],
      ['壓力', 'Stress', '用心跳估身體緊不緊繃，0 到 100。', '量的是身體反應，不是心情。', 9],
      ['Body Battery', '身體能量', '現在還剩多少體力，5 到 100。', '睡覺會充電，跑步和壓力會耗電。', 9]]],
    ['看有沒有進步', [
      ['週跑量', '', '一週總共跑幾公里。', '慢慢加，每週最多一成左右。', 8],
      ['同心率配速', '', '一樣用力時，能跑多快。', '隔四週比一次，變快就是進步。', 8],
      ['VO2 Max', '', '身體最多能用掉多少氧氣，代表有氧能力。', '越高越好。男女的標準不同，跟自己比。幾個月看一次，差 1 不用在意。', 8]]]];
  $('terms').innerHTML = TERMS.map(([g, a]) => `<h3>${g}</h3><dl>${a.map(([t, en, what, how, n]) => `<div><dt>${t}${en ? `<small>${en}</small>` : ''}</dt><dd>${what}</dd><dd>${how}</dd><dd><a href="${url(n - 1)}">第 ${n} 段</a></dd></div>`).join('')}</dl>`).join('');

  // 總整理二：以什麼時候為主
  const hard = C.has('base') && !m.base ? '現在先不排強度課，能連續慢跑 30 分鐘後再加' : '強度課一週一次，前後排輕鬆跑或休息';
  $('final').querySelector('tbody').innerHTML = [
    ['跑步前', '心率區間', `輕鬆跑停在 ${b(.6)}–${b(.7)}`, hard],
    ['跑步中', '心率、講不講得完一句話', `超過 ${b(.7)}，或句子講不完，就放慢`, '前三分鐘心率還沒跟上，先壓住速度'],
    ['跑完', '訓練效果、恢復時間', '練得越重，下一次強度課隔越久', '腿還重，就再等一天'],
    ['早上', '身體感覺、靜止心率、HRV', `腿很重，或心率到 ${rest + 5} 又加上別的不對勁，就減量`, '生病、三個都不對勁：休息'],
    ['每個月', '同心率配速、週跑量、VO2 Max', '看四週的方向，不看一天', '跑量想加，每週最多一成左右']
  ].map(([w, n, d, e]) => `<tr><th scope="row">${w}</th><td>${n}</td><td><b>${d}</b>${e}</td></tr>`).join('');
  const lack = [N.own() ? '' : '年齡', C.has('rest') ? '' : '靜止心率'].filter(Boolean);
  $('whose').innerHTML = lack.length ? `${lack.join('和')}還是${C.name}的例子。${N.own() ? '' : '<a href="index.html#me">填年齡</a>　'}${C.has('rest') ? '' : '<a href="morning.html#me">填靜止心率</a>'}` : '心率都是用你填的數字算的。';
  const open = () => { $('final').hidden = false; $('peek').hidden = true; };
  if (!left.length || location.hash === '#final') open(); // notes.html#final 直接開到總整理
  $('peek').onclick = () => { open(); $('final').querySelector('h2').focus(); $('final').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
  $('print').onclick = () => window.print();

  $('folds').innerHTML = N.LIST.map((n, i) => seen.includes(i)
    ? `<details class="fold" style="--c:${n.c}"><summary>${N.art(i)}<h3>${i + 1}. ${name(i)}</h3><p>${n.q}</p><span></span></summary><div>${N.body(i)}<p style="margin:16px 0 0"><a href="${url(i)}">回去看這一段</a></p></div></details>`
    : `<div class="fold no">${N.art(i)}<h3>${i + 1}. ${name(i)}</h3><p>還沒看</p><a href="${url(i)}">去看這一段</a></div>`).join('');
  if (location.hash === '#final') $('final').scrollIntoView();
})();
