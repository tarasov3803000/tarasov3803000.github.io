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
  const para = y => { const m = chitat('moy', 'ru'); return kratko(m) + '–' + kratko(y); };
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
  let zvuk = null;
  function golosTelefona(t, y) {
    if (!window.speechSynthesis) { skazat('На этом устройстве нет озвучки.'); return; }
    const u = new SpeechSynthesisUtterance(t); u.lang = y; u.rate = .9;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  async function slushat(t, y, knopka) {
    if (zvuk) { zvuk.pause(); zvuk = null; }
    if ((y !== 'el' && y !== 'en') || t.length > 300 || !navigator.onLine) { golosTelefona(t, y); return; }
    knopka.disabled = true;
    try {
      const { data, error } = await sb.functions.invoke('golos', { body: { text: t, lang: y } });
      if (error || !data.url) throw error;
      zvuk = new Audio(data.url); await zvuk.play();
    } catch (e) { golosTelefona(t, y); } finally { knopka.disabled = false; }
  }

  /* --- перевод --- */
  let vkladka = 'perevod', na = 'el', tek = null, kusok = null, zanyat = false, oshibka = '', nomer = 0;
  let vvod = { tekst: '', kontekst: '' };
  const otkryto = new Map();  /* вариант → { zhdu, kusok, oshibka } — раскрытые в текущем ответе */
  const nedavnie = () => chitat('yazyki', ['el', 'en']);
  function vybratYazyk(y) {
    na = y; pisat('na', y);
    const n = nedavnie(); if (!n.includes(y)) pisat('yazyki', ['el', 'en', y, ...n.filter(x => x !== 'el' && x !== 'en')].slice(0, 5));
  }

  async function perevesti() {
    const tekst = vvod.tekst.trim();
    if (!tekst || zanyat) return;
    const n = ++nomer;
    zanyat = true; oshibka = ''; tek = null; kusok = null; otkryto.clear(); risOtvet(); risKnopku();
    $('tekst')?.blur(); $('kontekst')?.blur();
    try {
      const h = await zapros({ action: 'perevod', tekst, kontekst: vvod.kontekst.trim(), na, moy: chitat('moy', 'ru') },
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

  function risOtvet() {
    const m = $('otvet'); if (!m) return;
    const o = tek ? tek.otvet : kusok, deti = [];
    if (oshibka) deti.push(el('p', { class: 'oshibka', role: 'alert' }, oshibka));
    if (zanyat && !o?.glavnoe && !o?.varianty?.length) deti.push(el('p', { class: 'zhdu' }, 'Подбираю перевод'));
    if (o) {
      const y = YAZYKI[o.yazyk] ? o.yazyk : na;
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

  function ekranPerevod() {
    const pole = (id, k, svojstva) => el('textarea', { id, rows: 1, maxlength: k === 'tekst' ? 3000 : 500, ...svojstva,
      oninput: e => { vvod[k] = e.target.value; rost(e.target); risKnopku(); },
      onkeydown: e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey || (k === 'kontekst' && !e.shiftKey))) { e.preventDefault(); perevesti(); } } });
    const yaz = el('div', { class: 'yazyki', role: 'group', 'aria-label': 'Языки' });
    const risYaz = () => yaz.replaceChildren(...nedavnie().map(y => el('button', { 'aria-pressed': String(y === na), onclick: () => { vybratYazyk(y); risYaz(); } }, para(y))),
      el('select', { 'aria-label': 'Другой язык', onchange: e => { vybratYazyk(e.target.value); risYaz(); } },
        el('option', { value: '', selected: true, disabled: true }, '…'), Object.entries(YAZYKI).filter(([y]) => !nedavnie().includes(y)).map(([y, t]) => el('option', { value: y }, t))));
    risYaz();
    $('mesto').replaceChildren(yaz);
    $('ekran').replaceChildren(
      el('div', { class: 'vvod' }, pole('tekst', 'tekst', { 'aria-label': 'Фраза или вопрос', placeholder: 'фраза' }),
        el('div', { class: 'kont' }, pole('kontekst', 'kontekst', { 'aria-label': 'Контекст', placeholder: 'контекст', enterkeyhint: 'go' }))),
      el('div', { class: 'delo' }, el('button', { class: 'btn glavnaya', id: 'perevesti', onclick: perevesti }, 'Перевести'),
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
  function ekranNastrojki() {
    const lyudi = el('div', { class: 'blok' }, el('p', { class: 'zhdu' }, 'Загружаю'));
    $('mesto').replaceChildren(el('h1', {}, 'Настройки'));
    $('ekran').replaceChildren(...[
      el('div', { class: 'blok' }, el('label', {}, 'Мой язык',
        el('select', { class: 'pole', onchange: e => pisat('moy', e.target.value) }, Object.entries(YAZYKI).map(([y, t]) => el('option', { value: y, selected: y === chitat('moy', 'ru') }, t))))),
      ya.admin && lyudi,
      el('div', { class: 'blok' }, el('p', { class: 'myagko' }, 'Фразы и контекст обрабатывает Claude (Anthropic). Историю видите только Вы.'),
        el('div', { class: 'ryad' }, el('span', {}, email), el('button', { class: 'ssylka', onclick: vyjti }, 'Выйти')))].filter(Boolean));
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
    const { data: { session } } = await sb.auth.getSession();
    if (!session) { vhodEkran(); return; }
    uid = session.user.id; email = session.user.email;
    ya = chitat('ya', {});
    if (!ya.dopusk) {
      const ok = await uznat();
      if (!ya.dopusk) { vhodEkran(ok ? `Адреса ${email} нет в списке. Попросите Антона добавить его.` : 'Не удалось проверить доступ. Проверьте связь и откройте снова.', ok); if (!ok) $('vojti').hidden = true; return; }
    } else uznat().then(ok => { if (ok && !ya.dopusk) location.reload(); });
    istoriya = chitat('istoriya', []); na = chitat('na', 'el');
    const prinyato = sessionStorage.getItem('perevod.podelilis');
    if (prinyato) { vvod.tekst = prinyato.slice(0, 3000); sessionStorage.removeItem('perevod.podelilis'); }
    $('prilozhenie').hidden = false; idti('perevod'); podtyanut();
  })();

  /* новая версия ставится, пока приложение свёрнуто, чтобы не прервать работу */
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(reg => document.addEventListener('visibilitychange', () => reg.update().catch(() => {}))).catch(() => {});
    let bylo = !!navigator.serviceWorker.controller, nova = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (bylo) nova = true; bylo = true; });
    document.addEventListener('visibilitychange', () => { if (nova && document.hidden && !zanyat && !vvod.tekst) location.reload(); });
  }
})();
