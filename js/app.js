/* Подвал: меню, заказ к столу, бронь. Без библиотек. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
  const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; };
  const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? b : c;
  const MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], WD = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  const DEMO = 'podval-prosto-demo', BOX = 'podval-zakaz', mem = (s, k, v) => { try { if (v === undefined) return window[s].getItem(k); window[s].setItem(k, v); } catch (e) { return null; } };
  let D, cat = 0, cart = new Map(), when = { day: 0, hour: 20, n: 4, place: '', name: '' };

  /* ---------- данные ---------- */
  async function load() {
    let d = null; const box = $('#content').textContent.trim(); if (box) try { d = JSON.parse(box); } catch (e) { }
    for (let k = 0; !d; k++) try { d = await (await fetch('data/content.json', { cache: 'no-cache' })).json(); } catch (e) { if (k > 3) throw e; await new Promise(r => setTimeout(r, 400 * 2 ** k)); }
    if (d.demo) { const own = mem('localStorage', DEMO); if (own) try { d = { ...JSON.parse(own), demo: true }; } catch (e) { } } return d;
  }
  const clean = d => { d.menu = d.menu.map(c => ({ ...c, items: c.items.filter(i => !i.off && i.n) })).filter(c => c.items.length); return d; };
  const now = () => new Date(Date.now() + 3 * 36e5), hour = () => now().getUTCHours(), tel = p => p.replace(/^\+7(\d{3})(\d{3})(\d\d)(\d\d)$/, '+7 $1 $2-$3-$4');
  const pimg = i => /[/.]/.test(i) ? i : `img/${i}.webp`, find = n => { for (const c of D.menu) for (const i of c.items) if (i.n === n) return i; };

  /* ---------- шапка, вход, адрес ---------- */
  function head() {
    document.title = `${D.name}, бар с кабинками, ${D.city}`; const l = $('.logo'); l.textContent = D.name; l.classList.toggle('long', D.name.length > 12); $('.slogan').textContent = D.slogan; $('.sub').textContent = D.sub;
    $$('[data-tel]').forEach(a => { a.href = 'tel:' + D.phone; const n = tel(D.phone); if (a.classList.contains('tel')) { a.innerHTML = ''; a.append(el('span', 'n', n)); a.setAttribute('aria-label', 'Позвонить ' + n); } else { a.textContent = 'Позвонить '; if (!a.closest('.lead') && !a.classList.contains('ring')) a.append(el('span', 'nb', n)); } });
    const o = hour() >= D.open && hour() < D.close, w = $('.now'); w.classList.toggle('on', o); w.textContent = o ? `Сейчас открыто, работаем до ${D.close}:00` : `Сейчас закрыто, откроемся в ${D.open}:00`;
    $('.addr span').textContent = D.address; $('.addr small').textContent = D.city; const two = (s, a, b) => { const p = $(s); p.innerHTML = ''; p.append(el('b', '', a), el('span', '', b)); }; two('.when-open', `с ${D.open} до ${D.close}`, 'каждый день'); D.rating ? two('.mark', `${D.rating} из 5`, `${D.votes} ${plural(D.votes, 'оценка', 'оценки', 'оценок')} в 2ГИС`) : two('.mark', tel(D.phone).slice(3), 'телефон'); const g = $('.g2'), y = $('.ya'); g.href = D.map2gis || '#'; g.hidden = !D.map2gis; y.href = D.mapYandex || '#'; y.hidden = !D.mapYandex;
        $('.legal').textContent = [D.legal, `${D.name}, ${D.city}, ${D.address}. ${tel(D.phone).replace(/ /g, '\u00a0')}.`, D.service ? `Обслуживание ${D.service}%.` : '', D.primer ? 'Вес, состав и цены условные.' : '', D.demo ? 'Фото блюд для примера.' : '', D.demo ? 'Пример сайта, предложение заведению.' : ''].filter(Boolean).join(' '); $('.demo').hidden = !D.demo; fit();
  }
  /* имя любой длины встаёт в лучи света: считаем от того, как картинка легла на экран; длинное делится на две строки */
  function fit() {
    const v = $('.vhod'), W = v.clientWidth, H = v.clientHeight, m = innerWidth <= 759, ar = m ? .875 : 16 / 9, iw = Math.max(W, H * ar), ih = iw / ar, top = .3 * (H - ih), c = document.createElement('canvas').getContext('2d'), n = (D.name || ' ').toLocaleUpperCase('ru'); c.font = '900 100px Name';
    const w = s => c.measureText(s).width / 100, wide = Math.min(W * .88, iw * (m ? .86 : .46)), cap = iw * (m ? .27 : .155); let best = { fs: Math.min(cap, wide / w(n)), t: n, n: 1 };
    n.split(' ').forEach((_, i, a) => { if (!i) return; const l = [a.slice(0, i).join(' '), a.slice(i).join(' ')], fs = Math.min(cap * .62, wide / Math.max(...l.map(w))); if (fs > best.fs * 1.15) best = { fs, t: l.join('\n'), n: 2 }; });
    $('h1', v).textContent = best.t; v.style.setProperty('--fs', best.fs.toFixed(1) + 'px'); v.style.setProperty('--pt', Math.max(8, top + ih * (m ? .175 : .205) - best.fs * best.n * .5).toFixed(1) + 'px');
    const f = $('#adres'), t = (D.address || ' ').toLocaleUpperCase('ru'), F = $('.fon', f).clientHeight; f.style.setProperty('--fa', Math.min(F * .125, Math.min(W * .9, F * 1.15) / w(t)).toFixed(1) + 'px');
  }

  /* ---------- стена: кирпич с рельефом, каждое блюдо, кабинка и часы светят на него своим цветом. Рисуем только когда свет меняется ---------- */
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const brick = (() => {
    const G = el('canvas'), M = 16, all = []; let g = null, U, P, ok = false, slow = 0, k = 1;
    const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    const FS = `precision highp float;uniform vec2 R;uniform float D,K,Z,F;uniform sampler2D A,N,P;uniform vec4 T[16];uniform vec3 I[16];uniform int n;
      void main(){vec2 p=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D,u=(p-vec2(R.x*.5,0.))/K;vec3 a=pow(texture2D(A,u).rgb,vec3(2.2)),m=texture2D(N,u).rgb*2.-1.;m=normalize(vec3(m.xy*vec2(1.5,-1.5),m.z));
      vec3 l=vec3(.62,.47,.36)*(.15+.17*max(dot(m,normalize(vec3(.1,-.75,.5))),0.));float dark=1.;
      for(int i=0;i<16;i++){if(i>=n)break;vec4 t=T[i];float k=I[i].x,o=I[i].z;vec2 d=p-t.xy,c0=t.zw-o,v=d-clamp(d,-c0,c0);float w=length(v),r=max(w-o,0.);vec2 e=w>.001?-v/w*r:vec2(0.);vec3 L=normalize(vec3(e,Z));
        vec2 s=clamp(clamp(d,-t.zw,t.zw)/t.zw*.5+.5,.12,.88);vec3 c=pow(texture2D(P,vec2((float(i)+s.x)/16.,s.y)).rgb,vec3(2.2));float y=dot(c,vec3(.3,.55,.15));c=max(mix(vec3(y),c,1.5),0.)/(y+.10);c=mix(c,vec3(1.45,.86,.36),.5);
        l+=c*k*max(dot(m,L),0.)*(4.2/(1.+pow(r/(Z*.85),2.4))+.26/(1.+pow(r/(Z*4.),2.)));
        vec2 b=vec2(abs(d.x)-t.z*.86,abs(d.y-t.w-I[i].y*.5)-I[i].y*.5);if(I[i].y>0.)dark*=1.-.86*min(k,1.)*(1.-smoothstep(0.,Z*.55,length(max(b,0.))));}
      vec3 h=a*l*dark*2.1;h=h/(1.+h*.55);vec3 z=vec3(.090,.063,.043);h=pow(h*mix(smoothstep(0.,60.,p.y)*.4+.6,1.,F),vec3(1./2.2));h=mix(z,h,smoothstep(0.,110.,R.y-p.y)*mix(1.,smoothstep(0.,170.,p.y),F));h+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(h,1.);}`;
    const img = s => new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = n; i.src = s; });
    async function init() {
      const [a, n] = await Promise.all([img('img/stena.webp'), img('img/relef.webp')]); g = G.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' }); if (!g) return;
      const p = g.createProgram(); [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]].forEach(([k, s]) => { const h = g.createShader(k); g.shaderSource(h, s); g.compileShader(h); g.attachShader(p, h); }); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.warn('стена', g.getProgramInfoLog(p)); g = null; return; } g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const l = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
      U = {}; ['R', 'D', 'K', 'Z', 'F', 'A', 'N', 'P', 'T', 'I', 'n'].forEach(k => { U[k] = g.getUniformLocation(p, k); });
      const tex = (k, s, rep) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + k); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, s); const w = rep ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, rep ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); if (rep) g.generateMipmap(g.TEXTURE_2D); return t; };
      tex(0, a, 1); tex(1, n, 1); P = tex(2, all[0].box); g.uniform1i(U.A, 0); g.uniform1i(U.N, 1); g.uniform1i(U.P, 2); ok = true; all.forEach(s => s.place()); root.classList.add('svet');
    }
    const off = () => { ok = false; root.classList.remove('svet'); root.classList.add('bez'); }; G.addEventListener('webglcontextlost', e => { e.preventDefault(); off(); }); G.addEventListener('webglcontextrestored', () => init().then(() => root.classList.toggle('bez', !ok)).catch(() => { }));
    /* лампа вздрагивает и разгорается */
    const flick = x => x < 0 ? 0 : x < .35 ? x / .35 * .7 : x < .45 ? .7 - (x - .35) * 3.5 : Math.min(1, .35 + (x - .45) * 1.2);
    function scene(goal, fade) {
      const c = el('canvas', 'kir'), q = c.getContext('2d', { alpha: false }), box = el('canvas'), bx = (box.width = 128, box.height = 8, box.getContext('2d', { willReadFrequently: true })); c.setAttribute('aria-hidden', 'true'); let S = [], run = 0, last = 0, W = 0, H = 0, d = 1;
      function frame(t) {
        run = 0; if (last && t - last > 45 && ++slow === 6 && k === 1) { k = .5; all.forEach(s => s.place()); } const dt = Math.min(60, last ? t - last : 16); last = t; let live = false;
        S.forEach(s => { const q = s.on ? goal(s.a) : 0; if (calm.matches) { s.v = q; s.f = 1; return; } s.v += (q - s.v) * Math.min(1, dt / 130); if (Math.abs(q - s.v) > .004) live = true; else s.v = q; if (s.on && s.f < 1) { s.f = flick((t - s.t) / 900); live = true; } }); draw(); if (live) kick(); else last = 0;
      }
      const kick = () => { if (!run) run = requestAnimationFrame(frame); };
      function draw() {
        if (!ok || !W) return; const w = c.width, h = c.height, n = Math.min(M, S.length), T = new Float32Array(M * 4), I = new Float32Array(M * 3), phone = innerWidth <= 759; for (let i = 0; i < n; i++) { const s = S[i]; T.set(s.r, i * 4); I.set([s.v * s.f, s.h, s.o], i * 3); }
        if (G.width < w || G.height < h) { G.width = Math.max(G.width, w); G.height = Math.max(G.height, h); } g.viewport(0, 0, w, h); g.activeTexture(g.TEXTURE2); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, box);
        g.uniform2f(U.R, W, H); g.uniform1f(U.D, d); g.uniform1f(U.K, phone ? 620 : 900); g.uniform1f(U.Z, phone ? 17 : 32); g.uniform1f(U.F, fade ? 1 : 0); g.uniform4fv(U.T, T); g.uniform3fv(U.I, I); g.uniform1i(U.n, n); g.drawArrays(g.TRIANGLES, 0, 3); q.drawImage(G, 0, G.height - h, w, h, 0, 0, w, h);
      }
      function place() {
        const L = c.parentElement; if (!L) return; W = L.clientWidth; H = L.clientHeight; S.forEach(s => { const b = s.b; let e = b, x = 0, y = 0; while (e && e !== L) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } const w = b.offsetWidth / 2, h = b.offsetHeight / 2; s.r = [x + w, y + h, w, h]; s.o = Math.min(parseFloat(getComputedStyle(b).borderTopLeftRadius) || 0, w, h); if (getComputedStyle(b).borderTopLeftRadius.includes('%')) s.o = w; s.h = s.a === b ? 0 : s.a.offsetHeight - b.offsetHeight; });
        if (!ok) return; d = k * Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(3.2e6 / (W * H)), 4000 / H); const w = Math.round(W * d), h = Math.round(H * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; draw(); } kick();
      }
      const o = { c, box, place, kick, clear() { S = []; }, add(L) { S = L.map(([a, b]) => ({ a, b, r: [0, 0, 1, 1], o: 0, h: 0, v: 0, f: 0, t: 0, on: false })); },
        /* im: откуда взять цвет света, без картинки это просто лампа */
        lit(a, im) { const i = S.findIndex(s => s.a === a); if (i < 0 || S[i].on) return; if (im) try { bx.drawImage(im, i % M * 8, 0, 8, 8); } catch (e) { } else { bx.fillStyle = '#d9a35a'; bx.fillRect(i % M * 8, 0, 8, 8); } const s = S[i]; s.on = true; s.f = calm.matches ? 1 : 0; s.t = performance.now() + i * 70; kick(); } }; all.push(o); return o;
    }
    return { scene, start() { const go = () => { root.classList.add('dal'); init().catch(() => { }).then(() => { root.classList.toggle('bez', !ok); }); }; document.readyState === 'complete' ? go() : addEventListener('load', go); } };
  })();
  let eye = null; const wall = brick.scene(a => (a === eye ? 1.7 : eye ? .8 : 1) * (a.classList.contains('on') ? 1.3 : 1)); wall.look = a => { eye = a; wall.kick(); };
  /* кабинки: выбранная горит, остальные приглушены; часы светят всегда */
  const hall = brick.scene(a => a.classList.contains('dial') ? .85 : !when.place ? 1 : a.dataset.v === when.place ? 1.8 : .32, true);

  /* ---------- меню ---------- */
  const all = () => D.menu.flatMap(c => c.items).filter(i => !i.bar), priced = () => all().length && all().every(i => i.p);
  function tabs() { const t = $('.tabs'); t.innerHTML = ''; D.menu.forEach((c, i) => { const b = el('button', '', c.t); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === cat); b.onclick = () => pick(i); t.append(b); }); $('.price-note').textContent = D.primer ? 'Вес, состав и цены в примере условные' : priced() ? (D.service ? `Обслуживание ${D.service}% к счёту` : '') : 'Цены назовёт администратор, когда подтвердит заказ'; }
  function pick(i, move = true) { cat = i; $$('.tabs button').forEach((b, k) => { b.setAttribute('aria-selected', k === i); }); list(); if (move) face(); }
  const face = () => { const k = innerWidth <= 1020 ? $('.tabs') : $('.bar'); scrollTo({ top: $('.list').getBoundingClientRect().top + scrollY - k.offsetHeight - $('header').offsetHeight, behavior: calm.matches ? 'auto' : 'smooth' }); };
  function stepper(get, set, min, name) { const s = el('div', 'step'), a = el('button', '', '−'), o = el('output', '', get()), b = el('button', '', '+'); a.type = b.type = 'button'; a.setAttribute('aria-label', name ? `Убрать одно: ${name}` : 'Меньше'); b.setAttribute('aria-label', name ? `Ещё одно: ${name}` : 'Больше'); a.onclick = () => { set(Math.max(min, get() - 1)); o.textContent = get(); }; b.onclick = () => { set(Math.min(50, get() + 1)); o.textContent = get(); }; s.append(a, o, b); return s; }
  function control(it, small) {
    const r = el('div', 'r'); r.dataset.n = it.n; if (small) r.dataset.s = 1; if (it.bar) { r.append(el('p', 'only', small ? 'В баре' : 'Закажете на месте')); return r; } const n = cart.get(it.n) || 0;
    if (!n) { const b = el('button', 'add', small ? 'Добавить' : 'Добавить в заказ'); b.type = 'button'; b.setAttribute('aria-label', `Добавить: ${it.n}`); b.onclick = () => put(it.n, 1); r.append(b); }
    else r.append(stepper(() => cart.get(it.n) || 0, v => put(it.n, v), 0, it.n)); return r;
  }
  /* одно блюдо показано в витрине, в карточке и в счёте: число меняется везде сразу */
  function sync(n) {
    const it = find(n), q = cart.get(n) || 0; if (!it) return; $$('.r').forEach(r => { if (r.dataset.n !== n) return; const o = $('output', r); if (q && o) { o.textContent = q; return; } if (!q === !o) return; const f = r.contains(document.activeElement), c = control(it, r.dataset.s); r.replaceWith(c); if (f) $('button:last-child', c)?.focus({ preventScroll: true }); });
    $$('.ni').forEach(a => a.classList.toggle('on', cart.has(a.dataset.n))); wall.kick();
  }
  const vol = w => /(^|[\d\s])(мл|л)\.?$/i.test(w) ? 'Объём' : /шт/.test(w) ? 'Порция' : 'Вес', rub = p => `${p.toLocaleString('ru')} ₽`;
  function photo(it, big) { const im = el('img'); im.alt = ''; im.decoding = 'async'; im.width = 720; im.height = 792; if (!it.i) im.src = 'img/nisha.webp'; else if (/[/.]/.test(it.i)) im.src = it.i; else { if (big) { im.sizes = '(max-width:759px) 100vw, 600px'; im.srcset = `img/b/${it.i}-s.webp 720w, img/b/${it.i}.webp 1300w`; } im.src = `img/b/${it.i}-s.webp`; } return im; }
  /* блюдо в скруглённом квадрате, под ним название и цена, состав открывается нажатием */
  function niche(it, k) {
    const a = el('article', 'ni' + (cart.has(it.n) ? ' on' : '')), x = el('div', 'bx'), p = el('button', 'ph'), c = el('p', 'pr'); a.dataset.n = it.n; a.style.setProperty('--k', k); p.type = 'button'; p.setAttribute('aria-label', `${it.n}, что входит`); const im = photo(it); im.onload = () => wall.lit(a, im); p.append(im, el('span', 'st', 'Состав')); p.onclick = () => open(it);
    a.onpointerenter = e => { if (e.pointerType === 'mouse') wall.look(a); }; a.onpointerleave = () => wall.look(null); x.append(p, control(it, 1)); if (it.p) c.append(el('b', '', rub(it.p))); if (it.w) c.append(el('span', '', it.w)); a.append(x, el('h3', '', it.n), c); return a;
  }
  /* раздел целиком на одном экране: ряды одинаковой высоты и ширины, в верхних рядах может быть на блюдо меньше, там фото шире */
  function grid() {
    const L = $('.wall'); if (!L) return; const A = [...L.children], n = A.length, W = innerWidth, big = root.classList.contains('big'), phone = W <= 759, mid = W <= 1020, cs = getComputedStyle(L), v = s => parseFloat(cs[s]) || 0;
    const gx = v('columnGap'), gy = v('rowGap'), px = v('paddingLeft') + v('paddingRight'), full = L.parentElement.clientWidth - px, H = v('minHeight') ? v('minHeight') - v('paddingTop') - v('paddingBottom') : 1e4, tall = phone ? 1.25 : 1.1, low = phone ? 86 : 130;
    const split = r => Array.from({ length: r }, (_, i) => Math.floor(n / r) + (i >= r - n % r ? 1 : 0)), size = (r, txt) => { const c = Math.ceil(n / r), h = Math.max(low, Math.min((full - (c - 1) * gx) / c * tall, (H - (r - 1) * gy - txt) / r)); return { h, w: Math.min(full, c * h * (big ? 1.3 : 1.25) + (c - 1) * gx) }; };
    const can = big ? [Math.ceil(n / (phone ? 2 : 3))] : n > 9 ? [Math.ceil(n / (mid ? 3 : 5))] : mid ? [1, 2, 3] : [1, 2]; let r = 1, top = -1;
    can.filter(q => q <= n).forEach(q => { const z = size(q, q * (phone ? 58 : 88)), wide = (z.w - (Math.floor(n / q) - 1) * gx) / Math.floor(n / q) / z.h, s = z.h * split(q).reduce((a, c) => a + z.w - (c - 1) * gx, 0) * (wide > 2.3 ? .5 : 1); if (s > top) { top = s; r = q; } });
    const rows = []; let i = 0; split(r).forEach(c => { rows.push(A.slice(i, i + c)); i += c; }); let z = size(r, r * (phone ? 58 : 88));
    for (let k = 0; k < 3; k++) {
      L.style.maxWidth = z.w + px + 'px'; L.style.setProperty('--h', z.h.toFixed(1) + 'px'); rows.forEach(R => R.forEach(a => { a.style.width = ((z.w - (R.length - 1) * gx) / R.length - .2).toFixed(2) + 'px'; }));
      /* длинное имя в две строки не сбивает ряд */
      let txt = 0; rows.forEach(R => { const y = R.map(a => $('h3', a).offsetHeight), m = Math.max(...y); R.forEach((a, j) => { $('.pr', a).style.marginBottom = m - y[j] + 'px'; }); txt += R[0].offsetHeight - $('.bx', R[0]).offsetHeight; }); const q = size(r, txt); if (Math.abs(q.h - z.h) < .5) break; z = q;
    }
    L.classList.toggle('sm', phone || Math.min(...A.map(a => a.clientWidth)) < 224); wall.place();
  }
  function list() {
    const L = $('.list'), c = D.menu[cat], w = el('div', 'wall'); L.setAttribute('aria-label', c.t); wall.clear(); eye = null; c.items.forEach((i, k) => w.append(niche(i, k)));
    const nx = D.menu[cat + 1], e = el('div', 'end'), n = el(nx ? 'button' : 'a', 'btn line', nx ? `Дальше: ${nx.t}` : 'Дальше: стол и время'); if (nx) { n.type = 'button'; n.onclick = () => pick(cat + 1); } else n.href = '#zakaz'; e.append(n); L.replaceChildren(wall.c, w, e); wall.add([...w.children].map(a => [a, $('.bx', a)])); grid();
  }

  /* ---------- карточка состава: фото вырастает из своего квадрата ---------- */
  const dlg = $('.card'); let cur = null;
  function fill(it) {
    cur = it; const f = $('.ph', dlg), t = $('.tx', dlg); f.innerHTML = ''; f.append(photo(it, 1)); t.innerHTML = ''; const h = el('h3', '', it.n); h.id = 'card-n'; t.append(h);
    const parts = (it.d || '').split(',').map(s => s.trim()).filter(Boolean); if (parts.length > 2) { const u = el('ul', 'in'); parts.forEach(s => u.append(el('li', '', s[0].toUpperCase() + s.slice(1)))); t.append(u); } else t.append(el('p', 'd', it.d || 'Состав подскажет администратор'));
    const x = el('dl', 'sx'); [[it.w && vol(it.w), it.w], ['Цена', it.p ? rub(it.p) : '']].forEach(([k, v]) => { if (!v) return; const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); x.append(d); }); if (x.children.length) t.append(x); t.append(control(it));
  }
  const pic = () => $$('.ni').find(a => cur && a.dataset.n === cur.n)?.querySelector('.ph img');
  function morph(from, act, to) { if (!document.startViewTransition || calm.matches) return act(); const a = from(); if (a) a.style.viewTransitionName = 'dish'; const v = document.startViewTransition(() => { if (a) a.style.viewTransitionName = ''; act(); const b = to(); if (b) b.style.viewTransitionName = 'dish'; }); v.finished.finally(() => { [pic(), $('.ph img', dlg)].forEach(i => { if (i) i.style.viewTransitionName = ''; }); }); }
  function open(it) { cur = it; morph(pic, () => { fill(it); dlg.showModal(); root.classList.add('still'); }, () => $('.ph img', dlg)); }
  function shut() { if (dlg.open) morph(() => $('.ph img', dlg), () => { dlg.close(); }, pic); }
  dlg.addEventListener('close', () => root.classList.remove('still')); dlg.addEventListener('cancel', e => { e.preventDefault(); shut(); }); dlg.addEventListener('click', e => { if (e.target === dlg) shut(); }); $('.x', dlg).onclick = shut; dlg.addEventListener('wheel', e => { const t = e.target.closest('.tx'); if (!t || t.scrollHeight <= t.clientHeight + 1) e.preventDefault(); }, { passive: false });
  const turn = d => { const L = D.menu[cat].items, i = L.findIndex(x => x.n === cur.n); fill(L[(i + d + L.length) % L.length]); }; $$('.nx button', dlg).forEach(b => { b.onclick = () => turn(+b.dataset.d); }); dlg.addEventListener('keydown', e => { if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); });
  /* палец вбок: следующий раздел или следующее блюдо */
  function swipe(n, go) { let x, y; n.addEventListener('touchstart', e => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true }); n.addEventListener('touchend', e => { const a = e.changedTouches[0].clientX - x, b = e.changedTouches[0].clientY - y; if (Math.abs(a) > 70 && Math.abs(a) > 2 * Math.abs(b)) go(a < 0 ? 1 : -1); }, { passive: true }); }

  function put(n, q) { q ? cart.set(n, q) : cart.delete(n); mem('sessionStorage', BOX, JSON.stringify([...cart])); sync(n); bill(); }
  const count = () => [...cart.values()].reduce((a, b) => a + b, 0), dishes = n => `${n} ${plural(n, 'блюдо', 'блюда', 'блюд')}`;

  /* ---------- время, гости, место ---------- */
  const dayAt = k => { const d = now(); d.setUTCDate(d.getUTCDate() + k); return d; }, dayName = k => { const d = dayAt(k), s = `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`; return k === 0 ? `сегодня, ${s}` : k === 1 ? `завтра, ${s}` : `${s}, ${WD[d.getUTCDay()]}`; }, late = () => hour() >= D.close - 1;
  function form() {
    const o = $('.f-day .opts'), sel = $('.other select'); o.innerHTML = ''; if (late() && when.day === 0) when.day = 1;
    [['Сегодня', 0], ['Завтра', 1], ['Другой день', 2]].forEach(([t, k]) => { const b = el('button', '', t); b.type = 'button'; b.hidden = k === 0 && late(); b.setAttribute('aria-pressed', k < 2 ? when.day === k : when.day > 1); b.onclick = () => { when.day = k; form(); bill(); if (k === 2) $('.other select').focus(); }; o.append(b); }); $('.other').hidden = when.day < 2; sel.innerHTML = ''; for (let k = 2; k < 31; k++) { const p = el('option', '', dayName(k)); p.value = k; sel.append(p); } if (when.day > 1) sel.value = when.day; sel.onchange = () => { when.day = +sel.value; hours(); bill(); }; hours();
    const n = $('.f-num'), s = stepper(() => when.n, v => { when.n = v; bill(); }, 1); $('.step', n).replaceWith(s);
  }
  let seen = false;
  function places() {
    const p = $('.arcade'); p.innerHTML = ''; const L = []; D.places.forEach(x => { const b = el('button'), w = el('span', 'im'), im = el('img'); b.type = 'button'; b.dataset.v = x.full; im.src = pimg(x.img); im.alt = ''; im.loading = 'lazy'; im.width = 840; im.height = 1050; im.onload = () => hall.lit(b, im); w.append(im); L.push([b, w]); b.append(w, el('b', '', x.full), el('small', '', x.d)); p.append(b); }); $$('.f-place button').forEach(b => { b.onclick = () => seat(b.dataset.v); }); seat(when.place, true); const z = $('.dial'); hall.add([[z, z], ...L]); if (!hall.c.parentElement) $('#zakaz').prepend(hall.c); hall.place(); if (seen) hall.lit(z);
  }
  function hours() { const s = $('.f-time select'), from = when.day === 0 ? Math.max(D.open, hour() + 1) : D.open, L = []; for (let h = from; h < D.close; h++) L.push(h); if (!L.includes(when.hour)) when.hour = L.includes(20) ? 20 : L[0]; s.innerHTML = ''; L.forEach(h => { const o = el('option', '', h + ':00'); o.value = h; s.append(o); }); s.value = when.hour; const set = h => { when.hour = h; s.value = h; dial(from); bill(); }; s.onchange = () => set(+s.value); dial(from, set); }
  /* циферблат: рабочие часы бара стоят на своих местах, как на обычных часах. Если часов больше двенадцати, остаётся список в середине */
  function dial(from, set) {
    const z = $('.dial'), box = $('.hours', z), n = D.close - D.open; if (set) { box.innerHTML = ''; for (let h = D.open; h < D.close && n <= 12; h++) { const b = el('button', '', h), a = h % 12 * Math.PI / 6; b.type = 'button'; b.dataset.h = h; b.setAttribute('aria-label', `${h}:00`); b.disabled = h < from; b.style.left = 50 + 37 * Math.sin(a) + '%'; b.style.top = 50 - 37 * Math.cos(a) + '%'; b.onclick = () => set(h); box.append(b); } }
    $$('button', box).forEach(b => b.setAttribute('aria-pressed', +b.dataset.h === when.hour)); z.style.setProperty('--a', when.hour % 12 * 30 + 'deg');
  }
  function seat(v, quiet) { if (v && !D.places.some(p => p.full === v)) v = ''; when.place = v; $$('.f-place button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); $('.arcade').classList.toggle('one', !!v); hall.kick(); if (!quiet) bill(); }

  /* ---------- заказ ---------- */
  function message() { const L = [...cart].map(([n, q]) => `• ${n}${q > 1 ? `, ${q} шт.` : ''}`); return [`Здравствуйте! Заказ с сайта «${D.name}».`, when.name && `Имя: ${when.name}`, `Когда: ${dayName(when.day)}, ${when.hour}:00`, `Гостей: ${when.n}`, `Место: ${when.place || 'любое свободное'}`, L.length ? 'Приготовить к приходу:\n' + L.join('\n') : 'Блюда закажем на месте.'].filter(Boolean).join('\n'); }
  function bill() {
    const n = count(), has = [...cart.keys()].map(find), sum = [...cart].reduce((a, [k, q]) => a + (find(k)?.p || 0) * q, 0), full = has.length && has.every(i => i?.p), total = full ? `${sum.toLocaleString('ru')} ₽` : '';
    const mn = $('.mine'); mn.hidden = !n; mn.textContent = `Ваш заказ: ${total || n}`;
    const b = $('.bill'), fk = [...$$('.bill button')].indexOf(document.activeElement); b.innerHTML = ''; const w = el('p', 'when', `${dayName(when.day)[0].toUpperCase() + dayName(when.day).slice(1)}, `); w.append(el('span', 'nb', `в ${when.hour}:00`)); b.append(w, el('p', 'who', `${when.n} ${plural(when.n, 'человек', 'человека', 'человек')}, ${(when.place || 'Любое свободное место').replace(/^./, x => x.toLowerCase())}${when.name ? `. Имя: ${when.name}` : ''}`));
    if (n) { const u = el('ul'); cart.forEach((q, k) => { const it = find(k), l = el('li'); l.append(el('span', 't', k), stepper(() => cart.get(k) || 0, v => put(k, v), 0, k), el('em', '', it?.p ? `${(it.p * q).toLocaleString('ru')} ₽` : '')); u.append(l); }); b.append(u); if (total) { const s = el('p', 'sum'); s.append(el('span', '', 'Итого'), el('span', '', total)); b.append(s); if (D.service) b.append(el('p', 's', `Обслуживание ${D.service}% добавят к счёту в баре.`)); } else b.append(el('p', 's', 'Сумму назовёт администратор, когда подтвердит заказ.')); } else b.append(el('p', 's', 'Блюда не выбраны, забронируем только стол. Еду закажете на месте.'));
    if (fk > -1) $$('.bill button')[Math.min(fk, $$('.bill button').length - 1)]?.focus({ preventScroll: true });
    send(); if (root.classList.contains('has') !== n > 0) { root.classList.toggle('has', n > 0); if (innerWidth <= 1020) grid(); } const g = $('.go'); g.textContent = n ? `${dishes(n)}${total ? ` на ${total}` : ' в заказе'}. Дальше` : ''; g.dataset.n = n; float();
  }
  /* СМС короткое: длинное сообщение кириллицей режется на части */
  const short = () => { const d = dayAt(when.day), z = x => String(x).padStart(2, '0'); return `${D.name}, заказ на ${z(d.getUTCDate())}.${z(d.getUTCMonth() + 1)} в ${when.hour}:00, ${when.n} чел., ${when.place || 'любое место'}. ${cart.size ? [...cart].map(([n, q]) => q > 1 ? `${n} ${q} шт.` : n).join(', ') : 'Только стол'}${when.name ? `. ${when.name}` : ''}`; };
  const touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 1;
  const WAY = {
    sms: { t: 'СМС', on: () => touch, b: 'Отправить по СМС', h: () => `sms:${D.phone}?&body=${encodeURIComponent(short())}`, a: 'Открылись сообщения, текст заказа уже написан. Нажмите там кнопку отправки, и администратор перезвонит вам.' },
    wa: { t: 'WhatsApp', on: () => true, b: 'Отправить в WhatsApp', h: () => `https://wa.me/${D.phone.slice(1)}?text=${encodeURIComponent(message())}`, a: 'Открылся WhatsApp, текст заказа уже написан. Нажмите там кнопку отправки, и администратор ответит вам.' },
    tg: { t: 'Telegram', on: () => true, b: 'Отправить в Telegram', h: () => `https://t.me/${D.phone}?text=${encodeURIComponent(message())}`, a: 'Открылся Telegram, текст заказа уже написан. Нажмите там кнопку отправки, и администратор ответит вам.' },
    max: { t: 'MAX', on: () => !!D.max, b: 'Отправить в MAX', h: () => D.max, copy: 1, a: 'Открылся MAX. Текст заказа скопирован: нажмите на поле сообщения, выберите «Вставить» и отправьте.' }
  };
  function send() {
    const m = WAY[D.way]?.on() ? D.way : '', b = $('.send .main'), call = $('.send .call'), w = $('.ways'); $('.or').hidden = !m; call.hidden = !m;
    const link = (a, k) => { const x = WAY[k]; a.href = x.h(); if (k !== 'sms') { a.target = '_blank'; a.rel = 'noopener'; } a.onclick = () => { if (x.copy) navigator.clipboard?.writeText(message()).catch(() => { }); const p = $('.after'); p.textContent = x.a; p.hidden = false; }; };
    if (m) { b.textContent = WAY[m].b; link(b, m); } else { b.textContent = 'Позвонить '; b.append(el('span', 'nb', tel(D.phone))); b.href = 'tel:' + D.phone; b.removeAttribute('target'); b.onclick = null; }
    w.innerHTML = ''; w.append(el('span', '', m ? 'Или отправьте в ' : 'Или отправьте сообщением: ')); if (m) w.firstChild.textContent = 'Или другим способом: '; Object.keys(WAY).filter(k => k !== m && WAY[k].on()).forEach(k => { const a = el('a', '', WAY[k].t); link(a, k); w.append(a); });
  }
  let near = true; const float = () => { const g = $('.go'); g.hidden = near || !+g.dataset.n; };

  /* ---------- запуск ---------- */
  function draw() { cat = Math.min(cat, D.menu.length - 1); head(); tabs(); list(); places(); form(); bill(); }
  /* фото остальных разделов тихо подгружаются заранее, чтобы раздел открывался сразу; на слабой связи и в экономии трафика не грузим */
  function ahead() {
    const n = navigator.connection; if (n && (n.saveData || /2g|3g/.test(n.effectiveType || ''))) return; const L = [...new Set(D.menu.flatMap(c => c.items).filter(i => i.i).map(i => /[/.]/.test(i.i) ? i.i : `img/b/${i.i}-s.webp`))]; let k = 0;
    const next = () => { if (k >= L.length) return; const im = new Image(); im.fetchPriority = 'low'; im.onload = im.onerror = next; im.src = L[k++]; }; for (let q = 0; q < 3; q++) next();
  }
  /* часы и вход загораются, когда до них долистали */
  function show() { const on = e => { if (e.id === 'adres') e.classList.add('vkl'); else { seen = true; hall.lit(e); } }; if (!('IntersectionObserver' in window)) { on($('#adres')); on($('.dial')); return; } const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { on(e.target); o.unobserve(e.target); } }), { threshold: .3 }); o.observe($('#adres')); o.observe($('.dial')); if ('ResizeObserver' in window) new ResizeObserver(() => hall.place()).observe($('#zakaz')); }
  load().then(d => {
    D = clean(d); try { cart = new Map(JSON.parse(mem('sessionStorage', BOX) || '[]').filter(([n]) => { const i = find(n); return i && !i.bar; })); } catch (e) { } draw(); document.fonts?.load('900 40px Name', 'Подвал').then(fit); document.fonts?.ready.then(grid); addEventListener('resize', () => { fit(); grid(); }); $$('a[href="#menu"]').forEach(a => { a.onclick = e => { e.preventDefault(); face(); }; }); swipe($('.list'), d => { if (D.menu[cat + d]) pick(cat + d); }); swipe(dlg, turn); let was = hour(); setInterval(() => { head(); if (hour() !== was) { was = hour(); form(); bill(); } }, 6e4);
    $('.f-name input').addEventListener('input', e => { when.name = e.target.value.trim(); bill(); }); $('form').addEventListener('submit', e => { e.preventDefault(); $('#otpravka').scrollIntoView(); });
    const big = $('.big'), set = on => { root.classList.toggle('big', on); big.setAttribute('aria-pressed', on); big.textContent = on ? 'Обычный' : 'Крупнее'; }; set(mem('localStorage', 'podval-big') === '1'); big.onclick = () => { const on = !root.classList.contains('big'); set(on); mem('localStorage', 'podval-big', on ? '1' : '0'); fit(); grid(); };
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { near = !es.at(-1).isIntersecting; float(); }, { rootMargin: '-40% 0px -35% 0px' }).observe($('.list')); root.classList.add('js'); brick.start(); show(); const late = () => setTimeout(ahead, 700); document.readyState === 'complete' ? late() : addEventListener('load', late);
    if (location.hash.length > 1) setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }), 80); window.__p = { get D() { return D; }, cart, when, message, short, pick, open: n => open(find(n)), shut };
  }).catch(e => { console.error(e); $('main').innerHTML = $('noscript').textContent; });
  /* живой просмотр из админки */
  addEventListener('message', e => { if (e.origin !== location.origin || e.data?.type !== 'podval' || !D) return; const demo = D.demo; D = clean(e.data.content); D.demo = demo; if (D.menu[e.data.cat]) cat = e.data.cat; draw(); const t = { entry: 'top', menu: 'menu', places: 'kabinki', find: 'adres' }[e.data.go]; if (t) document.getElementById(t).scrollIntoView({ behavior: 'instant' }); });
})();
