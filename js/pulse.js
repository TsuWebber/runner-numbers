// 心跳間隔模型（教學示意）：吸氣時快一點、吐氣時慢一點；起伏大小照指定的 HRV（RMSSD，毫秒）校準
window.Pulse = (() => {
  const BREATH = 5, noise = i => { const v = Math.sin(i * 91.7 + 1.3) * 9631.7; return (v - Math.floor(v)) * 2 - 1; };
  const make = (mean, amp, secs) => { const out = []; let t = 0; for (let i = 0; t < secs; i++) { const gap = mean - amp * (Math.sin(2 * Math.PI * t / BREATH) + noise(i) * .25); out.push({ t, gap }); t += gap / 1000; } return out; };
  const rmssd = b => Math.sqrt(b.slice(1).reduce((s, x, i) => s + (x.gap - b[i].gap) ** 2, 0) / (b.length - 1));
  // 回傳每次心跳的時間（秒）和到下一次的間隔（毫秒）
  const beats = (rhr, hrv, secs) => { const mean = 60000 / rhr; let amp = hrv; for (let i = 0; i < 6; i++) amp *= hrv / rmssd(make(mean, amp, 60)); return make(mean, amp, secs); };
  // 三個訊號：靜止心率高 5 下以上、HRV 低於平常範圍、身體感覺不好。gap 是今早減平常
  // 生病、三個都不對勁、高 20 下以上：休息。身體感覺不好、兩個不對勁、高或低 10 下以上：減量
  const judge = ({ gap, low, bad, sick }) => { const n = [gap >= 5, low, bad].filter(Boolean).length; return { n, act: sick || n === 3 || gap >= 20 ? 'rest' : n === 2 || bad || Math.abs(gap) >= 10 ? 'less' : 'go' }; };
  return { BREATH, beats, rmssd, judge };
})();
