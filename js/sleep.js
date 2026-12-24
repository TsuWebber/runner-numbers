(() => {
  const $ = id => document.getElementById(id), C = window.Common, N = window.Night;
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const P = [.05, .15, .27, .53, .66, .8], WAKE = 390, FOOT = 500, SPAN = 540; // 6:30 起床；FOOT 是腳在時間軸上的位置
  const caps = [...document.querySelectorAll('.cap')], clamp = v => Math.min(1, Math.max(0, v)), ease = v => v * v * (3 - 2 * v);
  const NAME = { deep: '深睡', light: '淺睡', rem: '做夢', wake: '醒' }, ROWS = ['light', 'rem', 'deep'];
  const FILL = { deep: 'url(#pd)', light: '#a8d0ff', rem: 'url(#pr)' };
  const DEFS = `<pattern id="pd" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#2f6bff"/><circle cx="6" cy="6" r="1.7" fill="#fff"/></pattern><pattern id="pr" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#ffa9c6"/><rect width="3" height="12" fill="#fff"/></pattern>`;
  const FULL = N.sleep(480), ALARM = 480; // 睡飽的一晚：22:30 到 06:30
  let bedAt = 30, habit = { drink: true, late: true }, touched = false, shown = -1, last = 0, cur = 0, mark = '', W = 0, H = 0, wide = true, th = 60, lh = 24, bedY = 0, ends = [], textRight = 0;

  const progress = () => { const r = $('story').getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
  const set = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  const hm = m => `${Math.floor(Math.round(m) / 60)}:${String(Math.round(m) % 60).padStart(2, '0')}`;
  const hud = a => { const h = a.map(([k, v, s]) => `<div><span>${k}</span><b>${v}</b><small>${s}</small></div>`).join(''); if ($('hud').dataset.h !== h) { $('hud').dataset.h = h; $('hud').innerHTML = h; } };
  const pct = (r, k) => Math.min(100, Math.round(r[k] / FULL[k] * 100));

  const change = () => {
    const r = N.sleep(WAKE - bedAt, habit), at = N.clock(bedAt), slept = N.hm(r.total), rem = pct(r, 'rem'), deep = pct(r, 'deep'), ok = r.total >= 420 && !habit.drink;
    set($('toL'), `上床時間：${at}`); $('to').setAttribute('aria-valuetext', at);
    set($('labT'), ok ? '身體和大腦都顧到了' : '把缺的睡眠補回來');
    set($('tip'), !touched ? `${C.name}練到很晚，又喝了一杯，12 點半才睡。虛線是睡飽的一晚：深睡還在，做夢幾乎不見了。`
      : habit.drink ? `酒把前半夜的做夢壓掉，後半夜又一直醒。做夢只剩 ${rem}%，大腦沒整理完。`
      : ok ? (habit.late ? `睡了 ${slept}，夠了。但剛練完睡不著，得更早上床來補。強度課往前排比較輕鬆。` : `睡了 ${slept}，前面的深睡、後面的做夢都有了。繼續往下捲。`)
      : habit.late ? `剛練完太興奮，躺 50 分鐘才睡著。整晚往後擠，最後面的做夢只剩 ${rem}%。`
      : `深睡還有 ${deep}%，做夢只剩 ${rem}%。晚睡少掉的是早上那段，剛好是整理大腦的時間。`);
  };

  // 小安仰躺：type 決定他在做什麼
  const person = (x0, foot, y, t, type) => {
    const L = foot - x0, mid = y - t * .3, ln = (a, b, c, w) => `<path d="M${a} ${mid}H${b}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    const eye = { light: '<path d="M14-30V-23" stroke="#23130d" stroke-width="3" stroke-linecap="round"/><path d="M18-31l3-3M19-26h4" stroke="#23130d" stroke-width="1.8"/>', rem: '<ellipse cx="14" cy="-26" rx="3.4" ry="5" fill="#e6a47c"/><circle cx="16" cy="-24" r="2" fill="#23130d"/>', wake: '<circle cx="14" cy="-26" r="2.4" fill="#23130d"/>' }[type] || '<path d="M14-30V-22" stroke="#23130d" stroke-width="3" stroke-linecap="round"/>';
    return `<rect x="${x0 - t * 1.2}" y="${y - t * .3}" width="${t * 1.15}" height="${t * .3}" rx="${t * .14}" fill="#dfe6f5"/>`
      + ln(x0 + L * .45, foot - t * .16, '#cf8558', t * .26) + `<path d="M${foot - t * .13} ${y - t * .16}V${y - t * .62}" stroke="#cf8558" stroke-width="${t * .24}" stroke-linecap="round"/>`
      + ln(x0 + L * .34, x0 + L * .5, '#0b1b1c', t * .4) + ln(x0 + t * .12, x0 + L * .36, '#fff', t * .48) + `<path d="M${x0 + t * .2} ${mid}H${x0 + L * .32}" stroke="#cf8558" stroke-width="${t * .15}" stroke-linecap="round"/>`
      + `<g transform="translate(${x0 - t * .06} ${mid - 2}) rotate(-90) scale(${t / 66})"><path class="pony" d="M-12-34C-24-46-22-60-12-72C-4-64-2-54 2-44Z" fill="#23130d"/><path d="M0 14V-8" stroke="#cf8558" stroke-width="12" stroke-linecap="round"/><circle cx="4" cy="-24" r="18" fill="#cf8558"/><path d="M-15-22C-20-46 10-54 20-36C10-36 4-33-2-28C-4-20-8-16-13-15Z" fill="#23130d"/>${eye}<path d="M19-16V-12" stroke="#4a1512" stroke-width="2.4" stroke-linecap="round"/></g>`;
  };
  // 被子上方的狀態：淺睡聽得到聲音、深睡在修腿、做夢有夢境。h 是上方可用高度
  const doing = (x0, foot, y, t, type, h) => {
    const b = Math.min(h, t * 1.5), top = y - t * .95, hx = x0 - t * .5;
    if (type === 'light') return `<g class="ring" fill="none" stroke="#ffd75e" stroke-width="3" stroke-linecap="round"><path d="M${hx - t * .5} ${top - b * .1}q${t * .5} ${-t * .3} ${t} 0"/><path d="M${hx - t * .36} ${top - b * .3}q${t * .36} ${-t * .22} ${t * .72} 0"/></g>`
      + bubble(x0 + t * .35, top - b * .42, '嗯？誰在關門', b);
    if (type === 'deep') { const a = x0 + (foot - x0) * .5, w = foot - a; return [0, 1, 2, 3, 4].map(i => { const x = a + w * (i + .5) / 5, yy = top - 6 - b * (i % 2 ? .34 : .12), q = Math.max(5, t * .11); return `<path class="fix" style="animation-delay:${-i * .5}s" d="M${x - q} ${yy}h${2 * q}M${x} ${yy - q}v${2 * q}" stroke="#ffd75e" stroke-width="${q * .7}" stroke-linecap="round"/>`; }).join('') + bubble(x0 - t * .9, top - b * .5, '呼…（叫不醒）', b); }
    if (type === 'rem') { const cx = x0 + t * 1.55, cy = top - b * .52, R = b * .5, s = R / 46; return `<g fill="#fff"><circle cx="${hx + t * .25}" cy="${top - b * .02}" r="${t * .07}"/><circle cx="${hx + t * .6}" cy="${top - b * .16}" r="${t * .11}"/><ellipse cx="${cx}" cy="${cy}" rx="${R * 1.7}" ry="${R * .92}"/></g><g class="dream" stroke-linecap="round" fill="none" transform="translate(${cx} ${cy}) scale(${s})"><path d="M-62 32H62" stroke="#ffa9c6" stroke-width="5"/><path d="M0 4L16 12L10 28M0 4L-10 18L-26 16" stroke="#cf8558" stroke-width="8"/><path d="M4-18L0 4" stroke="#17204a" stroke-width="14"/><path d="M4-14L16-4L24-12M4-14L-10-8L-14 2" stroke="#cf8558" stroke-width="6"/><path class="pony" d="M1-34C-9-39-14-30-12-21" stroke="#23130d" stroke-width="5"/><circle cx="9" cy="-31" r="9" fill="#cf8558"/><path d="M1-34a9 9 0 0 1 15-4" stroke="#23130d" stroke-width="5"/></g>`; }
    return '';
  };
  const bubble = (x, y, t, b) => { const f = Math.max(14, Math.min(18, b * .24)), w = [...t].length * f + 24; return `<rect x="${x}" y="${y - f * .95}" width="${w}" height="${f * 1.9}" rx="${f * .95}" fill="#fff"/><text x="${x + w / 2}" y="${y + f * .36}" font-size="${f}" text-anchor="middle" fill="#0b1b1c">${t}</text>`; };
  const rnd = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };

  const draw = (k, r, inBed, type) => {
    const u = wide ? 18 : 14, bx = wide ? W * .05 : 12, bw = W - bx * 2, lab = k === 6, x0 = bx + Math.max(th * 1.25, u * 2 + 22), px = m => x0 + m / SPAN * (bx + bw - x0 - 4), y = bedY, fh = lh * 3 + 10, fu = Math.min(u, lh - 1);
    const T = (x, yy, t, o = '') => `<text x="${x.toFixed(1)}" y="${yy.toFixed(1)}" font-size="${u}" ${o}>${t}</text>`;
    const row = t => y + 7 + ROWS.indexOf(t) * lh, foot = px(FOOT) - 4, sky = y - th * 1.1;
    const from = wide ? (k > 0 && k < 5 ? 130 : ends[k]) : ends[k];
    let o = `<defs>${DEFS}</defs>`;
    if (sky > ends[k] + 20) for (let i = 0; i < 40; i++) o += `<circle cx="${(rnd(i) * W).toFixed(0)}" cy="${(ends[k] + 8 + rnd(i + 99) * (sky - ends[k] - 8)).toFixed(0)}" r="${i % 5 ? 1.2 : 2.2}" fill="#fff" opacity=".6"/>`;
    // 床：正面三列，一種睡眠一列
    o += `<rect x="${bx - 6}" y="${y}" width="${bw + 12}" height="${fh}" rx="9" fill="#f4f1ea"/>`;
    ROWS.forEach((t, i) => { o += `<text x="${bx + 4}" y="${row(t) + lh / 2 + fu * .36}" font-size="${fu}" fill="#0b1b1c">${NAME[t]}</text>` + (i ? `<path d="M${bx} ${row(t)}H${bx + bw}" stroke="#d3cfc4" stroke-width="1"/>` : ''); });
    o += person(x0, foot, y, th, type);
    if (inBed > 2) o += `<path d="M${x0} ${y}V${y - th * .7}Q${x0} ${y - th * .84} ${x0 + th * .2} ${y - th * .84}H${Math.max(x0 + th * .2, px(inBed) - th * .1)}Q${px(inBed)} ${y - th * .84} ${px(inBed)} ${y - th * .7}V${y}Z" fill="#6f7fc4"/>`;
    // 睡飽的一晚當對照
    if (lab) FULL.parts.forEach(p => { if (p.type === 'rem' || p.type === 'deep') o += `<rect x="${px(p.from) + 1}" y="${row(p.type) + 3}" width="${Math.max(2, px(p.from + p.min) - px(p.from) - 2)}" height="${lh - 6}" rx="3" fill="none" stroke="#0b1b1c" stroke-width="1.5" stroke-dasharray="3 3"/>`; });
    if (inBed > 2) r.parts.forEach(p => {
      const a = px(p.from), w = px(p.from + p.min) - a;
      if (p.type === 'wake') { if (p.from || p.min > 20) o += `<rect x="${a}" y="${y - th * .86}" width="${w}" height="${th * .86 + fh - 3}" fill="#ffd75e" opacity=".92"/>` + T(a + w / 2, y - th * .86 - 6, p.from ? '醒' : '睡不著', 'fill="#ffd75e" text-anchor="middle"'); return; }
      o += `<rect x="${a}" y="${row(p.type) + 2}" width="${w}" height="${lh - 4}" rx="3" fill="${FILL[p.type]}"/>`;
    });
    if (k > 0 && (k < 5 || inBed < ALARM)) o += `<path d="M${px(inBed)} ${y - th * .95}V${y + fh}" stroke="#ffd75e" stroke-width="3"/>` + doing(x0, foot, y, th, type, sky - from - 14);
    if (k === 5 && inBed >= ALARM) { const yy = y - th * .84 - 12, br = (a, b, t) => `<path d="M${px(a)} ${yy + 6}v-8H${px(b) - 6}v8" fill="none" stroke="#fff" stroke-width="2"/>` + T((px(a) + px(b) - 6) / 2, yy - 9, t, 'fill="#fff" text-anchor="middle"'); o += br(15, 240, '深睡多') + br(240, 480, '做夢多'); }
    const yy = y + fh + u + 8;
    o += T(px(0), yy, N.clock(lab ? WAKE - inBed : -90), 'fill="#fff" text-anchor="middle"');
    if (lab) o += T(px(inBed), yy, '06:30', 'fill="#fff" text-anchor="middle"') + (wide || W > 600 ? T(bx + bw, yy, '虛線：睡飽的一晚', 'fill="#fff" text-anchor="end"') : '');
    else if (k > 0) o += T(px(inBed) + (inBed < 90 ? 40 : 0), yy, N.clock(-90 + inBed), 'fill="#ffd75e" text-anchor="middle"');
    $('bed').innerHTML = o;
  };

  // 太短的片段不換姿勢，捲動時才不會一直閃
  const at = (r, t) => { const past = r.parts.filter(p => p.from <= t && p.min >= 10); return past.length ? past[past.length - 1].type : 'wake'; };
  const frame = ts => {
    const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
    if (W && $('story').getBoundingClientRect().bottom > 0 && !document.hidden) {
      const p = progress(), k = P.filter(v => p >= v).length, part = i => clamp((p - P[i - 1]) / (P[i] - P[i - 1])), lab = k === 6;
      if (k !== shown) { caps.forEach((c, i) => c.classList.toggle('on', i === k)); shown = k; }
      const want = [0, 19 + 16 * part(1), 35 + 34 * part(2), 69 + 276 * part(3), 345 + 30 * part(4), 375 + 105 * clamp(part(5) * 3), WAKE - bedAt][k];
      cur += (want - cur) * (still.matches ? 1 : 1 - Math.exp(-dt * 12)); if (Math.abs(want - cur) < .5) cur = want;
      const r = N.sleep(cur, lab ? habit : {}), type = k === 0 ? 'wake' : lab || cur >= ALARM ? 'done' : at(FULL, cur), m = [k, cur.toFixed(1), W, H, th, lh, bedY, habit.drink, habit.late].join();
      if (m !== mark) {
        mark = m; draw(k, r, cur, type);
        hud(k === 0 ? [['現在', '22:30', '剛躺下']] : lab ? [['睡著', hm(r.total), `睡飽 ${hm(FULL.total)}`], ['深睡', Math.round(r.deep), `睡飽 ${Math.round(FULL.deep)} 分`], ['做夢', Math.round(r.rem), `睡飽 ${Math.round(FULL.rem)} 分`]]
          : [['現在', N.clock(-90 + cur), cur >= ALARM ? '起床' : NAME[type]], ['深睡', Math.round(r.deep), '分鐘'], ['做夢', Math.round(r.rem), '分鐘']]);
      }
    }
    requestAnimationFrame(frame);
  };
  // 床讓位給文字：先量文字下緣，再決定小安的大小、每列高度和床的位置
  const fit = () => {
    W = $('view').clientWidth; H = $('view').clientHeight; if (!W) return; wide = W >= 1000; mark = '';
    $('bed').setAttribute('viewBox', `0 0 ${W} ${H}`);
    const w = $('words'), axis = (wide ? 18 : 14) + 22; ends = caps.map(c => w.offsetTop + c.offsetHeight); textRight = w.offsetLeft + w.offsetWidth;
    const top = Math.max(...ends.slice(1)), room = H - top - axis - 36;
    th = Math.max(26, Math.min(wide ? 104 : 80, W * .15, room * .45)); lh = Math.max(13, Math.min(wide ? 38 : 30, (room - th - 10) / 3));
    const fh = lh * 3 + 10; bedY = Math.min(H - axis - fh, Math.max(H * .62, top + 36 + th));
  };
  new ResizeObserver(fit).observe($('stage'));
  $('to').oninput = e => { bedAt = +e.target.value; touched = true; change(); };
  $('habits').onclick = e => { const b = e.target.closest('button'); if (!b) return; const h = b.dataset.h; habit = { ...habit, [h]: !habit[h] }; b.setAttribute('aria-pressed', habit[h]); touched = true; change(); };
  $('skip').onclick = () => { const s = $('story'); scrollTo({ top: s.offsetTop + (s.offsetHeight - innerHeight) * .9 }); };
  change(); fit(); document.fonts?.ready.then(fit); requestAnimationFrame(frame);

  // 規律：三種睡眠的差別、四種晚上
  const strip = (r, span = SPAN) => `<div class="strip" role="img" aria-label="睡著 ${N.hm(r.total)}，深睡 ${Math.round(r.deep)} 分，做夢 ${Math.round(r.rem)} 分">${r.parts.map(p => `<i class="${p.type}" style="left:${p.from / span * 100}%;width:${p.min / span * 100}%"></i>`).join('')}</div>`, lanes = r => `<div class="lanes"><div class="tags" aria-hidden="true"><span>淺睡</span><span>做夢</span><span>深睡</span></div>${r}</div>`;
  const mini = type => `<svg viewBox="0 0 320 170" aria-hidden="true"><defs>${DEFS}</defs><rect x="6" y="138" width="308" height="22" rx="8" fill="#f4f1ea"/>${person(82, 300, 138, 62, type)}<path d="M82 138V95q0-9 12-9H262q10 0 10 9V138Z" fill="${FILL[type]}"/>${doing(82, 300, 138, 62, type, 74)}</svg>`;
  $('kinds').innerHTML = [['light', '淺睡', '身體放鬆，準備進入下一段', '容易，有聲音就醒', '整晚都有，占一半以上', '整晚變短，隔天沒精神'], ['deep', '深睡', '修補身體，恢復體力', '很難，醒來會昏沉', '前半夜', '腿的疲勞比較慢退'], ['rem', '做夢（REM）', '整理記憶，學會新東西', '中等，常記得夢', '後半夜，越晚越長', '早起或晚睡，最先少掉這段']]
    .map(([t, n, a, b, c, d]) => `<div class="kind">${mini(t)}<h3>${n}</h3><dl><dt>在做什麼</dt><dd>${a}</dd><dt>叫得醒嗎</dt><dd>${b}</dd><dt>什麼時候最多</dt><dd>${c}</dd><dt>${t === 'rem' ? '什麼時候會少' : '少了會怎樣'}</dt><dd>${d}</dd></dl></div>`).join('');
  $('nights').innerHTML = [['10 點半上床，睡飽', 480, {}], ['12 點半上床', 360, {}], ['10 點半上床，喝了酒', 480, { drink: true }], ['10 點半上床，剛上完強度課', 480, { late: true }]].map(([t, m, o]) => { const r = N.sleep(m, o); return `<div class="night"><strong>${t}<small>睡著 ${N.hm(r.total)}</small></strong>${lanes(strip(r))}<p><span>深睡 <b>${pct(r, 'deep')}%</b></span><span>做夢 <b>${pct(r, 'rem')}%</b></span></p></div>`; }).join('');
  // 縱軸 22:00 到 13:00，共 900 分鐘
  const week = (t, days, note) => `<div class="wk"><strong>${t}</strong><div class="days" role="img" aria-label="${note}">${days.map(([a, b]) => `<div><i style="top:${(a + 120) / 9}%;height:${(b - a) / 9}%"></i></div>`).join('')}</div><div class="names">${[...'一二三四五六日'].map(d => `<span>${d}</span>`).join('')}</div><p>${note}</p></div>`;
  $('weeks').innerHTML = week('每天差不多', Array(7).fill([-60, 390]), '每天 23:00 上床，06:30 起床。') + week('平日少睡，假日狂補', [...Array(5).fill([30, 390]), [90, 765], [90, 765]], '平日 00:30 到 06:30，假日 01:30 到 12:45。');

  // 讀者自己的作息
  const OPTS = ['照跑，用意志力撐過去', '改成 20 到 30 分鐘輕鬆跑，或直接休息', '喝杯咖啡提神，強度課照樣上'];
  let pick = -1, my = {};
  const parse = v => { const [h, m] = v.split(':').map(Number); return h * 60 + m; }, span = (a, b) => (b - a + 1440) % 1440;
  const reply = () => ['沒睡飽時，同樣的配速會覺得更累，恢復也比較慢。硬撐只是把洞挖得更深。', `對。強度課往後移一兩天就好。今晚 ${my.last} 前上床，先把睡眠補回來。`, '咖啡讓你感覺不累，但沒有幫你恢復。太晚喝，今晚還會更難睡。'][pick] || '';
  const mine = () => {
    const a = parse($('slp').value), b = parse($('wak').value), c = parse($('off').value), inBed = span(a, b), got = inBed - 15, need = C.me.age < 18 ? 8 : 7;
    const last = N.clock(b - need * 60 - 15), gap = Math.abs((c - b + 720 + 1440) % 1440 - 720); my = { last };
    const full = Math.max(SPAN, inBed); $('mybed').innerHTML = lanes(strip(N.sleep(inBed), full));
    $('got').textContent = N.hm(got); $('gotS').textContent = got >= need * 60 ? `有睡滿 ${need} 小時` : `比 ${need} 小時少 ${N.hm(need * 60 - got)}`;
    $('lastL').textContent = `想睡滿 ${need} 小時，最晚`; $('lastBed').textContent = last;
    $('sum').textContent = (got >= need * 60 ? '平日睡得夠。' : '平日睡得有點少，先提早 15 分鐘上床，習慣了再往前。') + (gap >= 90 ? `假日起床差了 ${N.hm(gap)}，像每週調一次時差，試著縮到 1 小時內。` : '平日和假日的起床時間很接近，繼續保持。');
    const slip = inBed >= 360 ? 120 : 60;
    $('ask').textContent = `昨晚拖到 ${N.clock(a + slip)} 才上床，${N.clock(b)} 還是得起床，只睡了大約 ${N.hm(got - slip)}。今天剛好排了強度課，怎麼辦？`; $('ans').textContent = reply();
  };
  $('slp').value = C.me.bed || '23:30'; $('wak').value = C.me.wake || '07:00'; $('off').value = C.me.wakeOff || '09:00';
  const read = () => {
    const v = ['slp', 'wak', 'off'].map(i => $(i).value), full = v.every(Boolean), bed = full ? span(parse(v[0]), parse(v[1])) : 0, ok = full && bed >= 180 && bed <= 840;
    ['slp', 'wak', 'off'].forEach((i, n) => $(i).setAttribute('aria-invalid', !v[n] || (full && !ok && n < 2)));
    $('err').textContent = ok ? '' : full ? '上床到起床要在 3 到 14 小時之間，檢查一下上午和下午。' : '三個時間都要填。';
    if (ok) { C.save({ bed: v[0], wake: v[1], wakeOff: v[2] }); mine(); }
  };
  ['slp', 'wak', 'off'].forEach(i => { $(i).oninput = read; });
  C.options($('opts'), OPTS, [0, 1, 2]);
  $('opts').onclick = e => { const b = e.target.closest('button'); if (!b) return; pick = +b.dataset.i; [...$('opts').children].forEach(x => x.setAttribute('aria-pressed', x === b)); $('ans').textContent = reply(); };
  C.demo({ bed: '作息' }, read); mine(); C.map($('chap'), 5);

  // 開場的猜題：[選項, 回饋]，正解固定寫在第二個，顯示順序另外排
  C.guess([['照練，睡不好是小事', '睡太少，身體還沒恢復完，硬練效果差，也更累。今天改成輕鬆跑或休息。'],
    ['改成輕鬆跑或休息，今晚早點睡', '對。一晚沒睡好不用慌，強度課往後移就好。'],
    ['今天休息，明天練兩倍補回來', '休息可以，但不用加倍補。一次練太重，要等更久才恢復。']], [1, 2, 0]);
})();
