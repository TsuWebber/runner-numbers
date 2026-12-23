// 各段共用：讀者自己的數字、故事地圖
window.Common = (() => {
  const KEY = 'runner-me';
  let me = { age: 35, max: 0 };
  try { me = { ...me, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
  const save = v => { me = { ...me, ...v }; try { localStorage.setItem(KEY, JSON.stringify(me)); } catch {} };
  const bpm = f => Math.round((me.max || 220 - me.age) * f);
  const CHAPTERS = [
    ['出門前', '最大心率、心率區間', 'index.html'], ['起跑太快', '配速、心率、體感', 'too-fast.html'], ['慢下來', '有氧、無氧、輕鬆與強度', 'slow-down.html'],
    ['腳步變重', '步頻、步幅、觸地時間', 'heavy-steps.html'], ['跑完', '訓練刺激、恢復時間', 'after-run.html'], ['睡一覺', '睡眠時數、規律、階段', 'sleep.html'],
    ['隔天早上', '靜止心率、HRV', 'morning.html'], ['四週後', '週跑量、進步趨勢', 'four-weeks.html'], ['戴上手錶', '用 Forerunner 165 驗收', 'watch.html']];
  const map = (el, here) => { el.innerHTML = CHAPTERS.map(([t, d, url], i) => `<li class="${i === here ? 'now' : ''}"><b>${url && i !== here ? `<a href="${url}">${t}</a>` : t}</b>${d}${i === here ? '（你在這裡）' : ''}</li>`).join(''); };
  return { get me() { return me; }, save, bpm, map };
})();
