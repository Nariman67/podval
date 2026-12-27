/* Админка: название, меню, цены, контакты, кабинки. На хостинге пишет через api.php, без него работает как пробная. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], API = '../api.php', KEY = 'podval-prosto-demo';
const LIB = ['set-1', 'set-2', 'set-3', 'hunter', 'assorti', 'nuhut-fry', 'nuhut-tray', 'nuhut-boil', 'munich', 'grill', 'bavar', 'wings', 'shrimp', 'smallfish', 'cheese', 'grenki', 'noodles', 'vobla', 'lesh', 'shamaika', 'anchous', 'drymeat', 'drysausage', 'jerky', 'pistachio', 'peanut', 'chips', 'korki', 'lemonade'];
let D, saved, tok = '', demo = false, ci = 0, open = -1;
const el = (t, c, p = {}) => { const e = document.createElement(t); if (c) e.className = c; Object.assign(e, p); return e; }, clone = o => JSON.parse(JSON.stringify(o));
const toast = (s, bad) => { const t = $('#toast'); t.textContent = s; t.className = 'on' + (bad ? ' bad' : ''); clearTimeout(toast.t); toast.t = setTimeout(() => { t.className = ''; }, bad ? 5200 : 2600); };
async function api(a, body, form) {
  const r = await fetch(`${API}?a=${a}`, { method: body || form ? 'POST' : 'GET', credentials: 'same-origin', cache: 'no-store', headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(tok ? { 'X-Token': tok } : {}) }, body: form || (body ? JSON.stringify(body) : undefined) }); const j = await r.json().catch(() => null); if (!j) throw new Error('nojson'); if (!r.ok) throw Object.assign(new Error(j.error || 'Ошибка'), { code: r.status }); return j;
}
const url = i => /[/.]/.test(i) ? '../' + i : `../img/b/${i}-s.webp`;

/* вход */
async function boot() {
  let s; try { s = await api('state'); } catch (e) { demo = true; }
  if (demo) { D = await (await fetch('../data/content.json', { cache: 'no-store' })).json(); saved = clone(D); try { const o = localStorage.getItem(KEY); if (o) { D = JSON.parse(o); saved = clone(D); } } catch (e) { } $('#demo').hidden = false; return ready(); }
  if (s.auth) { tok = s.token; D = s.content; saved = clone(D); return ready(); }
  const f = $('#login'); f.hidden = false; f.dataset.first = s.first ? 1 : ''; $('.key', f).hidden = !s.first; $('.lead', f).textContent = s.first ? 'Первый вход. Введите код установки и придумайте пароль, не короче 8 знаков.' : 'Введите пароль администратора'; $('h1', f).textContent = s.name || 'Подвал'; if (s.first) { f.password.autocomplete = 'new-password'; $('button', f).textContent = 'Создать пароль'; } f.password.focus();
}
$('#login').addEventListener('submit', async e => { e.preventDefault(); const f = e.target, b = $('button', f); b.disabled = true; $('.err').textContent = ''; try { const r = await api(f.dataset.first ? 'setup' : 'login', { password: f.password.value, key: f.key.value.trim() }); tok = r.token; D = r.content; saved = clone(D); f.hidden = true; ready(); } catch (x) { $('.err').textContent = x.message === 'nojson' ? 'Сервер не ответил, попробуйте ещё раз' : x.message; } b.disabled = false; });

function ready() {
  $('#app').hidden = false; tabs(); draw(); const fr = $('iframe'); if (matchMedia('(min-width:1001px)').matches) { fr.src = '../index.html#menu'; fr.onload = () => setTimeout(push, 1500); } state();
}
/* предпросмотр: настоящий сайт в окошке */
let pt, to; const push = go => { if (typeof go === 'string') to = go; clearTimeout(pt); pt = setTimeout(() => { $('iframe').contentWindow?.postMessage({ type: 'podval', content: clone(D), go: to, cat: ci }, location.origin); to = undefined; }, 160); };
const dirty = () => JSON.stringify(D) !== JSON.stringify(saved);
function state() { const d = dirty(), s = $('.state'); s.textContent = d ? 'Есть несохранённые правки' : 'Всё сохранено'; s.classList.toggle('dirty', d); $('#save').disabled = !d; $('header strong').textContent = D.name || 'Без названия'; }
const change = go => { state(); push(go); };
addEventListener('beforeunload', e => { if (D && dirty()) e.preventDefault(); });

$('#save').onclick = async () => {
  const bad = check(); if (bad) return toast(bad, true); const b = $('#save'); b.disabled = true;
  try { if (demo) { localStorage.setItem(KEY, JSON.stringify(D)); } else { const r = await api('save', { content: D }); D = r.content; } saved = clone(D); state(); toast(demo ? 'Сохранено в этом браузере' : 'Сохранено. Гости уже видят новое'); }
  catch (e) { state(); toast(e.code === 401 ? 'Вход устарел. Обновите страницу и войдите снова' : e.message === 'nojson' ? 'Сервер не ответил, правки не сохранены' : e.message, true); }
};
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS') { e.preventDefault(); if (!$('#save').disabled) $('#save').click(); } });
function check() { if (!D.name.trim()) return 'Напишите название бара'; if (!/^\+7\d{10}$/.test(D.phone)) return 'Телефон: +7 и 10 цифр'; if (D.max && !/^https:\/\/max\.ru\//.test(D.max)) return 'Ссылка MAX начинается с https://max.ru/'; if (D.way === 'max' && !D.max) return 'Для заказов в MAX нужна ссылка на профиль'; if (D.open >= D.close) return 'Закрытие должно быть позже открытия'; for (const c of D.menu) { if (!c.t.trim()) return 'У раздела меню нет названия'; for (const i of c.items) if (!i.n.trim()) return `В разделе «${c.t}» есть блюдо без названия`; } return ''; }
$('#reset').onclick = async () => { if (!confirm('Убрать все пробные правки?')) return; localStorage.removeItem(KEY); D = await (await fetch('../data/content.json', { cache: 'no-store' })).json(); saved = clone(D); ci = 0; draw(); change(); };

function tabs() { $$('#tabs button').forEach(b => { b.onclick = () => { $$('#tabs button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); }); $$('main>section').forEach(s => { s.hidden = s.dataset.p !== b.dataset.tab; }); push({ menu: 'menu', bar: 'entry', places: 'places' }[b.dataset.tab]); }; }); }
const field = (label, val, set, o = {}) => { const l = el('label', o.w ? 'w' : ''); l.append(label); const i = o.sel ? el('select') : el(o.area ? 'textarea' : 'input'); if (o.sel) o.sel.forEach(([v, t]) => i.append(el('option', '', { value: v, textContent: t }))); if (o.type) i.type = o.type; if (o.mode) i.inputMode = o.mode; if (o.max) i.maxLength = o.max; if (o.ph) i.placeholder = o.ph; i.value = val ?? ''; i.addEventListener('input', () => { set(i.value, i); change(); }); l.append(i); if (o.hint) l.append(el('div', 'hint', { textContent: o.hint })); return l; };

function draw() { cats(); items(); bar(); places(); safe(); }
/* меню */
function cats() {
  const b = $('#cats'); b.innerHTML = ''; D.menu.forEach((c, i) => b.append(el('button', i === ci ? 'on' : '', { type: 'button', textContent: c.t || 'Без названия', onclick: () => { ci = i; open = -1; cats(); items(); push('menu'); } })));
  if (D.menu.length < 7) b.append(el('button', 'new', { type: 'button', textContent: '+ раздел', onclick: () => { D.menu.push({ t: 'Новое', items: [] }); ci = D.menu.length - 1; open = -1; cats(); items(); change(); $('#catbox').open = true; } }));
  const x = $('#catbox>div'), c = D.menu[ci]; x.innerHTML = ''; if (!c) return;
  x.append(field('Название раздела', c.t, v => { c.t = v; $$('#cats button')[ci].textContent = v || 'Без названия'; }, { max: 24 }));
  const r = el('div', 'row'); r.append(btn('Левее', () => mv(D.menu, ci, -1, i => { ci = i; cats(); items(); })), btn('Правее', () => mv(D.menu, ci, 1, i => { ci = i; cats(); items(); })), btn('Удалить раздел', () => { if (!confirm(`Удалить раздел «${c.t}» и все блюда в нём?`)) return; D.menu.splice(ci, 1); ci = Math.max(0, ci - 1); cats(); items(); change(); }, 'del')); x.append(r);
}
const btn = (t, f, c = '') => el('button', 'b ' + c, { type: 'button', textContent: t, onclick: f });
function mv(a, i, d, done) { const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; done(j); change(); }
function items() {
  const b = $('#items'), c = D.menu[ci]; b.innerHTML = ''; $('#addItem').hidden = !c; if (!c) return; if (!c.items.length) b.append(el('p', 'hint', { textContent: 'В этом разделе пока нет блюд.' }));
  const al = D.menu.flatMap(m => m.items).filter(x => !x.off && !x.bar), no = [['цены', 'p'], ['веса', 'w'], ['фото', 'i']].map(([t, k]) => [t, al.filter(x => !x[k]).length]).filter(x => x[1]); if (no.length) b.append(el('p', 'hint need', { textContent: 'Чтобы меню выглядело полностью, добавьте. Блюд без ' + no.map(([t, n]) => `${t}: ${n}`).join(', без ') + '. Вес и состав открываются кнопкой «⋯» справа.' }));
  c.items.forEach((it, i) => {
    const r = el('div', 'it' + (it.off ? ' off' : '')), ph = el('button', 'ph' + (/[/.]/.test(it.i) ? ' own' : ''), { type: 'button', title: 'Сменить фото', onclick: () => photo(it) }); if (it.i) ph.style.backgroundImage = `url("${url(it.i)}")`; else ph.textContent = 'нет фото'; ph.setAttribute('aria-label', `Фото: ${it.n}`);
    const n = el('input', 'nm', { value: it.n, maxLength: 48, placeholder: 'Название' }); n.setAttribute('aria-label', 'Название блюда'); n.oninput = () => { it.n = n.value; change(); };
    const pw = el('div', 'price'), p = el('input', '', { value: it.p || '', inputMode: 'numeric', placeholder: 'цена', maxLength: 6 }); p.setAttribute('aria-label', `Цена: ${it.n}`); p.oninput = () => { p.value = p.value.replace(/\D/g, ''); it.p = +p.value || 0; change(); }; pw.append(p);
    const m = el('button', 'more', { type: 'button', textContent: open === i ? '×' : '⋯', onclick: () => { open = open === i ? -1 : i; items(); } }); m.setAttribute('aria-label', 'Ещё'); m.setAttribute('aria-expanded', open === i); r.append(ph, n, pw, m);
    if (open === i) { const x = el('div', 'ex'); x.append(field('Что входит, через запятую', it.d, v => { it.d = v; }, { max: 140, area: true }), field('Вес или объём', it.w, v => { it.w = v; }, { max: 14, ph: '200 г или 0,5 л' })); const q = el('div', 'row'); q.append(btn(it.off ? 'Показать гостям' : 'Сегодня нет', () => { it.off = it.off ? 0 : 1; items(); change(); }), btn(it.bar ? 'Разрешить заказ заранее' : 'Только в баре', () => { it.bar = it.bar ? 0 : 1; items(); change(); }), btn('Выше', () => mv(c.items, i, -1, j => { open = j; items(); })), btn('Ниже', () => mv(c.items, i, 1, j => { open = j; items(); })), btn('Удалить', () => { if (!confirm(`Удалить «${it.n}»?`)) return; c.items.splice(i, 1); open = -1; items(); change(); }, 'del')); x.append(q); r.append(x); }
    b.append(r);
  });
}
$('#addItem').onclick = () => { const c = D.menu[ci]; if (c.items.length >= 60) return toast('В разделе не больше 60 блюд', true); c.items.push({ n: '', d: '', w: '', p: 0, i: '' }); open = -1; items(); change(); $$('#items .nm').at(-1).focus(); };

/* фото: уменьшаем прямо в телефоне, на сервер уходит уже лёгкая картинка */
async function shrink(file, side) { const im = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, side / Math.max(im.width, im.height)), c = el('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, 'image/jpeg', .86)); }
async function upload(file, square) {
  if (!file.type.startsWith('image/')) throw new Error('Это не картинка'); let b; try { b = await shrink(file, 1600); } catch (e) { throw new Error('Не получилось открыть это фото. Подойдёт JPG или PNG'); }
  if (demo) throw new Error('В пробной админке свои фото не сохраняются. На хостинге заработает'); const f = new FormData(); f.append('file', b, 'photo.jpg'); return (await api('upload', null, f)).path;
}
let cur; function photo(it) { cur = it; const d = $('#photo'), l = $('.lib', d); l.innerHTML = ''; LIB.forEach(k => { const b = el('button', it.i === k ? 'on' : '', { type: 'button', onclick: () => { it.i = k; d.close(); items(); change(); } }); b.style.backgroundImage = `url("${url(k)}")`; b.setAttribute('aria-label', k); l.append(b); }); d.showModal(); }
$('#photo').addEventListener('close', e => { if (e.target.returnValue === 'none') { cur.i = ''; items(); change(); } e.target.returnValue = ''; });
$('#photo input').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; toast('Загружаю фото'); try { cur.i = await upload(f, true); $('#photo').close(); items(); change(); toast('Фото готово. Не забудьте сохранить'); } catch (x) { toast(x.message, true); } });

/* название и контакты */
function bar() {
  const s = $('[data-p=bar]'); s.innerHTML = ''; const g = el('div', 'grid'); s.append(g);
  g.append(field('Название', D.name, v => { D.name = v; }, { w: 1, max: 28, hint: 'Крупно на картинке входа. Чем короче, тем больше буквы.' }), field('Заголовок под картинкой', D.slogan, v => { D.slogan = v; }, { w: 1, max: 44 }), field('Строка под ней', D.sub, v => { D.sub = v; }, { w: 1, max: 80 }));
  g.append(field('Телефон для звонков и заказов', D.phone, (v, i) => { let d = v.replace(/\D/g, ''); if (d[0] === '8') d = '7' + d.slice(1); D.phone = d ? '+' + d.slice(0, 11) : ''; }, { type: 'tel', max: 20, w: 1 }), field('Открываемся', D.open, v => { D.open = +v; }, { sel: Array.from({ length: 24 }, (_, i) => [i, i + ':00']) }), field('Закрываемся', D.close, v => { D.close = +v; }, { sel: Array.from({ length: 24 }, (_, i) => [i + 1, i + 1 + ':00']) }));
  g.append(field('Куда приходят заказы', D.way || 'sms', v => { D.way = v; }, { w: 1, sel: [['sms', 'СМС на этот телефон'], ['wa', 'WhatsApp на этом телефоне'], ['tg', 'Telegram на этом телефоне'], ['max', 'MAX, нужна ссылка ниже']], hint: 'Это главная кнопка в конце заказа. Остальные способы гость увидит мелко под ней.' }), field('Ссылка на ваш профиль в MAX', D.max, v => { D.max = v.trim(); }, { w: 1, type: 'url', ph: 'https://max.ru/u/...', hint: 'В приложении MAX: Профиль, Поделиться. Пусто: кнопки MAX не будет.' }), field('Обслуживание, %', D.service, (v, i) => { i.value = v.replace(/\D/g, '').slice(0, 2); D.service = +i.value || 0; }, { mode: 'numeric' }));
  g.append(field('Адрес', D.address, v => { D.address = v; }, { max: 40 }), field('Город', D.city, v => { D.city = v; }, { max: 30 }), field('Ссылка на 2ГИС', D.map2gis, v => { D.map2gis = v.trim(); }, { w: 1, type: 'url' }), field('Ссылка на Яндекс Карты', D.mapYandex, v => { D.mapYandex = v.trim(); }, { w: 1, type: 'url' }), field('Оценка в 2ГИС', D.rating, v => { D.rating = v.trim(); }, { max: 4, ph: '4,8' }), field('Сколько оценок', D.votes, (v, i) => { i.value = v.replace(/\D/g, ''); D.votes = +i.value || 0; }, { mode: 'numeric', max: 6 }), field('Отзывы, каждый с новой строки', (D.reviews || []).join('\n'), v => { D.reviews = v.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 4); }, { w: 1, area: 1, max: 240, hint: 'До четырёх коротких. Только настоящие слова гостей.' }), field('Реквизиты внизу сайта', D.legal, v => { D.legal = v; }, { w: 1, max: 140, ph: 'ИП Фамилия И. О., ИНН, ОГРНИП' }));
}
function places() {
  const s = $('[data-p=places]'); s.innerHTML = ''; D.places.forEach(p => { const c = el('div', 'pl'), pic = el('label', 'pic'), f = el('input', '', { type: 'file', accept: 'image/*', hidden: true }); pic.title = 'Сменить фото'; pic.style.backgroundImage = `url("${/[/.]/.test(p.img) ? '../' + p.img : `../img/${p.img}.webp`}")`; pic.append(f); f.onchange = async () => { const x = f.files[0]; if (!x) return; toast('Загружаю фото'); try { p.img = await upload(x); places(); change('places'); toast('Фото готово. Не забудьте сохранить'); } catch (e) { toast(e.message, true); } }; const d = el('div'); d.append(field('Название', p.full, v => { p.full = v; }, { max: 40 }), field('Что внутри', p.d, v => { p.d = v; }, { max: 60 })); c.append(pic, d); s.append(c); }); s.append(el('p', 'hint', { textContent: 'Нажмите на картинку, чтобы поставить своё фото. Лучше вертикальное, вечером, с включённым светом.' }));
}
function safe() {
  const s = $('[data-p=safe]'); s.innerHTML = ''; if (demo) { s.append(el('p', 'hint', { textContent: 'Пароль появится на хостинге: первый вход попросит придумать его.' })); return; }
  const f = el('form', 'grid'), a = field('Старый пароль', '', () => { }, { type: 'password' }), b = field('Новый пароль, от 8 знаков', '', () => { }, { type: 'password' }); $('input', a).autocomplete = 'current-password'; $('input', b).autocomplete = 'new-password'; const go = el('button', 'b main', { type: 'submit', textContent: 'Сменить пароль' }); f.append(a, b, go); f.onsubmit = async e => { e.preventDefault(); try { await api('password', { old: $('input', a).value, password: $('input', b).value }); f.reset(); toast('Пароль изменён'); } catch (x) { toast(x.message, true); } }; s.append(f, el('p', 'hint', { textContent: ' ' }), btn('Выйти', async () => { await api('logout', {}); location.reload(); }));
}
boot();
