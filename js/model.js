// 心率模擬模型（教學示意，不是生理預測）
// 穩定心率：用 ACSM 跑步公式估耗氧，再以儲備心率比例換成心率
// 反應延遲：心率以指數曲線追上目標，上升比下降快
window.Model = (() => {
  const runner = { name: '小安', age: 35, max: 185, rest: 58, vo2: 45, start: 85 };
  const ZONES = [
    { n: 1, from: .5, name: '很輕鬆', color: [185, 199, 200] },
    { n: 2, from: .6, name: '輕鬆', color: [109, 182, 247] },
    { n: 3, from: .7, name: '中等', color: [95, 212, 137] },
    { n: 4, from: .8, name: '吃力', color: [255, 163, 65] },
    { n: 5, from: .9, name: '極限', color: [255, 106, 94] },
  ];
  const TAU_UP = 35, TAU_DOWN = 50;

  // pace：每公里秒數
  const steadyHr = pace => {
    const vo2 = 3.5 + .2 * (60000 / pace);
    const effort = Math.min(1, (vo2 - 3.5) / (runner.vo2 - 3.5));
    return runner.rest + effort * (runner.max - runner.rest);
  };
  const step = (hr, pace, dt) => {
    const goal = steadyHr(pace);
    return goal + (hr - goal) * Math.exp(-dt / (goal > hr ? TAU_UP : TAU_DOWN));
  };
  const zone = hr => ZONES.filter(z => hr / runner.max >= z.from).pop() || ZONES[0];
  // 每個區間維持自己的顏色，只在交界前後 1.5% 漸變
  const color = hr => {
    const x = hr / runner.max, w = .015, i = ZONES.findIndex((z, j) => j && Math.abs(x - z.from) < w);
    if (i < 0) return zone(hr).color;
    const f = (x - ZONES[i].from + w) / (2 * w);
    return ZONES[i - 1].color.map((c, k) => Math.round(c + (ZONES[i].color[k] - c) * f));
  };
  const mmss = s => `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`;
  return { runner, ZONES, steadyHr, step, zone, color, mmss };
})();
