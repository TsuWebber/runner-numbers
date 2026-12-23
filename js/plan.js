// 一週課表模擬（教學示意，不是訓練處方）
// 每次跑步累積疲勞、帶來進步；疲勞每天消退兩成。太累時，強度課跑不完，輕鬆跑也變沉重
window.Plan = (() => {
  const REST = 0, EASY = 1, HARD = 2;
  const LOAD = [0, 14, 36], LIMIT = [0, 50, 40], KEEP = .8, BASE = 525; // BASE：心率 128 時每公里 8:45，在小安的區間 2（111–130）
  const simulate = (week, weeks = 4) => {
    let fatigue = 0, body = 0, speed = 0; const days = [];
    for (let d = 0; d < weeks * 7; d++) {
      fatigue *= KEEP;
      const type = week[d % 7], tired = type && fatigue > LIMIT[type], state = !type ? 'rest' : !tired ? 'ok' : type === HARD ? 'fail' : 'heavy';
      const k = { rest: 0, ok: 1, heavy: .5, fail: 0 }[state];
      body += k * [0, 1.5, 1.6][type]; speed += k * [0, 0, 2][type];
      fatigue += LOAD[type] * (state === 'fail' ? .5 : 1);
      days.push({ type, state, fatigue, body, speed });
    }
    const n = s => days.filter(x => x.state === s).length;
    return { days, runs: days.filter(x => x.type).length, ok: n('ok'), heavy: n('heavy'), fail: n('fail'), gain: Math.round((body + speed) * .6), peak: Math.max(...days.map(x => x.fatigue)) };
  };
  return { REST, EASY, HARD, simulate, BASE, TIRED: 72 };
})();
