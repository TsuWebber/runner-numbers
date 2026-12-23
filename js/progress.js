// 四週模型（教學示意）：跑量帶來體能；比身體習慣的量多太多，就累積疲勞，讓同樣心率跑得更慢
window.Progress = (() => {
  const USUAL = 12, START = 45, REST = 58, MAX = 185, HR = 128;
  // 心率固定時的速度（公尺／分），和 model.js 用同一條公式
  const speed = vo2 => (HR - REST) / (MAX - REST) * (vo2 - 3.5) / .2;
  // grow：每週比前一週多幾成；cut：第 4 週減量
  const weeks = (grow, cut) => {
    let used = USUAL, fit = START, tired = 0;
    return [0, 1, 2, 3].map(i => {
      const km = USUAL * Math.pow(1 + grow, i) * (cut && i === 3 ? .7 : 1), r = km / used;
      if (i) fit += .5 * Math.min(1.5, Math.max(-.3, 1 + (r - 1) * 2.2)) * (1 - .12 * i);
      tired = tired * .4 + 5 * Math.max(0, r - 1.15); used += (km - used) * .4;
      const vo2 = fit - tired, v = speed(vo2);
      return { km, fit, tired, vo2, pace: 60000 / v, dist: v * 30 / 1000 };
    });
  };
  // 讀者的四週：最後一週和前三週平均比；連續三週往上加，就輪到減量
  // 沒跑的週不算進平均。前三週沒有跑滿，代表剛開始或剛回來，還沒有「平常的量」可以比，先維持
  const next = w => {
    const ran = w.slice(0, 3).filter(Boolean), avg = ran.length ? ran.reduce((a, b) => a + b, 0) / ran.length : 0, last = w[3];
    if (ran.length < 3 && last && !(avg && last > 10 && last > avg * 1.5)) return { avg, jump: 0, act: 'new', from: last, to: last };
    const jump = avg ? last / avg - 1 : 0, climbing = w[1] > w[0] && w[2] > w[1] && w[3] > w[2] && w[3] > w[0] * 1.1;
    const act = jump > .3 ? 'hold' : climbing ? 'cut' : jump < -.15 ? 'back' : 'add';
    const [a, b] = { hold: [avg, avg * 1.1], cut: [last * .7, last * .8], back: [Math.max(last, avg * .5), Math.max(last, avg * .8)], add: [last, last * 1.1] }[act];
    return { avg, jump, act, from: a, to: b };
  };
  return { USUAL, HR, weeks, next, speed };
})();
