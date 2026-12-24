// 分享：Threads 有官方的網頁發文網址；IG 沒有，只能用手機的分享選單把圖片傳過去
(() => {
  const P = window.Pics, C = window.Common, HOME = 'https://runner-numbers.github.io/', INK = '#0b1b1c', HIT = '#dcf763', SKY = '#35577f';
  const POST = '跑步的時候，講得完一整句話嗎？\n講得完，就是輕鬆跑。講不完，先放慢。\n\n27 個跑步數字，滑一滑就懂：';
  const TEXT = { a: '跑步時，', b: '講得完一句話嗎？', c: '講得完，就是輕鬆跑。', d: '講不完，先放慢。', e: '27 個跑步數字，滑一滑就懂', say: ['今天好涼，', '跑完去吃豆花吧！'] };
  const COVER = { a: '在對的時刻，', b: '看懂手錶上的數字', c: '從你現在的疑問開始', d: '跑者的數字：出門前、跑步中、跑完、隔天、一個月後' };
  // 主角跑步的一格，從 runner.js 的姿勢取出來的；底部 97 是腳底
  const PONY = '<path d="M-10-38C-32-48-46-26-38-2C-33-14-24-20-11-24Z" fill="#23130d" stroke="none" transform="rotate(22.4 -11 -32)"/>';
  const runner = `<svg xmlns="http://www.w3.org/2000/svg" width="650" height="1150" viewBox="-60 -130 130 230"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="#a9653f" stroke-width="10" d="M9.2-59.3L20.3-30.4L47-41.7"/><path stroke="#a9653f" stroke-width="14" d="M0 0L-17 42.7L-48.2 76.6"/><path stroke="#d9e6e6" stroke-width="10" d="M-48.2 76.6L-33.9 85.8"/><path stroke="#cf8558" stroke-width="15" d="M0 0L23.6 39.5L.3 79.1"/><path stroke="#fff" stroke-width="11" d="M.3 79.1L12.4 91"/><path stroke="#0b1b1c" stroke-width="24" d="M0-4L10.6 17.8"/><path stroke="#fff" stroke-width="30" d="M0-10L9.2-56.3"/><path stroke="#dfeaea" stroke-width="15" d="M9.2-59.3L.9-44.4"/><path stroke="#cf8558" stroke-width="10" d="M9.2-59.3L-5.8-32.2L20-19"/><g transform="translate(9.2 -73.3)">${C.me.who === 'm' ? '' : PONY}<path d="M0 6V-8" stroke="#cf8558" stroke-width="12"/><circle cx="4" cy="-24" r="18" fill="#cf8558" stroke="none"/><path d="M-15-22C-20-46 10-54 20-36C10-36 4-33-2-28C-4-20-8-16-13-15Z" fill="#23130d" stroke="none"/><circle cx="14" cy="-26" r="2.4" fill="#23130d" stroke="none"/><ellipse cx="17" cy="-14" rx="3" ry="2.6" fill="#4a1512" stroke="none"/></g></g></svg>`;
  const person = () => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(runner); return i.decode().then(() => i); };

  // x、y 是腳底中心，k 是大小
  const scene = (g, W, H, road, img, x, k) => { g.fillStyle = INK; g.fillRect(0, road, W, H - road); g.fillStyle = 'rgba(11,27,28,.35)'; g.beginPath(); g.ellipse(x, road + 6, 62 * k, 6 * k, 0, 0, 7); g.fill(); g.drawImage(img, x - 65 * k, road - 227 * k, 130 * k, 230 * k); };
  // 泡泡的尖角朝左，指向主角的嘴
  const bubble = (g, x, y, w, s) => { const h = s * 3.7; g.fillStyle = '#fff'; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, s * .7) : g.rect(x, y, w, h); g.fill(); g.beginPath(); g.moveTo(x + 4, y + h * .42); g.lineTo(x - s * .9, y + h * .6); g.lineTo(x + 4, y + h * .74); g.fill(); TEXT.say.forEach((t, i) => P.put(g, t, x + s * .8, y + s * (1.55 + i * 1.4), w - s * 1.5, 700, s, INK)); };
  // 限時動態 1080×1920：上面 250、下面 340 會被 IG 的按鈕蓋住，文字都放在中間。不放讀者的個人數字
  const story = async () => {
    const [c, g] = P.sheet(1080, 1920, 1, SKY), img = await person(), X = 72, w = 936;
    P.put(g, TEXT.a, X, 390, w, 900, 116, '#fff'); P.put(g, TEXT.b, X, 536, w, 900, 116, '#fff'); P.put(g, TEXT.c, X, 640, w, 700, 50, HIT); P.put(g, TEXT.d, X, 712, w, 700, 50, '#fff');
    scene(g, 1080, 1920, 1430, img, 225, 2.7); bubble(g, 400, 815, 510, 52);
    P.put(g, TEXT.e, X, 1512, w, 900, 56, HIT); P.put(g, HOME.slice(8, -1), X, 1570, w, 400, 36, '#fff'); return c;
  };
  // 貼連結時的預覽圖 1200×630，存成 og.png
  const cover = async () => {
    const [c, g] = P.sheet(1200, 630, 1, SKY), img = await person();
    P.put(g, COVER.a, 64, 136, 800, 900, 88, '#fff'); P.put(g, COVER.b, 64, 250, 800, 900, 88, '#fff'); P.put(g, COVER.c, 64, 338, 700, 700, 42, HIT);
    scene(g, 1200, 630, 510, img, 980, 1.95); P.put(g, COVER.d, 64, 586, 1070, 900, 42, HIT); return c;
  };
  const ig = async () => {
    await P.fonts(Object.values(TEXT).flat().join('') + '跑者的數字：'); const c = await story();
    P.dialog(c, { file: '跑者的數字-限時動態.png', title: '分享到 IG', alt: '限時動態圖：跑步時，講得完一句話嗎？', share: '傳到 IG', copy: HOME,
      help: ok => ok ? '按「傳到 IG」，在選單裡選 Instagram，再選限時動態。想附網址，就先複製，再用「連結」貼圖貼上。' : '這裡沒辦法直接傳到 IG。先把圖存下來，再從手機的 IG 發限時動態。' });
  };
  document.querySelectorAll('.share').forEach(p => {
    p.innerHTML = `<span>分享給朋友</span><a class="threads" target="_blank" rel="noopener" href="https://www.threads.com/intent/post?text=${encodeURIComponent(POST)}&url=${encodeURIComponent(HOME)}">分享到 Threads</a><button class="ig">分享到 IG</button>`;
    p.querySelector('.ig').onclick = P.run(ig, '正在做圖…');
  });
  window.Share = { story, cover, TEXT, COVER };
})();
