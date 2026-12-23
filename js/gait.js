// 步態模型（教學示意）：速度固定時，步頻越高，步幅、彈跳與觸地時間越小
window.Gait = (() => {
  const at = (cad, pace) => ({ cad, step: 60000 / pace / cad * 100, vo: 10.5 * Math.pow(150 / cad, 1.9), gct: .3 * Math.pow(150 / cad, .75) });
  // 節拍器：用音訊時鐘排程，節奏才不會飄
  let ctx = null, timer = 0, next = 0, bpm = 0, owner = null;
  const stop = () => { clearInterval(timer); timer = 0; if (owner) { owner(false); owner = null; } };
  const start = (rate, onChange) => {
    stop(); ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); bpm = rate; owner = onChange; next = ctx.currentTime + .1; onChange(true);
    timer = setInterval(() => { while (next < ctx.currentTime + .15) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.25, next); g.gain.exponentialRampToValueAtTime(.001, next + .06);
      o.connect(g).connect(ctx.destination); o.start(next); o.stop(next + .07); next += 60 / bpm;
    } }, 40);
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  return { at, start, stop, tempo: v => { bpm = v; }, get on() { return !!timer; }, is: f => owner === f };
})();
