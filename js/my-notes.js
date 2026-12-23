(() => {
  const $ = id => document.getElementById(id), C = window.Common, N = window.Notes, b = C.bpm, all = N.LIST.length;
  const seen = N.seen(), left = N.LIST.map((_, i) => i).filter(i => !seen.includes(i)), name = i => C.CHAPTERS[i][0], url = i => C.CHAPTERS[i][2];
  $('state').textContent = !left.length ? '九段都看完了。總整理在下面，可以印出來或存在手機。' : seen.length ? `收了 ${seen.length} 張，還有 ${left.length} 張。收齊後，這裡會多一張總整理。` : '還沒有筆記。每看完一段，就會自動收一張進來。';
  $('dots').innerHTML = N.LIST.map((n, i) => `<i class="${seen.includes(i) ? 'on' : ''}" style="--c:${n.c}"></i>`).join('');
  $('go').href = left.length ? url(left[0]) : url(0); $('go').textContent = left.length ? `${seen.length ? '接著看' : '從頭開始'}：${name(left[0])}` : '從頭複習';

  // 總整理：以什麼時候為主，不照段落排
  const m = C.me, rest = m.rest || 58, hard = C.has('base') && !m.base ? '現在先不排強度課，能連續慢跑 30 分鐘後再加' : '強度課一週一次，前後排輕鬆跑或休息';
  $('final').querySelector('tbody').innerHTML = [
    ['跑步前', '心率區間', `輕鬆跑停在 ${b(.6)}–${b(.7)}`, hard],
    ['跑步中', '心率、講不講得完一句話', `超過 ${b(.7)}，或句子講不完，就放慢`, '前三分鐘心率還沒跟上，先壓住速度'],
    ['跑完', '訓練效果、恢復時間', '練得越重，下一次強度課隔越久', '腿還重，就再等一天'],
    ['早上', '身體感覺、靜止心率、HRV', `腿很重，或心率到 ${rest + 5} 又加上別的不對勁，就減量`, '生病、三個都不對勁：休息'],
    ['每個月', '同心率配速、週跑量、VO2 Max', '看四週的方向，不看一天', '跑量想加，每週最多一成左右']
  ].map(([w, n, d, e]) => `<tr><th scope="row">${w}</th><td>${n}</td><td><b>${d}</b>${e}</td></tr>`).join('');
  const lack = [N.own() ? '' : '年齡', C.has('rest') ? '' : '靜止心率'].filter(Boolean);
  $('whose').innerHTML = lack.length ? `${lack.join('和')}還是小安的例子。${N.own() ? '' : '<a href="index.html#me">填年齡</a>　'}${C.has('rest') ? '' : '<a href="morning.html#me">填靜止心率</a>'}` : '心率都是用你填的數字算的。';
  const open = () => { $('final').hidden = false; $('peek').hidden = true; };
  if (!left.length || location.hash === '#final') open(); // notes.html#final 直接開到總整理
  $('peek').onclick = () => { open(); $('final').querySelector('h2').focus(); $('final').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
  $('print').onclick = () => window.print();

  $('folds').innerHTML = N.LIST.map((n, i) => seen.includes(i)
    ? `<details class="fold" style="--c:${n.c}"><summary>${N.art(i)}<h3>${i + 1}. ${name(i)}</h3><p>${n.q}</p><span></span></summary><div>${N.body(i)}<p style="margin:16px 0 0"><a href="${url(i)}">回去看這一段</a></p></div></details>`
    : `<div class="fold no">${N.art(i)}<h3>${i + 1}. ${name(i)}</h3><p>還沒看</p><a href="${url(i)}">去看這一段</a></div>`).join('');
  if (location.hash === '#final') $('final').scrollIntoView();
})();
