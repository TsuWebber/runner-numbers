// 總整理帶著走：手機存成一張速查圖（按住就能複製），電腦下載一份 PDF。都直接畫在 canvas 上，不用外部套件
(() => {
  const C = window.Common, { TERMS, BENCH, WHEN } = window.Final;
  const DARK = { bg: '#0b1b1c', ink: '#fff', soft: '#b7c9ca', line: '#33494a', cell: '#29494b' }, LIGHT = { bg: '#fff', ink: '#0b1b1c', soft: '#4c6162', line: '#b9c6c6', cell: '#e1eaea' };
  const HIT = '#dcf763', INK = '#0b1b1c';
  const font = (w, s, num) => `${w} ${s}px ${num ? '"Barlow Semi Condensed",' : ''}"Noto Sans TC","PingFang TC",sans-serif`;
  const hitOf = x => x.s[x.hit][0], vo2 = BENCH['VO2 Max'][C.me.who === 'm' ? 1 : 0];

  // 速查圖每個名詞只留一行：[是什麼, 先記住的數字, 數字的意思]。TERMS 加了新名詞，這裡也要加
  const SHORT = {
    心率: ['每分鐘心跳次數', BENCH.心率.s[1][0], '輕鬆跑'], 最大心率: ['每分鐘最多跳幾下', C.bpm(1), window.Notes.own() ? '你的' : C.name], 心率區間: ['依最大心率分五級', '區間 2', '輕鬆跑'],
    配速: ['跑 1 公里的時間', '8:45', '新手示範'], 步頻: ['每分鐘的總步數', hitOf(BENCH.步頻), '新手'], 步幅: ['每一步的距離', '78 公分', '新手'], 垂直振幅: ['軀幹上下的距離', hitOf(BENCH.垂直振幅), '公分，新手'], 觸地時間: ['每步踩地的時間', hitOf(BENCH.觸地時間), '毫秒，新手'],
    有氧: ['用氧氣產生能量', '', '講得完一整句話'], 無氧: ['不用氧氣產生能量', '', '像衝刺，講不出話'], 強度課: ['有幾段快跑的訓練', '1 次', '一週最多'],
    訓練負荷: ['吃力分數 × 分鐘', '90', '輕鬆跑 30 分'], 超補償: ['恢復後比原本好', '1–2 天', '跑完之後'], 訓練效果: ['單次訓練的影響', '3–3.9', '有進步'], 恢復時間: ['離下次強度課多久', '36 小時', '強度課後'],
    淺睡: ['N1、N2 期，易醒', '一半', '約占整晚'], 深睡: ['N3 期，最難叫醒', '1–2 小時', '睡 8 小時'], 做夢睡眠: ['快速動眼期 REM', '2 小時', '睡 8 小時'], 睡眠分數: ['睡眠的總評分', '80+', '良好'],
    靜止心率: ['放鬆不動時的心率', '60–100', '一般成人'], HRV: ['心跳間隔的變化', hitOf(BENCH.HRV), '毫秒，同年齡'], 'HRV 狀態': ['七天平均對照平常', '平衡', '正常'], 壓力: ['身體的緊張程度', '0–25', '休息'], 'Body Battery': ['推估的剩餘體能', '', '早上高、睡前低'],
    週跑量: ['一週的總距離', '9–16', '公里，最多人'], 同心率配速: ['同樣心率下的配速', '4 週', '比一次'], 'VO2 Max': ['最大攝氧量', hitOf(vo2), '同年齡中間'] };

  const sheet = (w, h, k, color) => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.round(w * k); c.height = Math.round(h * k); g.scale(k, k); g.fillStyle = color; g.fillRect(0, 0, w, h); return [c, g]; };
  // 字太長就縮小到放得下
  const put = (g, t, x, y, w, wt, s, color, { num, align = 'left' } = {}) => { do g.font = font(wt, s, num); while (g.measureText(t).width > w && --s > 14); g.fillStyle = color; g.textAlign = align; g.fillText(t, x, y); g.textAlign = 'left'; return g.measureText(t).width; };

  // ── 手機：一個螢幕大小的一張圖 ──
  const phone = () => {
    const W = 1080, H = 2340, P = 48, T = DARK, [c, g] = sheet(W, H, 1.5, T.bg), rows = TERMS.reduce((n, [, a]) => n + a.length, 0), top = 150, foot = 74, HEAD = 58, R = (H - top - foot - TERMS.length * HEAD) / rows;
    put(g, '跑者的數字', P, 104, 600, 900, 56, T.ink); put(g, '亮色是先記住的數字', W - P, 100, 420, 400, 27, T.soft, { align: 'right' });
    let y = top;
    TERMS.forEach(([title, list]) => {
      put(g, title, P, y + 40, 500, 700, 28, HIT); y += HEAD;
      list.forEach(([t]) => {
        const [what, v, label] = SHORT[t], mid = y + R / 2 + 11; g.fillStyle = T.line; g.fillRect(P, y, W - P * 2, 1.5);
        put(g, t, P, mid, 205, 900, 33, T.ink); put(g, what, P + 222, mid, 270, 400, 28, T.ink);
        const x = P + 510; let w = 0;
        if (v) { g.font = font(700, 34, true); w = g.measureText(String(v)).width + 26; g.fillStyle = HIT; g.fillRect(x, y + 7, w, R - 13); put(g, String(v), x + 13, mid + 1, 300, 700, 34, INK, { num: true }); w += 14; }
        put(g, label, x + w, mid, W - P - x - w, 400, 28, v ? T.soft : T.ink); y += R;
      });
    });
    put(g, '用來抓感覺，不是及格線。一直不舒服，停下來看醫師。', P, H - 28, W - P * 2, 400, 25, T.soft);
    return c;
  };

  // ── 電腦：A4 兩欄的 PDF ──
  const COL = 1040;
  const wrap = (g, t, w) => { // 中文逐字換行；英文和數字不拆開，標點不放在行首
    const lines = ['']; for (const k of String(t).match(/[\w.:–+%<>-]+|./gu) || []) { const l = lines.at(-1); if (l && !/^[，。、！？：；）」]$/.test(k) && g.measureText(l + k).width > w) lines.push(k); else lines[lines.length - 1] = l + k; }
    return lines;
  };
  // 每一塊畫在 (0,0)，回傳高度
  const pen = g => {
    const T = LIGHT; let y = 0;
    const text = (t, w, s, { x = 0, color = T.ink } = {}) => { g.font = font(w, s); const ls = wrap(g, t, COL - x); g.fillStyle = color; for (const l of ls) { g.fillText(l, x, y + s); y += Math.round(s * 1.42); } };
    const line = () => { g.fillStyle = T.line; g.fillRect(0, y, COL, 2); y += 20; };
    return {
      title: t => { y = 14; text(t, 900, 54); return y + 10; },
      term: ([t, en, what, how]) => {
        y = 0; line(); const w = put(g, t, 0, y + 40, COL, 900, 42, T.ink); put(g, en, w + 16, y + 40, COL - w - 16, 400, 28, T.soft); y += 56; text(what, 400, 33); text(how, 700, 33); y += 8;
        [].concat(BENCH[t] || []).forEach(({ s, hit, tag, t: note }) => {
          if (s) { const w = (COL - (s.length - 1) * 4) / s.length, h = 100; s.forEach(([v, label], j) => { const x = j * (w + 4); g.fillStyle = j === hit ? HIT : T.cell; g.fillRect(x, y, w, h); put(g, String(v), x + w / 2, y + 46, w - 10, 700, 39, INK, { num: true, align: 'center' }); put(g, label, x + w / 2, y + 82, w - 10, 400, 26, INK, { align: 'center' }); }); y += h + 8; }
          if (tag) { g.fillStyle = HIT; g.fillRect(0, y + 8, 22, 22); text(tag, 400, 27, { x: 34 }); }
          if (note) text(note, 400, 27, { color: s ? T.soft : T.ink });
          y += 4;
        });
        return y + 12;
      },
      when: ([w, n, d, e]) => { y = 0; line(); text(w, 900, 42); text(n, 400, 29, { color: T.soft }); text(d, 700, 35); text(e, 400, 31); return y + 12; }
    };
  };
  const pages = () => {
    const [, m] = sheet(1, 1, 1, '#fff'), size = pen(m), items = [];
    TERMS.forEach(([t, a]) => { items.push(['title', t]); a.forEach(x => items.push(['term', x])); }); items.push(['title', '什麼時候看哪個']); WHEN.forEach(x => items.push(['when', x]));
    const hs = items.map(([k, v]) => size[k](v)), TOP = 130, FOOT = 60;
    // 頁邊從小試到大，找到剛好放進兩頁的大小；標題不留在欄尾
    let M = 70, W, H, cols;
    for (;; M += 10) {
      W = COL * 2 + 70 + M * 2; H = W * 297 / 210; const room = H - M * 2 - TOP - FOOT; cols = [[]]; let y = 0;
      items.forEach(([k], i) => { const need = hs[i] + (k === 'title' ? hs[i + 1] : 0); if (y && y + need > room) { cols.push([]); y = 0; } cols.at(-1).push([i, y]); y += hs[i]; });
      if (cols.length <= 4 || M > 260) break;
    }
    const n = Math.ceil(cols.length / 2);
    return Array.from({ length: n }, (_, p) => {
      const [c, g] = sheet(W, H, 1, '#fff'); put(g, '跑者的數字：總整理', M, M + 62, 1200, 900, 64, INK); put(g, `${p + 1}/${n}`, W - M, M + 60, 200, 400, 30, LIGHT.soft, { align: 'right' });
      cols.slice(p * 2, p * 2 + 2).forEach((col, j) => col.forEach(([i, y]) => { g.save(); g.translate(M + j * (COL + 70), M + TOP + y); pen(g)[items[i][0]](items[i][1]); g.restore(); }));
      put(g, '常見數字用來抓感覺就好，不是及格線。胸痛、快昏倒或一直不舒服，停下來看醫師。', M, H - M, W - M * 2, 400, 28, LIGHT.soft); return c;
    });
  };
  const bytes = url => Uint8Array.from(atob(url.split(',')[1]), x => x.charCodeAt(0));
  // 最小的 PDF：每頁就是一張滿版的 JPEG
  const toPdf = list => {
    const parts = [], at = []; let len = 0; const add = x => { const b = typeof x === 'string' ? new TextEncoder().encode(x) : x; parts.push(b); len += b.length; }, obj = (n, ...body) => { at[n] = len; add(`${n} 0 obj\n`); body.forEach(add); add('\nendobj\n'); };
    add('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${list.length}/Kids[${list.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
    list.forEach((c, i) => {
      const n = 3 + i * 3, jpg = bytes(c.toDataURL('image/jpeg', .92)), draw = 'q 595.28 0 0 841.89 0 0 cm /I Do Q';
      obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${n + 1} 0 R>>>>/Contents ${n + 2} 0 R>>`);
      obj(n + 1, `<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`, jpg, '\nendstream');
      obj(n + 2, `<</Length ${draw.length}>>\nstream\n${draw}\nendstream`);
    });
    const x = len; add(`xref\n0 ${at.length}\n0000000000 65535 f \n${at.slice(1).map(o => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${at.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  };

  // 先等這些字的字型下載好，不然圖上會變成別的字型；網路太慢就用裝置內建的
  const fonts = (more = '') => {
    const all = [...new Set(JSON.stringify([TERMS, BENCH, WHEN, SHORT]) + '跑者的數字總整理亮色是先記住常見用來抓感覺就好不及格線胸痛快昏倒或一直舒服停下看醫師什麼時候哪個' + more)].join('');
    return Promise.race([Promise.all([...[400, 700, 900].map(w => document.fonts.load(`${w} 34px "Noto Sans TC"`, all)), document.fonts.load('700 34px "Barlow Semi Condensed"', all)]).catch(() => {}), new Promise(r => setTimeout(r, 5000))]);
  };
  // 圖片視窗：按住圖片就能複製；裝置支援時多一顆分享，不支援就改成下載
  const dialog = (c, { file, title, alt, share, copy, help }) => {
    const url = c.toDataURL('image/png'), files = [new File([bytes(url)], file, { type: 'image/png' })], ok = matchMedia('(pointer:coarse)').matches && !!navigator.canShare?.({ files }), d = document.createElement('dialog'); d.id = 'pics'; d.setAttribute('aria-labelledby', 'picsT');
    d.innerHTML = `<header><h2 id="picsT" tabindex="-1" autofocus>${title}</h2>${help ? `<p>${help(ok)}</p>` : ''}<div>${ok ? `<button data-share>${share}</button>` : `<a class="save" download="${file}" href="${url}">下載圖片</a>`}${copy ? '<button data-copy>複製網址</button>' : ''}<button data-close>關閉</button></div></header><img src="${url}" width="${c.width}" height="${c.height}" alt="${alt}">`;
    const on = (k, f) => { const b = d.querySelector(`[data-${k}]`); if (b) b.onclick = () => f(b); };
    on('share', () => navigator.share({ files, title: '' }).catch(() => {})); // 按取消也會進來，不用處理。title 留空，IG 才比較會出現限時動態
    on('copy', b => navigator.clipboard.writeText(copy).then(() => { b.textContent = '已複製'; }, () => prompt('複製這個網址', copy)));
    on('close', () => d.close()); d.onclose = () => d.remove(); document.body.append(d); d.showModal(); d.scrollTop = 0;
  };
  const show = () => dialog(phone(), { file: '跑者的數字.png', title: '按住圖片，就能複製或存到相簿', alt: '跑者的數字速查圖：27 個名詞和常見數字', share: '分享或儲存' });
  const save = () => { const a = document.createElement('a'), u = URL.createObjectURL(toPdf(pages())); a.href = u; a.download = '跑者的數字.pdf'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); };

  let busy = false;
  const run = (work, wait) => async e => {
    if (busy) return; busy = true; const b = e.currentTarget, old = b.textContent; b.textContent = wait;
    try { await fonts(); await work(); } catch (err) { console.error(err); alert('沒有做成功。請重新整理再試一次，還是不行的話，換 Safari 或 Chrome 開。'); }
    finally { b.textContent = old; busy = false; }
  };
  document.querySelectorAll('.png').forEach(b => { b.onclick = run(show, '正在做圖…'); });
  document.querySelectorAll('.pdf').forEach(b => { b.onclick = run(save, '正在做 PDF…'); });
  window.Pics = { SHORT, fonts, phone, pages, toPdf, sheet, put, dialog, run }; // 給 share.js 和 tests.html 用
})();
