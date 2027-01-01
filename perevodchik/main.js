/* Переводчик с контекстом: экран, история, избранное. Перевод делает серверная функция «perevod».
   Вход общий с Экмафиси: тот же адрес github.io и тот же проект Supabase, поэтому вошедший там вошёл и здесь. */
(() => {
  const C = window.CONFIG, $ = id => document.getElementById(id);
  const sb = supabase.createClient(C.url, C.key, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true } });
  const YAZYKI = { el: 'Греческий', en: 'Английский', ru: 'Русский', bg: 'Болгарский', uk: 'Украинский', de: 'Немецкий', fr: 'Французский', it: 'Итальянский',
    es: 'Испанский', pt: 'Португальский', pl: 'Польский', cs: 'Чешский', sr: 'Сербский', ro: 'Румынский', tr: 'Турецкий', nl: 'Нидерландский', sv: 'Шведский',
    fi: 'Финский', hu: 'Венгерский', he: 'Иврит', ar: 'Арабский', ka: 'Грузинский', hy: 'Армянский', zh: 'Китайский', ja: 'Японский', ko: 'Корейский' };
  /* направление коротко: «Ру–Эл»; греческий — Эл, как он зовёт себя сам */
  const kratko = y => ({ el: 'Эл', es: 'Исп', it: 'Ит', pt: 'Пор', pl: 'Пол', sr: 'Сер', he: 'Ив', hu: 'Вен', ro: 'Рум', ru: 'Ру' })[y] || YAZYKI[y].slice(0, 2);
  /* родной язык — из языков телефона. Экран русский, поэтому русский в их списке важнее первого места, а один английский родным не считается */
  const MOY = (() => { const l = (navigator.languages || []).map(x => x.slice(0, 2)); return l.includes('ru') ? 'ru' : l.find(x => x !== 'en' && YAZYKI[x]) || 'ru'; })();
  const ZNAK = { zvuk: 'M4 9v6h4l5 4V5L8 9H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12', kopiya: 'M9 9h11v11H9zM5 15H4V4h11v1', zvezda: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.8l-5.3 2.9 1.1-5.9L3.5 9.7l5.9-.8z', vniz: 'M6 9l6 6 6-6',
    uchit: 'M2 9.5L12 5l10 4.5L12 14zM6 11.5V16c0 1.4 2.7 2.8 6 2.8s6-1.4 6-2.8v-4.5M22 9.5V15', novaya: 'M12 5v14M5 12h14', nazad: 'M15 5l-7 7 7 7', ubrat: 'M7 7l10 10M17 7L7 17',
    istoriya: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 7v5l3 2', nastrojki: 'M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z' };
  function znak(k) {
    const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'znak'); p.setAttribute('d', ZNAK[k]); s.append(p); return s;
  }

  let uid = null, email = '', ya = {};
  const klyuch = k => `perevod.${uid}.${k}`;
  const chitat = (k, zapas) => { try { return JSON.parse(localStorage.getItem(klyuch(k))) ?? zapas; } catch (e) { return zapas; } };
  const pisat = (k, v) => { try { localStorage.setItem(klyuch(k), JSON.stringify(v)); } catch (e) {} };

  /* создать элемент: el('p', { class: 'x', onclick }, 'текст', дочерний…) — текст всегда как текст, не как разметка */
  function el(tag, svojstva, ...deti) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(svojstva || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
    }
    e.append(...deti.flat().filter(x => x != null && x !== false && x !== ''));
    return e;
  }
  let tSoob = 0;
  function skazat(t) { const s = $('soobshchenie'); s.textContent = t; s.hidden = false; clearTimeout(tSoob); tSoob = setTimeout(() => { s.hidden = true; }, 3500); }

  /* --- сервер --- */
  async function zapros(telo, naKusok) {
    if (!navigator.onLine) throw new Error('Нет связи. История и избранное работают и без неё.');
    const { data: { session } } = await sb.auth.getSession();
    if (!session) throw new Error('Войдите заново.');
    let r;
    try {
      r = await fetch(C.url + '/functions/v1/perevod', { method: 'POST', body: JSON.stringify(telo),
        headers: { Authorization: 'Bearer ' + session.access_token, apikey: C.key, 'Content-Type': 'application/json' } });
    } catch (e) { throw new Error('Сервер недоступен. Проверьте связь.'); }
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Сервер не ответил. Попробуйте ещё раз.');
    const chten = r.body.pipeThrough(new TextDecoderStream()).getReader();
    let ostatok = '', vse = '';
    for (;;) {
      let kus;
      try { kus = await chten.read(); } catch (e) { break; }
      if (kus.done) break;
      const stroki = (ostatok + kus.value).split('\n'); ostatok = stroki.pop();
      for (const s of stroki) {
        const x = JSON.parse(s);
        if (x.error) throw new Error(x.error);
        if (x.ok) return x.zapis;
        vse += x.d;
      }
      if (vse) naKusok(jsonKusok(vse));
    }
    throw new Error('Связь прервалась. Если перевод успел закончиться, он появится в истории.');
  }

  /* --- история: на сервере, копия на устройстве --- */
  let istoriya = [];
  const POLYA = 'id,tekst,kontekst,na,otvet,raskr,izbr,created_at';
  async function podtyanut() {
    if (!navigator.onLine) return;
    const [a, b] = await Promise.all([
      sb.from('perevod_istoriya').select(POLYA).order('created_at', { ascending: false }).limit(300),
      sb.from('perevod_istoriya').select(POLYA).neq('izbr', '[]').order('created_at', { ascending: false }).limit(1000)
    ]);
    if (a.error || b.error) return;
    const m = new Map([...a.data, ...b.data].map(h => [h.id, h]));
    if (tek && m.has(tek.id)) tek = m.get(tek.id);
    istoriya = [...m.values()].sort((x, y) => y.created_at.localeCompare(x.created_at));
    pisat('istoriya', istoriya);
    if (vkladka === 'istoriya' || vkladka === 'izbrannoe') spisok();
  }
  function zapomnit(h) { istoriya = [h, ...istoriya.filter(x => x.id !== h.id)]; pisat('istoriya', istoriya); }

  /* избранное: [{ t, metka, uchit }] у записи; одна фраза — одна строка */
  const izbrano = (h, t) => h.izbr.find(x => x.t === t);
  async function izbr(h, novoe) {
    const bylo = h.izbr; h.izbr = novoe; pisat('istoriya', istoriya);
    const { error } = await sb.from('perevod_istoriya').update({ izbr: novoe }).eq('id', h.id);
    if (error) { h.izbr = bylo; pisat('istoriya', istoriya); skazat('Не сохранилось. Проверьте связь.'); return false; }
    return true;
  }
  /* что русского показать рядом с фразой: для просьбы («как поздравить») исходный текст переводом не служит */
  const poRusski = (h, v) => (v.doslovno || h.tekst).slice(0, 300);

  /* --- звук: для своих — готовая озвучка Экмафиси, иначе голос телефона --- */
  let zvuk = null, itZvuk = null, itNet = 0;
  const TISHINA = 'data:audio/wav;base64,UklGRsQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
  function golosTelefona(t, y) {
    if (!window.speechSynthesis) { skazat('На этом устройстве нет озвучки.'); return; }
    const u = new SpeechSynthesisUtterance(t); u.lang = y; u.rate = .9;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  async function slushat(t, y, knopka) {
    if (zvuk) { zvuk.pause(); zvuk = null; }
    if (!['el', 'en', 'it'].includes(y) || t.length > 300 || !navigator.onLine) { golosTelefona(t, y); return; }
    /* итальянский — голос Azure (1.01.2027). Айфон пускает звук только из нажатия, а ответ приходит позже: плеер один,
       и тишина, сыгранная прямо в нажатии, открывает его. Недавно не вышло (предел, отказ) — сразу голос телефона */
    const it = y === 'it';
    if (it && Date.now() < itNet) { golosTelefona(t, y); return; }
    if (it) { zvuk = itZvuk ||= new Audio(); zvuk.src = TISHINA; zvuk.play().catch(() => {}); }
    knopka.disabled = true;
    try {
      const { data, error } = await sb.functions.invoke('golos', { body: { text: t, lang: y } });
      if (error || !data.url) throw error;
      if (it) { zvuk = itZvuk; zvuk.src = data.url; } else zvuk = new Audio(data.url);
      await zvuk.play();
    } catch (e) { if (it) itNet = Date.now() + 300000; golosTelefona(t, y); } finally { knopka.disabled = false; }
  }

  /* пара языков, между которыми ходит флажок (1.01.2027): своя на каждом устройстве, выбирается в настройках */
  const paraOk = p => Array.isArray(p) && p.length === 2 && p[0] !== p[1] && p.every(y => YAZYKI[y]);
  const para = () => { const p = chitat('para', null); return paraOk(p) ? p : ['el', 'en']; };
  /* другой язык пары выбран вторым — пара меняется местами, а не повторяется; флажок остаётся на том же месте пары */
  function smenitParu(i, y) {
    const bylo = para(), p = [...bylo], gde = bylo.indexOf(na);
    if (p[1 - i] === y) p[1 - i] = p[i];
    p[i] = y; pisat('para', p);
    if (gde >= 0 && !p.includes(na)) { na = p[gde]; pisat('na', na); }
    return p;
  }

  /* --- перевод --- */
  let vkladka = 'perevod', na = 'el', tek = null, kusok = null, zanyat = false, oshibka = '', nomer = 0;
  let vvod = { tekst: '', kontekst: '' };
  const otkryto = new Map();  /* вариант → { zhdu, kusok, oshibka } — раскрытые в текущем ответе */
  /* iz — исходный язык, если человек поправил распознанный */
  async function perevesti(iz) {
    const tekst = vvod.tekst.trim();
    if (!tekst || zanyat) return;
    const n = ++nomer;
    zanyat = true; oshibka = ''; tek = null; kusok = null; otkryto.clear(); risOtvet(); risKnopku();
    $('tekst')?.blur(); $('kontekst')?.blur();
    try {
      const h = await zapros({ action: 'perevod', tekst, kontekst: vvod.kontekst.trim(), na, moy: MOY, iz },
        k => { if (n === nomer) { kusok = k; risOtvet(); } });
      zapomnit(h);
      if (n === nomer) tek = h;
    } catch (e) { if (n === nomer) oshibka = e.message; podtyanut(); }
    if (n !== nomer) return;
    zanyat = false; kusok = null; risOtvet(); risKnopku();
  }
  async function raskryt(h, t) {
    if (otkryto.has(t)) { otkryto.delete(t); risOtvet(); return; }
    if (h.raskr[t]) { otkryto.set(t, {}); risOtvet(); return; }
    const s = { zhdu: true }, tot = () => tek && tek.id === h.id;  /* запись могла перечитаться с сервера */
    otkryto.set(t, s); risOtvet();
    try {
      const r = await zapros({ action: 'raskryt', id: h.id, variant: t }, k => { s.kusok = k; if (tot()) risOtvet(); });
      for (const x of istoriya) if (x.id === h.id) x.raskr[t] = r;
      h.raskr[t] = r; pisat('istoriya', istoriya);
    } catch (e) { s.oshibka = e.message; }
    s.zhdu = false; if (tot()) risOtvet();
  }

  function knopki(h, v, y, raskr) {
    const zv = izbrano(h, v.t);
    const uchebnyj = (y === 'el' || y === 'en') && v.t.length <= 300;
    return el('div', { class: 'knopki' }, raskr && el('button', { class: 'ikonka raskr', 'aria-label': 'Ещё', 'aria-expanded': String(otkryto.has(v.t)), onclick: () => raskryt(h, v.t) }, znak('vniz')),
      el('button', { class: 'ikonka', 'aria-label': 'Слушать', onclick: e => slushat(v.t, y, e.currentTarget) }, znak('zvuk')),
      el('button', { class: 'ikonka', 'aria-label': 'Копировать', onclick: () => navigator.clipboard.writeText(v.t).then(() => skazat('Скопировано'), () => skazat('Не скопировалось')) }, znak('kopiya')),
      el('button', { class: 'ikonka', 'aria-label': 'Избранное', 'aria-pressed': String(!!zv), onclick: async () => {
        const ok = await izbr(h, zv ? h.izbr.filter(x => x.t !== v.t) : [...h.izbr, { t: v.t, metka: v.metka, yazyk: y }]);
        if (ok) pererisovat();
      } }, znak('zvezda')),
      uchebnyj && ya.uchit && el('button', { class: 'ikonka', 'aria-label': 'Учить', onclick: async e => {
        const b = e.currentTarget; b.disabled = true;
        const { error } = await sb.rpc('perevod_uchit', { p_lang: y, p_f: v.t, p_ru: poRusski(h, v) });
        b.disabled = false; skazat(error ? 'Не добавилось. Проверьте связь.' : 'Добавлено в «Проверку» Экмафиси');
      } }, znak('uchit')));
  }

  function risRaskrytie(h, t, y) {
    const s = otkryto.get(t), r = h.raskr[t] || s.kusok;
    const k = el('div', { class: 'raskrytie' });
    if (s.oshibka) { k.append(el('p', { class: 'oshibka' }, s.oshibka)); return k; }
    if (!r) { k.append(el('p', { class: 'zhdu' }, 'Разбираю')); return k; }
    if (r.smysl) k.append(el('p', {}, r.smysl));
    if (r.eshche?.length) k.append(el('section', {}, el('h2', {}, 'Ещё в этом смысле'), el('ul', {}, r.eshche.filter(x => x.t).map(x => el('li', {},
      el('p', { class: 'metka' }, x.metka), el('p', { class: 'fraza malaya', lang: y }, x.t), x.obyasnenie && el('p', { class: 'myagko' }, x.obyasnenie), h.raskr[t] && knopki(h, x, y))))));
    if (r.slova?.length) k.append(el('section', { class: 'slova' }, el('h2', {}, 'Слова'), el('ul', {}, r.slova.filter(x => x.slovo).map(x => {
      const url = C.slovar[y] && x.nachalnaya && !/\s/.test(x.nachalnaya) ? C.slovar[y] + encodeURIComponent(x.nachalnaya) : null;
      return el('li', {}, el(url ? 'a' : 'b', { lang: y, href: url, target: url && '_blank', rel: url && 'noopener' }, x.slovo + (x.nachalnaya && x.nachalnaya !== x.slovo ? ` (${x.nachalnaya})` : '')), el('span', { class: 'myagko' }, x.znachenie));
    }))));
    if (r.pravilo) k.append(el('section', {}, el('h2', {}, 'Правило'), el('p', {}, r.pravilo)));
    if (s.zhdu) k.append(el('p', { class: 'zhdu' }, 'Дописываю'));
    return k;
  }

  /* «Ру → Эл» над ответом: язык распознан не тот — нажать и выбрать верный */
  function napravlenie(iz, v) {
    const s = el('select', { 'aria-label': 'Исходный язык', disabled: !tek, onchange: e => perevesti(e.target.value) },
      Object.entries(YAZYKI).map(([y, t]) => el('option', { value: y, selected: y === iz }, t)));
    return el('div', { class: 'naprav' }, el('span', { 'aria-hidden': 'true' }, kratko(iz) + ' → ' + kratko(v)), s);
  }

  function risOtvet() {
    const m = $('otvet'); if (!m) return;
    const o = tek ? tek.otvet : kusok, deti = [];
    if (oshibka) deti.push(el('p', { class: 'oshibka', role: 'alert' }, oshibka));
    if (zanyat && !o?.glavnoe && !o?.varianty?.length) deti.push(el('p', { class: 'zhdu' }, 'Подбираю перевод'));
    if (o) {
      const y = YAZYKI[o.yazyk] ? o.yazyk : na;
      if (YAZYKI[o.iz] && YAZYKI[o.yazyk]) deti.push(napravlenie(o.iz, y));
      if (o.glavnoe) deti.push(el('p', { class: 'glavnoe' }, o.glavnoe));
      const karta = el('div', { class: 'karta' });
      for (const v of o.varianty || []) if (v.t) karta.append(el('article', { class: 'variant' + (v.t.length > 140 ? ' dlinnyj' : '') },
        v.metka && el('p', { class: 'metka' }, v.metka),
        el('p', { class: 'fraza', lang: y, onclick: () => tek && !getSelection().toString() && raskryt(tek, v.t) }, v.t),
        v.obyasnenie && el('p', {}, v.obyasnenie),
        v.doslovno && el('p', { class: 'myagko' }, 'Дословно: ' + v.doslovno),
        tek && knopki(tek, v, y, true),
        tek && otkryto.has(v.t) && risRaskrytie(tek, v.t, y)));
      if (karta.childNodes.length) deti.push(karta);
      if (tek && o.utochneniya?.length) deti.push(el('section', { class: 'utoch', 'aria-label': 'Уточнить' },
        el('div', {}, o.utochneniya.map(u => el('button', { onclick: () => {
          vvod.kontekst = [vvod.kontekst.trim(), u].filter(Boolean).join(', '); $('kontekst').value = vvod.kontekst; rost($('kontekst'));
          scrollTo({ top: 0, behavior: 'smooth' }); perevesti();
        } }, '+ ' + u)))));
    }
    m.replaceChildren(...deti); m.setAttribute('aria-busy', String(zanyat));
  }
  const risKnopku = () => { const b = $('perevesti'); if (b) { b.disabled = zanyat || !vvod.tekst.trim(); b.textContent = zanyat ? 'Перевожу' : 'Перевести'; } if ($('ochistit')) $('ochistit').hidden = !(vvod.tekst || vvod.kontekst); };
  const rost = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };

  /* Флажок — язык, на который переводим; исходный распознаёт сервер. Нажатие: два языка из настроек, по умолчанию греческий ⇄ английский
     (с третьего языка — на первый из них),
     долгое нажатие или правая кнопка — список. Выбранный язык остаётся флажком. */
  function flag() {
    const img = el('img', { alt: '', width: 33, height: 22 }), k = el('button', { class: 'flag', 'aria-haspopup': 'listbox' }), m = el('div', { class: 'flagi' }, k);
    const ris = () => { img.src = `flagi/${na}.svg`; k.setAttribute('aria-label', `Перевод на ${YAZYKI[na].toLowerCase()}. Долгое нажатие — другой язык`); };
    const vybrat = y => { na = y; pisat('na', y); ris(); };
    let t = 0, dolgo = false, spis = null;
    const zakryt = () => { if (!spis) return; spis.remove(); spis = null; removeEventListener('pointerdown', mimo, true); removeEventListener('keydown', esc); };
    const mimo = e => { if (!m.contains(e.target)) zakryt(); }, esc = e => { if (e.key === 'Escape') { zakryt(); k.focus(); } };
    const otkryt = () => {
      if (spis) return;
      const pervye = [...new Set([...para(), 'ru'])], vse = [...pervye, ...Object.keys(YAZYKI).filter(y => !pervye.includes(y)).sort((a, b) => YAZYKI[a].localeCompare(YAZYKI[b], 'ru'))];
      spis = el('div', { class: 'karta spisYaz', role: 'listbox', 'aria-label': 'Перевести на' }, vse.map(y => el('button', { role: 'option', 'aria-selected': String(y === na), onclick: () => { vybrat(y); zakryt(); } }, YAZYKI[y])));
      m.append(spis); spis.querySelector('[aria-selected=true]').scrollIntoView({ block: 'nearest' });
      addEventListener('pointerdown', mimo, true); addEventListener('keydown', esc);
    };
    const otmena = () => clearTimeout(t);
    k.addEventListener('pointerdown', e => { dolgo = false; if (e.button) return; t = setTimeout(() => { dolgo = true; navigator.vibrate?.(15); otkryt(); }, 450); });
    for (const x of ['pointerup', 'pointerleave', 'pointercancel']) k.addEventListener(x, otmena);
    k.addEventListener('contextmenu', e => { e.preventDefault(); otmena(); dolgo = true; otkryt(); });
    k.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); otkryt(); spis.querySelector('button').focus(); } });
    k.addEventListener('click', e => { if (dolgo && e.detail) { dolgo = false; return; } if (spis) { zakryt(); return; } const [a, b] = para(); vybrat(na === a ? b : a); });
    k.append(img); ris(); return m;
  }

  /* «Перевод по Enter» (галочка в настройках). Ловим сам перенос строки, а не клавишу: Enter, которым принимают подсказку клавиатуры,
     переноса не даёт, а перенос без клавиши — это диктовка. Та же фраза второй раз не переводится: запрос платный. */
  let klavisha = null;
  const poEnter = () => { if (tek && tek.tekst === vvod.tekst.trim() && tek.kontekst === vvod.kontekst.trim() && tek.na === na) return; perevesti(); };
  function ekranPerevod() {
    const pole = (id, k, svojstva) => el('textarea', { id, rows: 1, maxlength: k === 'tekst' ? 3000 : 500, ...svojstva,
      oninput: e => { vvod[k] = e.target.value; rost(e.target); risKnopku(); },
      onkeydown: e => { klavisha = e; if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.isComposing) { e.preventDefault(); if (!e.repeat) poEnter(); } },
      onkeyup: () => { klavisha = null; },
      onbeforeinput: e => { if (e.inputType !== 'insertLineBreak' || !klavisha || klavisha.shiftKey || !chitat('enter', true)) return; e.preventDefault(); if (!klavisha.repeat) poEnter(); } });
    $('mesto').replaceChildren(flag());
    $('ekran').replaceChildren(
      el('div', { class: 'vvod' }, pole('tekst', 'tekst', { 'aria-label': 'Фраза или вопрос', placeholder: 'фраза', enterkeyhint: chitat('enter', true) ? 'go' : 'enter' }),
        el('div', { class: 'kont' }, pole('kontekst', 'kontekst', { 'aria-label': 'Контекст', placeholder: 'контекст', enterkeyhint: chitat('enter', true) ? 'go' : 'enter' }))),
      el('div', { class: 'delo' }, el('button', { class: 'btn glavnaya', id: 'perevesti', onclick: () => perevesti() }, 'Перевести'),
        el('button', { class: 'btn kvadrat', id: 'ochistit', 'aria-label': 'Новая фраза', onclick: () => { nomer++; zanyat = false; vvod = { tekst: '', kontekst: '' }; tek = kusok = null; oshibka = ''; otkryto.clear(); ekranPerevod(); $('tekst').focus(); } }, znak('novaya'))),
      el('section', { id: 'otvet', 'aria-live': 'polite' }));
    for (const k of ['tekst', 'kontekst']) { $(k).value = vvod[k]; rost($(k)); }
    risKnopku(); risOtvet();
  }
  function otkrytZapis(h) {
    nomer++; zanyat = false; oshibka = ''; tek = h; kusok = null; otkryto.clear(); vvod = { tekst: h.tekst, kontekst: h.kontekst }; na = h.na; history.back();
  }

  /* --- списки --- */
  let iskat = '';
  const prosto = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ς/g, 'σ');
  function spisok() {
    const m = $('spisok'); if (!m) return;
    const q = prosto(iskat.trim()), izb = vkladka === 'izbrannoe', stroki = [];
    for (const h of istoriya) {
      const frazy = izb ? h.izbr : h.otvet.varianty.slice(0, 1);
      for (const v of frazy) {
        if (q && !prosto([h.tekst, h.kontekst, v.t, ...(izb ? [] : h.otvet.varianty.map(x => x.t))].join(' ')).includes(q)) continue;
        stroki.push(el('li', { class: 'zapis' },
          el('button', { onclick: () => otkrytZapis(h) }, el('span', {}, h.tekst.slice(0, 160)), h.kontekst && el('span', { class: 'myagko' }, h.kontekst), el('span', { class: 'fraza', lang: h.otvet.yazyk }, v.t.slice(0, 200))),
          el('button', { class: izb ? 'ikonka ubrat polnaya' : 'ikonka ubrat', 'aria-label': izb ? 'Убрать из избранного' : 'Удалить из истории', onclick: async () => {
            if (izb) { if (await izbr(h, h.izbr.filter(x => x.t !== v.t))) spisok(); return; }
            if (h.izbr.length && !confirm('Запись есть в избранном. Удалить и оттуда?')) return;
            const { error } = await sb.from('perevod_istoriya').delete().eq('id', h.id);
            if (error) { skazat('Не удалилось. Проверьте связь.'); return; }
            istoriya = istoriya.filter(x => x !== h); pisat('istoriya', istoriya); if (tek === h) tek = null; spisok();
          } }, znak(izb ? 'zvezda' : 'ubrat'))));
      }
    }
    m.replaceChildren(...stroki.length ? stroki : [el('li', { class: 'myagko' }, q ? 'Ничего не нашлось' : izb ? 'Пока пусто' : 'Пока пусто')]);
  }
  function ekranSpisok() {
    iskat = '';
    $('mesto').replaceChildren(el('h1', {}, vkladka === 'izbrannoe' ? 'Избранное' : 'История'));
    $('ekran').replaceChildren(
      el('input', { class: 'poisk', type: 'search', placeholder: 'найти', 'aria-label': 'Найти', oninput: e => { iskat = e.target.value; spisok(); } }), el('ul', { id: 'spisok', class: 'karta' }));
    spisok(); podtyanut();
  }

  /* --- настройки --- */
  const dollar = x => '$' + Number(x).toFixed(2);
  function spravka() {
    const p = (...t) => el('p', {}, ...t), b = t => el('strong', {}, t), rodnoj = YAZYKI[MOY].toLowerCase();
    const knopka = (z, t) => el('p', { class: 'spravkaZnak' }, znak(z), el('span', {}, t));
    return el('details', { class: 'blok spravka' }, el('summary', {}, 'О программе'),
      p('Google Translate удобен, когда нужно быстро понять текст. Здесь задача другая: сказать так, как сказал бы носитель языка, и понять, почему именно так.'),
      el('h2', {}, 'Чем отличается'),
      p(b('Контекст. '), 'Напишите, кому и в какой ситуации Вы это говорите. От этого зависит перевод.'),
      p(b('Варианты. '), 'Их до четырёх, если между ними есть разница: обычный, с упрёком, на «Вы».'),
      p(b('Объяснения. '), 'Коротко о том, когда так говорят и что услышит собеседник. Язык запоминается по ходу дела.'),
      p(b('Прямота. '), 'Если такой оттенок в языке не передают, программа об этом скажет. Она может и ошибиться: важное перепроверяйте.'),
      el('h2', {}, 'Как пользоваться'),
      p(b('Флажок'), ' показывает, на какой язык переводим. Нажатие меняет два Ваших языка, долгое нажатие открывает все. Свои два выберите в настройках.'),
      p(b('Язык фразы'), ` определяется сам. Фраза на языке флажка переводится на ${rodnoj}. Если язык определён неверно, нажмите на направление над ответом, например «Ру → Эл».`),
      p(b('Вопросы'), ' тоже можно писать: «как поздравить с именинами?»'),
      p(b('Подсказки с плюсом'), ' под ответом уточняют контекст одним нажатием.'),
      knopka('vniz', 'похожие фразы, разбор слов и правило'), knopka('zvuk', 'послушать'), knopka('kopiya', 'скопировать'), knopka('zvezda', 'в избранное'),
      ya.uchit && knopka('uchit', 'учить в Экмафиси'), knopka('istoriya', 'прошлые переводы, открываются и без связи'),
      p('Обновляется программа сама.'),
      el('h2', {}, 'Установка на iPhone'),
      el('ol', {}, el('li', {}, 'Откройте эту страницу в Safari и нажмите «Поделиться» (если кнопки не видно, сначала «···» рядом с адресом).'),
        el('li', {}, 'Прокрутите список вниз до «На экран „Домой“», включите «Открыть как веб-приложение» и нажмите «Добавить».')));
  }

  const podskazka = () => { const da = $('enter').checked, mysh = matchMedia('(pointer: fine)').matches, mak = /Mac/.test(navigator.platform);
    $('enterPodskazka').textContent = da ? (mysh ? 'Новая строка: Shift+Enter.' : 'Enter переводит, а не начинает новую строку.') : (mysh ? `Enter начинает новую строку. Перевод: ${mak ? '⌘' : 'Ctrl'}+Enter.` : 'Enter начинает новую строку.'); };
  function vyborPary() {
    const vse = Object.keys(YAZYKI).sort((a, b) => YAZYKI[a].localeCompare(YAZYKI[b], 'ru'));
    const s = [0, 1].map(i => el('select', { class: 'pole', 'aria-label': i ? 'Второй язык' : 'Первый язык', onchange: e => { const p = smenitParu(i, e.target.value); s.forEach((x, k) => { x.value = p[k]; }); } },
      vse.map(y => el('option', { value: y, selected: y === para()[i] }, YAZYKI[y]))));
    return el('div', { class: 'blok' }, el('h2', {}, 'Мои языки'), el('div', { class: 'para' }, s), el('p', { class: 'myagko' }, 'Между ними переключает флажок.'));
  }
  function ekranNastrojki() {
    const lyudi = el('div', { class: 'blok' }, el('p', { class: 'zhdu' }, 'Загружаю'));
    $('mesto').replaceChildren(el('h1', {}, 'Настройки'));
    $('ekran').replaceChildren(...[
      spravka(),
      el('div', { class: 'blok' }, el('label', { class: 'galochka' }, el('input', { type: 'checkbox', id: 'enter', checked: chitat('enter', true), onchange: e => { pisat('enter', e.target.checked); podskazka(); } }), 'Перевод по Enter'),
        el('p', { class: 'myagko', id: 'enterPodskazka' })),
      vyborPary(),
      ya.admin && lyudi,
      el('div', { class: 'blok' }, el('p', { class: 'myagko' }, 'Фразы и контекст обрабатывает Claude (Anthropic). Историю видите только Вы.'),
        el('div', { class: 'ryad' }, el('span', {}, email), el('button', { class: 'ssylka', onclick: vyjti }, 'Выйти')))].filter(Boolean));
    podskazka();
    if (!ya.admin) return;
    const obnovit = async p => {
      const { data, error } = await sb.rpc('perevod_admin', { p: p || {} });
      if (error) { lyudi.replaceChildren(el('p', { class: 'oshibka' }, 'Не загрузилось. Проверьте связь.'), el('button', { class: 'ssylka', onclick: () => obnovit() }, 'Ещё раз')); return; }
      await uznat();
      const pot = el('input', { class: 'pole', type: 'number', min: 0, max: 100, step: 1, value: ya.potolok, onchange: e => { if (e.target.value !== '' && e.target.checkValidity()) obnovit({ potolok: e.target.value }); else skazat('От 0 до 100 долларов'); } });
      lyudi.replaceChildren(el('h2', {}, `Расход за месяц: ${dollar(ya.mesyac)}`),
        el('label', {}, 'Потолок, $', pot),
        el('p', { class: 'myagko' }, 'Людей добавляйте в Экмафиси: Настройки, «Пользователи».'));
    };
    obnovit();
  }

  /* «Назад» телефона из истории, избранного и настроек ведёт к переводу, а не из приложения */
  function idti(v) {
    if (v !== 'perevod' && !history.state?.razdel) history.pushState({ razdel: true }, '');
    vkladka = v; $('nazad').hidden = v === 'perevod';
    document.querySelectorAll('#vkladki button').forEach(b => b.dataset.v === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    ({ perevod: ekranPerevod, istoriya: ekranSpisok, izbrannoe: ekranSpisok, nastrojki: ekranNastrojki })[v]();
    scrollTo(0, 0);
  }
  const pererisovat = () => vkladka === 'perevod' ? risOtvet() : spisok();
  $('nazad').append(znak('nazad')); $('nazad').onclick = () => history.back();
  for (const b of document.querySelectorAll('#vkladki button')) { b.append(znak(b.dataset.v === 'izbrannoe' ? 'zvezda' : b.dataset.v)); b.onclick = () => b.dataset.v === vkladka ? history.back() : idti(b.dataset.v); }
  addEventListener('popstate', () => { if (uid && vkladka !== 'perevod') idti('perevod'); });

  /* --- вход --- */
  $('vojti').onclick = async () => {
    $('vojti').disabled = true; $('vhodOshibka').textContent = '';
    const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } });
    if (error) { $('vojti').disabled = false; $('vhodOshibka').textContent = 'Не получилось открыть вход. Проверьте связь.'; }
  };
  /* Айфон: у каждого значка хранилище своё, вход Экмафиси здесь не виден. Одноразовый ключ (функция vhod) приходит двумя путями:
     скопирован в Экмафиси («Настройки») или приехал в cookie из браузера при «На экран „Домой“» (iOS с 17.2). Подробно — docs/vhod-ajfon.md в Экмафиси */
  const ZNACHOK = navigator.standalone === true, IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const kuka = (v, t) => { document.cookie = `ekmafisi_vhod=${v}; path=/; max-age=${t}; secure; samesite=strict`; };
  const poKlyuchu = k => sb.auth.verifyOtp({ token_hash: k, type: 'email' });
  async function kukaVzyat() {
    const m = ZNACHOK && navigator.onLine && document.cookie.match(/(?:^|; )ekmafisi_vhod=([\w-]{20,200})/);
    if (!m) return null;
    kuka('', 0);
    const { data } = await poKlyuchu(m[1]).catch(() => ({}));
    return data?.session || null;
  }
  let kukaT = 0;
  function kukaPolozhit() {  /* вошёл в браузере айфона — держать свежий ключ для будущего значка */
    if (!IOS || ZNACHOK || !uid || document.visibilityState !== 'visible' || !navigator.onLine || Date.now() - kukaT < 50 * 60e3) return;
    kukaT = Date.now(); sb.functions.invoke('vhod', { body: {} }).then(({ data }) => { if (data?.klyuch) kuka(data.klyuch, 3600); }).catch(() => {});
  }
  document.addEventListener('visibilitychange', kukaPolozhit);
  async function vstavit(t) {
    const m = String(t || '').trim().match(/^ekmafisi-vhod:([\w-]{20,200})$/);
    $('vhodOshibka').textContent = '';
    if (!m) { $('vhodPole').hidden = false; $('vhodOshibka').textContent = 'Вход не скопирован. Откройте Экмафиси, «Настройки», «Скопировать вход для других приложений» и вернитесь сюда.'; return; }
    $('vhodIn').disabled = true;
    const { error } = await poKlyuchu(m[1]);
    if (!error) { location.reload(); return; }
    $('vhodIn').disabled = false; $('vhodOshibka').textContent = /expired|invalid/i.test(error.message) ? 'Этот вход уже использован или устарел. Скопируйте его в Экмафиси ещё раз.' : 'Не получилось войти. Проверьте связь.';
  }
  $('vhodIn').onclick = async () => {
    let t; try { t = await navigator.clipboard.readText(); } catch (e) { $('vhodPole').hidden = false; $('vhodPole').focus(); return; }
    vstavit(t);
  };
  $('vhodPole').oninput = () => { if (/^\s*ekmafisi-vhod:[\w-]{20,}\s*$/.test($('vhodPole').value)) vstavit($('vhodPole').value); };
  async function vyjti() {
    if (!confirm('Выйти? На этом устройстве закроется и вход в Экмафиси.')) return;
    await sb.auth.signOut({ scope: 'local' });
    localStorage.removeItem(klyuch('istoriya')); localStorage.removeItem(klyuch('ya'));
    location.replace(location.pathname);
  }
  $('vyjtiVhod').onclick = vyjti;
  async function uznat() {
    const { data, error } = await sb.rpc('perevod_ya');
    if (!error) { ya = { ...data, uchit: true }; pisat('ya', ya); }
    return !error;
  }
  const vhodEkran = (tekst, chuzhoj) => { $('prilozhenie').hidden = true; $('vhod').hidden = false; if (tekst) $('vhodTekst').textContent = tekst; $('vojti').hidden = !!chuzhoj; $('vyjtiVhod').hidden = !chuzhoj; };

  (async () => {
    /* «Поделиться → Переводчик»: текст приходит в адресе; до входа он ждёт в хранилище вкладки */
    const p = new URLSearchParams(location.search), podelilis = [p.get('title'), p.get('text')].filter(Boolean).pop();
    if (podelilis) { sessionStorage.setItem('perevod.podelilis', podelilis); }
    history.replaceState(null, '', podelilis ? location.pathname : location.href);
    const session = (await sb.auth.getSession()).data.session || await kukaVzyat();
    if (!session) {
      vhodEkran(ZNACHOK ? 'Уже вошли в Экмафиси? Там нажмите «Настройки», «Скопировать вход для других приложений» и вернитесь сюда. Пароль не понадобится.' : '');
      $('vhodIn').hidden = !ZNACHOK; return;
    }
    uid = session.user.id; email = session.user.email; kukaPolozhit();
    ya = chitat('ya', {});
    if (!ya.dopusk) {
      const ok = await uznat();
      if (!ya.dopusk) { vhodEkran(ok ? `Адреса ${email} нет в списке. Попросите Антона добавить его.` : 'Не удалось проверить доступ. Проверьте связь и откройте снова.', ok); if (!ok) $('vojti').hidden = true; return; }
    } else uznat().then(ok => { if (ok && !ya.dopusk) location.reload(); });
    istoriya = chitat('istoriya', []); na = chitat('na', 'el');
    const prinyato = sessionStorage.getItem('perevod.podelilis');
    if (prinyato) { vvod.tekst = prinyato.slice(0, 3000); sessionStorage.removeItem('perevod.podelilis'); }
    /* после обновления — на том же месте: введённое, ответ и раздел */
    const mesto = chitat('mesto', null); pisat('mesto', null);
    if (mesto && !prinyato) { vvod = mesto.vvod; tek = istoriya.find(h => h.id === mesto.tek) || null; }
    $('prilozhenie').hidden = false; idti(mesto && !prinyato ? mesto.vkladka : 'perevod'); podtyanut();
  })();

  /* Обновление по воздуху, как у «Словаря»: новая версия скачивается сама (при открытии, уходя, возвращаясь и раз в полчаса)
     и включается, когда приложение свернули или вернулись в него. Во время перевода и озвучки не включается. */
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(reg => {
      const upd = () => reg.update().catch(() => {});
      document.addEventListener('visibilitychange', upd); setInterval(upd, 30 * 60e3);
    }).catch(() => {});
    let bylo = !!navigator.serviceWorker.controller, nova = false;
    const vklyuchit = () => {
      if (!nova || zanyat || (zvuk && !zvuk.paused) || [...otkryto.values()].some(s => s.zhdu)) return;
      nova = false; if (uid && !$('prilozhenie').hidden) pisat('mesto', { vvod, tek: tek && tek.id, vkladka });
      location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!bylo) { bylo = true; return; }  /* первая установка — не обновление */
      nova = true; if (document.hidden) vklyuchit();
    });
    document.addEventListener('visibilitychange', vklyuchit);
  }
})();
