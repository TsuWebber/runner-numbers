// 一晚的睡眠（教學示意）：每輪約 90 分鐘，深睡集中在前半夜，做夢睡眠（REM）集中在後半夜
window.Night = (() => {
  const DEEP = [34, 28, 14, 5, 0, 0, 0, 0], REM = [6, 15, 24, 30, 32, 32, 32, 32];
  // inBed：上床到起床的分鐘數。回傳依序排列的片段，type：wake / light / deep / rem
  const sleep = (inBed, { drink = false, late = false } = {}) => {
    const out = []; let t = 0;
    const add = (type, m) => { m = Math.min(m, inBed - t); if (m > 0) { out.push({ type, from: t, min: m }); t += m; } };
    add('wake', (drink ? 8 : 15) + (late ? 35 : 0));
    for (let i = 0; t < inBed && i < 8; i++) {
      const deep = DEEP[i], rem = drink ? (i < 2 ? 0 : REM[i] * .7) : REM[i], light = 90 - deep - rem;
      add('light', light * .4);
      if (drink && i > 1) add('wake', 22);
      add('deep', deep); add('light', light * .6); add('rem', rem);
    }
    const sum = k => out.filter(s => s.type === k).reduce((a, s) => a + s.min, 0);
    return { parts: out, deep: sum('deep'), rem: sum('rem'), light: sum('light'), total: sum('deep') + sum('rem') + sum('light'), holes: out.slice(1).filter(s => s.type === 'wake').length };
  };
  const hm = m => { const h = Math.floor(m / 60), r = Math.round(m % 60); return r === 60 ? `${h + 1} 小時` : r ? `${h} 小時 ${r} 分` : `${h} 小時`; };
  const clock = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
  return { sleep, hm, clock };
})();
