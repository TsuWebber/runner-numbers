// 刺激與恢復模型（教學示意，不是訓練處方）
// 負荷 = 體感分數 × 分鐘。每次跑步同時留下「疲勞」（大、退得快）和「進步」（小、退得慢），相減就是當下的能力
window.Recovery = (() => {
  const run = load => ({ fat: 8 * (1 - Math.exp(-load / 480)), tau: .45 + 4.4 * (1 - Math.exp(-load / 850)), gain: 2.7 * (1 - Math.exp(-load / 220)) });
  const part = (r, t) => t <= 0 ? 0 : r.g * (1 - Math.exp(-t / .4)) * Math.exp(-t / 5) - r.fat * (1 - Math.exp(-t / .12)) * Math.exp(-t / r.tau);
  // 還很累就又跑，得到的進步會打折，疲勞也會更深
  const plan = (load, gap, until) => {
    const base = run(load), runs = [], at = t => runs.reduce((s, r) => s + part(r, t - r.t), 0);
    for (let t = 0; t < until - .01; t += gap) { const low = Math.min(2.5, Math.max(0, -at(t))); runs.push({ ...base, t, fat: base.fat * (1 + low * .12), g: base.gain * Math.max(0, 1 - low * 4) }); }
    return { runs, at };
  };
  const days = load => { const p = plan(load, 99, 1); for (let t = .3; t < 14; t += .05) if (p.at(t) >= 0) return t; return 14; };
  // 排兩週後的結果：看最後一次起跑前，能力在原本的上面還是下面
  const verdict = (load, gap) => { const p = plan(load, gap, 14), end = p.at(Math.floor(14 / gap) * gap); return end < .1 ? 'soon' : gap > Math.max(3, days(load) + 2.5) ? 'late' : 'ok'; };
  return { plan, days, verdict };
})();
