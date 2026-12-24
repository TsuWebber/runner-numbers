// 附錄：Forerunner 165 設定步驟。每一步旁邊放讀者要填的數字
(() => {
  const $ = id => document.getElementById(id), C = window.Common, b = C.bpm;
  const val = (id, top, v, low) => { $(id).innerHTML = `<small>${top}</small><b>${v}</b><small>${low}</small>`; };
  const draw = () => {
    const m = C.me, whose = m.max ? '你填的數字' : C.has('age') ? '用你的年齡估的' : `${C.name}的例子`, both = C.has('bed') && C.has('wake');
    val('vMax', '填這個', b(1), `下，${whose}`);
    val('vZone', '區間 2 會是', `${b(.6)}–${b(.7)}`, '下，輕鬆跑停在這裡');
    val('vBed', '填這個', both ? `${m.bed}–${m.wake}` : '23:30–07:00', both ? '你填的作息' : `${C.name}的例子，<a href="sleep.html#me">換成你的</a>`);
  };
  const read = save => {
    const a = $('age'), m = $('max'), bad = [a.value === '' || !a.checkValidity(), !m.checkValidity()];
    [a, m].forEach((e, i) => e.setAttribute('aria-invalid', bad[i])); $('err').textContent = bad[0] ? '年齡請填 10 到 90 的整數。' : bad[1] ? '最大心率請填 120 到 230，或空著。' : '';
    if (bad.some(Boolean)) return;
    if (save) C.save({ age: +a.value, max: +m.value || 0 }); draw();
  };
  $('age').value = C.me.age; $('max').value = C.me.max || ''; ['age', 'max'].forEach(i => { $(i).oninput = () => read(true); });
  // [疑問, 手錶上的名稱, 第幾段]
  $('find').innerHTML = [['現在跑得太用力嗎', '心率區間 Heart Rate Zone', 1], ['剛起跑，可以加速嗎', '心率 Heart Rate', 2], ['腳步是不是太重', '步頻 Cadence', 4], ['這趟練到什麼', '訓練效果 Training Effect', 5], ['什麼時候能再練強度課', '恢復時間 Recovery Time', 5], ['昨晚睡得夠嗎', '睡眠分數 Sleep Score', 6], ['今天恢復了沒', 'HRV 狀態 HRV Status、Body Battery', 7], ['這幾個月有沒有進步', 'VO2 Max', 8]]
    .map(([q, a, n]) => `<div><strong>${q}</strong><span>${a}</span><a href="${C.CHAPTERS[n - 1][2]}">${C.CHAPTERS[n - 1][0]}</a></div>`).join('');
  C.demo({ age: '年齡' }, () => read(true)); read(false); C.map($('chap'), 8);
})();
