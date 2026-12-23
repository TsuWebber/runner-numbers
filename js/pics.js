// 總整理存成 PNG：直接畫在 canvas 上，手機按住圖片就能複製或存進相簿
(() => {
  const { TERMS, BENCH, WHEN } = window.Final, W = 1080, P = 56, IN = W - P * 2;
  const INK = '#0b1b1c', CELL = '#29494b', HIT = '#dcf763', SOFT = '#b7c9ca', LINE = '#46595a';
  const font = (w, s, num) => `${w} ${s}px ${num ? '"Barlow Semi Condensed",' : ''}"Noto Sans TC","PingFang TC",sans-serif`;
  const PAGES = [...TERMS.flatMap(([title, list]) => list.length > 5 ? [{ title: `${title}（一）`, list: list.slice(0, 4) }, { title: `${title}（二）`, list: list.slice(4) }] : [{ title, list }]), // 太長的拆兩張
    { title: '什麼時候看哪個', when: WHEN }];

  // 中文逐字換行；英文和數字不拆開，標點不放在行首
  const wrap = (g, t, w) => {
    const lines = ['']; for (const k of String(t).match(/[\w.:–+%<>-]+|./gu) || []) { const l = lines.at(-1); if (l && !/^[，。、！？：；）」]$/.test(k) && g.measureText(l + k).width > w) lines.push(k); else lines[lines.length - 1] = l + k; }
    return lines;
  };
  // 畫一張，回傳需要的高度；先空跑一次量高度，再真的畫
  const paint = (g, page, i) => {
    let y = P;
    const text = (t, w, s, { x = P, max = IN, color = '#fff', gap = 1.42 } = {}) => { g.font = font(w, s); g.fillStyle = color; for (const l of wrap(g, t, max)) { g.fillText(l, x, y + s); y += Math.round(s * gap); } };
    const right = (t, s, at) => { g.font = font(400, s); g.fillStyle = SOFT; g.textAlign = 'right'; g.fillText(t, W - P, at); g.textAlign = 'left'; };
    const line = () => { g.fillStyle = LINE; g.fillRect(P, y, IN, 2); y += 26; };
    const scale = (s, hit) => {
      const w = (IN - (s.length - 1) * 4) / s.length, h = 108;
      s.forEach(([v, label], j) => {
        const x = P + j * (w + 4), fit = (t, wt, size, num) => { do g.font = font(wt, size, num); while (g.measureText(t).width > w - 10 && --size > 16); };
        g.fillStyle = j === hit ? HIT : CELL; g.beginPath(); g.rect(x, y, w, h); g.fill();
        g.fillStyle = j === hit ? INK : '#fff'; g.textAlign = 'center'; fit(String(v), 700, 40, true); g.fillText(v, x + w / 2, y + 50); fit(label, 400, 27); g.fillText(label, x + w / 2, y + 88); g.textAlign = 'left';
      });
      y += h + 12;
    };
    right(`跑者的數字　${i + 1}/${PAGES.length}`, 26, y + 44); text(page.title, 900, 60); y += 14;
    for (const [t, en, what, how] of page.list || []) {
      line(); g.font = font(900, 44); const w = g.measureText(t).width; g.fillStyle = '#fff'; g.fillText(t, P, y + 42); g.font = font(400, 28); g.fillStyle = SOFT; g.fillText(en, P + w + 18, y + 42); y += 62;
      text(what, 400, 34); text(how, 700, 34); y += 10;
      [].concat(BENCH[t] || []).forEach(({ s, hit, tag, t: note }) => {
        if (s) scale(s, hit);
        if (tag) { g.fillStyle = HIT; g.fillRect(P, y + 8, 22, 22); text(tag, 400, 28, { x: P + 34, max: IN - 34 }); }
        if (note) text(note, 400, 28, { color: s ? SOFT : '#fff' });
        y += 6;
      });
      y += 16;
    }
    for (const [w, n, d, e] of page.when || []) { line(); text(w, 900, 44); text(n, 400, 30, { color: SOFT }); text(d, 700, 38); text(e, 400, 32); y += 18; }
    line(); text(page.when ? '數字和感覺不一樣時，先聽身體的。胸痛、快昏倒或一直不舒服，停下來看醫師。' : '常見數字用來抓感覺就好，不是及格線。', 400, 26, { color: SOFT });
    return y + P - 16;
  };
  const make = async () => {
    // 先等這些字的字型下載好，不然圖上會變成別的字型；網路太慢就用手機內建的
    const all = [...new Set(JSON.stringify([TERMS, BENCH, WHEN]) + document.getElementById('final').textContent + '跑者的數字')].join('');
    await Promise.race([Promise.all([400, 700, 900].map(w => document.fonts.load(`${w} 34px "Noto Sans TC"`, all)).concat(document.fonts.load('700 34px "Barlow Semi Condensed"', all))).catch(() => {}), new Promise(r => setTimeout(r, 5000))]);
    return PAGES.map((page, i) => {
      const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = 1; const h = Math.ceil(paint(g, page, i));
      c.height = h; g.fillStyle = INK; g.fillRect(0, 0, W, h); paint(g, page, i);
      return { title: page.title, h, url: c.toDataURL('image/png') };
    });
  };
  const toFile = ({ url }, i) => { const b = atob(url.split(',')[1]); return new File([Uint8Array.from(b, x => x.charCodeAt(0))], `跑者的數字-${i + 1}.png`, { type: 'image/png' }); };

  let busy = false;
  const open = async e => {
    if (busy) return; busy = true; const b = e.currentTarget, old = b.textContent; b.textContent = '正在做圖…';
    try {
      const pics = await make(), files = pics.map(toFile), touch = matchMedia('(pointer:coarse)').matches, d = document.createElement('dialog'); d.id = 'pics'; d.setAttribute('aria-labelledby', 'picsT');
      d.innerHTML = `<header><h2 id="picsT" tabindex="-1" autofocus>${touch ? '按住圖片，就能複製或存到相簿' : '在圖片上按右鍵，就能複製或儲存'}</h2><p>一共 ${pics.length} 張。</p><div><button data-all hidden>一次存全部</button><button data-close>關閉</button></div></header>` + pics.map((p, i) => `<img src="${p.url}" width="${W}" height="${p.h}" alt="${i + 1}. ${p.title}">`).join('');
      const all = d.querySelector('[data-all]'); all.hidden = !(touch && navigator.canShare?.({ files }));
      all.onclick = () => navigator.share({ files }).catch(() => {}); // 使用者按取消也會進來，不用處理
      d.querySelector('[data-close]').onclick = () => d.close(); d.onclose = () => d.remove();
      document.body.append(d); d.showModal(); d.scrollTop = 0;
    } catch (err) { console.error(err); alert('圖片沒有做成功。請重新整理再試一次，還是不行的話，換 Safari 或 Chrome 開。');
    } finally { b.textContent = old; busy = false; }
  };
  document.querySelectorAll('.png').forEach(b => { b.onclick = open; });
})();
