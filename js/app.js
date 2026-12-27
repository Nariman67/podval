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
    $$('[data-tel]').forEach(a => { a.href = 'tel:' + D.phone; const n = tel(D.phone); if (a.classList.contains('tel')) { a.innerHTML = ''; a.append(el('span', 'n', n)); a.setAttribute('aria-label', 'Позвонить ' + n); } else { a.textContent = 'Позвонить '; if (!a.closest('.lead')) a.append(el('span', 'nb', n)); } });
    const o = hour() >= D.open && hour() < D.close, w = $('.now'); w.classList.toggle('on', o); w.textContent = o ? `Сейчас открыто, работаем до ${D.close}:00` : `Сейчас закрыто, откроемся в ${D.open}:00`;
    $('.addr').textContent = `${D.city}, ${D.address}`; const h = $('.hours'); h.textContent = `Каждый день с ${D.open}:00 до ${D.close}:00, телефон `; h.append(el('span', 'nb', tel(D.phone))); const g = $('.g2'), y = $('.ya'); g.href = D.map2gis || '#'; g.hidden = !D.map2gis; y.href = D.mapYandex || '#'; y.hidden = !D.mapYandex;
    $('.mark').textContent = D.rating ? `${D.rating} из 5 в 2ГИС, ${D.votes} ${plural(D.votes, 'оценка', 'оценки', 'оценок')}` : ''; const b = $('blockquote div'); b.innerHTML = ''; (D.reviews || []).forEach(r => b.append(el('span', '', `«${r}»`)));
    $('.legal').textContent = [D.legal, `${D.name}, ${D.city}, ${D.address}. ${tel(D.phone).replace(/ /g, '\u00a0')}.`, D.service ? `Обслуживание ${D.service}%.` : '', D.primer ? 'Вес, состав и цены условные.' : '', D.demo ? 'Фото блюд для примера.' : '', D.demo ? 'Пример сайта, предложение заведению.' : ''].filter(Boolean).join(' '); $('.demo').hidden = !D.demo; fit();
  }
  /* имя любой длины встаёт в лучи света: считаем от того, как картинка легла на экран; длинное делится на две строки */
  function fit() {
    const v = $('.vhod'), W = v.clientWidth, H = v.clientHeight, m = innerWidth <= 759, ar = m ? .875 : 16 / 9, iw = Math.max(W, H * ar), ih = iw / ar, top = .3 * (H - ih), c = document.createElement('canvas').getContext('2d'), n = (D.name || ' ').toLocaleUpperCase('ru'); c.font = '900 100px Name';
    const w = s => c.measureText(s).width / 100, wide = Math.min(W * .88, iw * (m ? .86 : .46)), cap = iw * (m ? .27 : .155); let best = { fs: Math.min(cap, wide / w(n)), t: n, n: 1 };
    n.split(' ').forEach((_, i, a) => { if (!i) return; const l = [a.slice(0, i).join(' '), a.slice(i).join(' ')], fs = Math.min(cap * .62, wide / Math.max(...l.map(w))); if (fs > best.fs * 1.15) best = { fs, t: l.join('\n'), n: 2 }; });
    $('h1', v).textContent = best.t; v.style.setProperty('--fs', best.fs.toFixed(1) + 'px'); v.style.setProperty('--pt', Math.max(8, top + ih * (m ? .175 : .205) - best.fs * best.n * .5).toFixed(1) + 'px');
  }

  /* ---------- меню ---------- */
  const all = () => D.menu.flatMap(c => c.items).filter(i => !i.bar), priced = () => all().length && all().every(i => i.p);
  function tabs() { const t = $('.tabs'); t.innerHTML = ''; D.menu.forEach((c, i) => { const b = el('button', '', c.t); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === cat); b.onclick = () => pick(i); t.append(b); }); $('.price-note').textContent = D.primer ? `Вес, состав и цены в этом примере условные. Обслуживание ${D.service}%.` : priced() ? (D.service ? `К счёту добавится обслуживание ${D.service}%.` : '') : `Цены назовёт администратор, когда подтвердит заказ.${D.service ? ` Обслуживание ${D.service}%.` : ''}`; }
  function pick(i, move = true) { cat = i; $$('.tabs button').forEach((b, k) => { b.setAttribute('aria-selected', k === i); }); list(); if (move) { const y = $('.list').getBoundingClientRect().top + scrollY - $('.tabs').offsetHeight - $('header').offsetHeight; if (scrollY > y) scrollTo({ top: y, behavior: 'smooth' }); } }
  function stepper(get, set, min, name) { const s = el('div', 'step'), a = el('button', '', '−'), o = el('output', '', get()), b = el('button', '', '+'); a.type = b.type = 'button'; a.setAttribute('aria-label', name ? `Убрать одно: ${name}` : 'Меньше'); b.setAttribute('aria-label', name ? `Ещё одно: ${name}` : 'Больше'); a.onclick = () => { set(Math.max(min, get() - 1)); o.textContent = get(); }; b.onclick = () => { set(Math.min(50, get() + 1)); o.textContent = get(); }; s.append(a, o, b); return s; }
  function control(it, small) {
    const r = el('div', 'r'); r.dataset.n = it.n; if (small) r.dataset.s = 1; if (it.bar) { r.append(el('p', 'only', 'Закажете на месте')); return r; } const n = cart.get(it.n) || 0;
    if (!n) { const b = el('button', 'add', small ? 'Добавить' : 'Добавить в заказ'); b.type = 'button'; b.setAttribute('aria-label', `Добавить: ${it.n}`); b.onclick = () => { put(it.n, 1); const c = control(it, small); r.replaceWith(c); c.querySelector('button:last-child')?.focus({ preventScroll: true }); }; r.append(b); }
    else r.append(stepper(() => cart.get(it.n) || 0, v => { put(it.n, v); if (!v) r.replaceWith(control(it, small)); }, 0, it.n)); return r;
  }
  const vol = w => /(^|[\d\s])(мл|л)\.?$/i.test(w) ? 'Объём' : /шт/.test(w) ? 'Порция' : 'Вес';
  let eye; const see = () => { eye?.disconnect(); const s = $$('.sp'); if (!('IntersectionObserver' in window)) return s.forEach(x => x.classList.add('see')); eye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('see'); eye.unobserve(e.target); } }), { threshold: .12 }); s.forEach(x => eye.observe(x)); };
  function spread(it) {
    const a = el('article', 'sp'), f = el('div', 'ph' + (/[/.]/.test(it.i) ? ' own' : '')), im = el('img'), t = el('div', 'tx'); im.alt = it.n; im.loading = 'lazy'; im.decoding = 'async'; im.width = 1300; im.height = 1430;
    if (/[/.]/.test(it.i)) im.src = it.i; else { im.sizes = '(max-width:759px) 100vw, 50vw'; im.srcset = `img/b/${it.i}-s.webp 720w, img/b/${it.i}.webp 1300w`; im.src = `img/b/${it.i}.webp`; } f.append(im); t.append(el('h3', '', it.n));
    const parts = (it.d || '').split(',').map(s => s.trim()).filter(Boolean); if (parts.length > 3) { const u = el('ul', 'in'); parts.forEach(s => u.append(el('li', '', s[0].toUpperCase() + s.slice(1)))); t.append(u); } else if (it.d) t.append(el('p', 'd', it.d));
    const x = el('dl', 'sx'); [[it.w && vol(it.w), it.w], ['Цена', it.p ? `${it.p.toLocaleString('ru')} ₽` : '']].forEach(([k, v]) => { if (!v) return; const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); x.append(d); }); if (x.children.length) t.append(x); t.append(control(it)); a.append(f, t); return a;
  }
  function row(it) { const a = el('article', 'it' + (it.i && flat ? ' pc' : '')), t = el('div'); if (it.i && flat) { const im = el('img', 'mini'); im.alt = ''; im.loading = 'lazy'; im.width = im.height = 110; im.src = /[/.]/.test(it.i) ? it.i : `img/b/${it.i}-s.webp`; a.append(im); } t.append(el('h3', '', it.n)); if (it.d) t.append(el('p', 'd', it.d)); const c = el('p', 'c', it.p ? `${it.p.toLocaleString('ru')} ₽` : ''); if (it.w) c.append(el('span', '', it.w)); a.append(t, c, control(it, 1)); return a; }
  let flat = mem('sessionStorage', 'podval-spisok') === '1'; const view = () => $$('.view button').forEach(b => { b.setAttribute('aria-pressed', !!b.dataset.v === flat); b.onclick = () => { flat = !!b.dataset.v; mem('sessionStorage', 'podval-spisok', flat ? '1' : '0'); view(); list(); }; });
  function list() {
    const L = $('.list'), c = D.menu[cat], b = flat ? [] : c.items.filter(i => i.i), s = c.items.filter(i => flat || !i.i); L.innerHTML = ''; L.setAttribute('aria-label', c.t); b.forEach(i => L.append(spread(i))); if (s.length) { const r = el('div', 'rest'), k = el('div'); s.forEach(i => k.append(row(i))); r.append(k); L.append(r); }
    const nx = D.menu[cat + 1], e = el('div', 'end'), n = el(nx ? 'button' : 'a', 'btn', nx ? `Дальше: ${nx.t}` : 'Дальше: назначить время'); if (nx) { n.type = 'button'; n.onclick = () => pick(cat + 1); } else n.href = '#zakaz'; e.append(n); L.append(e); see();
  }
  function put(n, q) { q ? cart.set(n, q) : cart.delete(n); mem('sessionStorage', BOX, JSON.stringify([...cart])); bill(); }
  const count = () => [...cart.values()].reduce((a, b) => a + b, 0), dishes = n => `${n} ${plural(n, 'блюдо', 'блюда', 'блюд')}`;

  /* ---------- время, гости, место ---------- */
  const dayAt = k => { const d = now(); d.setUTCDate(d.getUTCDate() + k); return d; }, dayName = k => { const d = dayAt(k), s = `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`; return k === 0 ? `сегодня, ${s}` : k === 1 ? `завтра, ${s}` : `${s}, ${WD[d.getUTCDay()]}`; }, late = () => hour() >= D.close - 1;
  function form() {
    const o = $('.f-day .opts'), sel = $('.other select'); o.innerHTML = ''; if (late() && when.day === 0) when.day = 1;
    [['Сегодня', 0], ['Завтра', 1], ['Другой день', 2]].forEach(([t, k]) => { const b = el('button', '', t); b.type = 'button'; b.hidden = k === 0 && late(); b.setAttribute('aria-pressed', k < 2 ? when.day === k : when.day > 1); b.onclick = () => { when.day = k; form(); bill(); if (k === 2) $('.other select').focus(); }; o.append(b); }); $('.other').hidden = when.day < 2; sel.innerHTML = ''; for (let k = 2; k < 31; k++) { const p = el('option', '', dayName(k)); p.value = k; sel.append(p); } if (when.day > 1) sel.value = when.day; sel.onchange = () => { when.day = +sel.value; hours(); bill(); }; hours();
    const n = $('.f-num'), s = stepper(() => when.n, v => { when.n = v; bill(); }, 1); $('.step', n).replaceWith(s);
    const p = $('.arcade'); p.innerHTML = ''; D.places.forEach(x => { const b = el('button'), w = el('span', 'im'), im = el('img'); b.type = 'button'; b.dataset.v = x.full; im.src = pimg(x.img); im.alt = ''; im.loading = 'lazy'; im.width = 840; im.height = 1050; w.append(im); b.append(w, el('b', '', x.full), el('small', '', x.d)); p.append(b); }); $$('.f-place button').forEach(b => { b.onclick = () => seat(b.dataset.v); }); seat(when.place, true);
  }
  function hours() { const s = $('.f-time select'), from = when.day === 0 ? Math.max(D.open, hour() + 1) : D.open, L = []; for (let h = from; h < D.close; h++) L.push(h); if (!L.includes(when.hour)) when.hour = L.includes(20) ? 20 : L[0]; s.innerHTML = ''; L.forEach(h => { const o = el('option', '', h + ':00'); o.value = h; s.append(o); }); s.value = when.hour; s.onchange = () => { when.hour = +s.value; bill(); }; }
  function seat(v, quiet) { if (v && !D.places.some(p => p.full === v)) v = ''; when.place = v; $$('.f-place button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); if (!quiet) bill(); }

  /* ---------- заказ ---------- */
  function message() { const L = [...cart].map(([n, q]) => `• ${n}${q > 1 ? `, ${q} шт.` : ''}`); return [`Здравствуйте! Заказ с сайта «${D.name}».`, when.name && `Имя: ${when.name}`, `Когда: ${dayName(when.day)}, ${when.hour}:00`, `Гостей: ${when.n}`, `Место: ${when.place || 'любое свободное'}`, L.length ? 'Приготовить к приходу:\n' + L.join('\n') : 'Блюда закажем на месте.'].filter(Boolean).join('\n'); }
  function bill() {
    const n = count(), has = [...cart.keys()].map(find), sum = [...cart].reduce((a, [k, q]) => a + (find(k)?.p || 0) * q, 0), full = has.length && has.every(i => i?.p), total = full ? `${sum.toLocaleString('ru')} ₽` : '';
    const mn = $('.mine'); mn.hidden = !n; mn.textContent = `Ваш заказ: ${n}`;
    const b = $('.bill'); b.innerHTML = ''; const w = el('p', 'when', `${dayName(when.day)[0].toUpperCase() + dayName(when.day).slice(1)}, `); w.append(el('span', 'nb', `в ${when.hour}:00`)); b.append(w, el('p', 'who', `${when.n} ${plural(when.n, 'человек', 'человека', 'человек')}, ${(when.place || 'Любое свободное место').replace(/^./, x => x.toLowerCase())}${when.name ? `. Имя: ${when.name}` : ''}`));
    if (n) { const u = el('ul'); cart.forEach((q, k) => { const it = find(k), l = el('li'); l.append(el('span', 't', k), stepper(() => cart.get(k) || 0, v => { put(k, v); const y = $$('.list .r').find(x => x.dataset.n === k); y?.replaceWith(control(it, y.dataset.s)); }, 0, k), el('em', '', it?.p ? `${(it.p * q).toLocaleString('ru')} ₽` : '')); u.append(l); }); b.append(u); if (total) { const s = el('p', 'sum'); s.append(el('span', '', 'Итого'), el('span', '', total)); b.append(s); if (D.service) b.append(el('p', 's', `Обслуживание ${D.service}% добавят к счёту в баре.`)); } else b.append(el('p', 's', 'Сумму назовёт администратор, когда подтвердит заказ.')); } else b.append(el('p', 's', 'Блюда не выбраны, забронируем только стол. Еду закажете на месте.'));
    send(); const g = $('.go'); g.textContent = n ? `В заказе ${dishes(n)}. Дальше` : ''; g.dataset.n = n; float();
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
  function draw() { cat = Math.min(cat, D.menu.length - 1); head(); tabs(); view(); list(); form(); bill(); }
  load().then(d => {
    D = clean(d); try { cart = new Map(JSON.parse(mem('sessionStorage', BOX) || '[]').filter(([n]) => { const i = find(n); return i && !i.bar; })); } catch (e) { } draw(); document.fonts?.load('900 40px Name', 'Подвал').then(fit); addEventListener('resize', fit); setInterval(head, 6e4);
    $('.f-name input').addEventListener('input', e => { when.name = e.target.value.trim(); bill(); }); $('form').addEventListener('submit', e => { e.preventDefault(); $('#otpravka').scrollIntoView(); });
    const big = $('.big'), set = on => { root.classList.toggle('big', on); big.setAttribute('aria-pressed', on); big.textContent = on ? 'Обычный' : 'Крупнее'; }; set(mem('localStorage', 'podval-big') === '1'); big.onclick = () => { const on = !root.classList.contains('big'); set(on); mem('localStorage', 'podval-big', on ? '1' : '0'); fit(); };
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { near = !es.at(-1).isIntersecting; float(); }, { rootMargin: '-40% 0px -35% 0px' }).observe($('.list')); root.classList.add('js');
    if (location.hash.length > 1) setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }), 80); window.__p = { get D() { return D; }, cart, when, message, short, pick };
  }).catch(e => { console.error(e); $('main').innerHTML = $('noscript').textContent; });
  /* живой просмотр из админки */
  addEventListener('message', e => { if (e.origin !== location.origin || e.data?.type !== 'podval' || !D) return; const demo = D.demo; D = clean(e.data.content); D.demo = demo; if (D.menu[e.data.cat]) cat = e.data.cat; draw(); const t = { entry: 'top', menu: 'menu', places: 'kabinki', find: 'adres' }[e.data.go]; if (t) document.getElementById(t).scrollIntoView({ behavior: 'instant' }); });
})();
