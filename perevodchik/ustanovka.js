/* Установка на телефон: полоса «Установить» вверху приложения и отдельная страница ustanovka/ для пересылки.
   Android: браузер сам отдаёт событие установки, нажатие показывает его окно. События нет (мессенджер, Firefox, часть Samsung) — открываем страницу в Chrome;
   нет и там — показываем шаги руками: приложение уже стоит либо браузер не предлагает. iPhone: установить из страницы нельзя, показываем три шага. */
(() => {
  const ua = navigator.userAgent, STR = document.documentElement.dataset.stranica === 'ustanovka';
  const iphone = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  const vnutri = /; wv\)|FBAN|FBAV|Instagram|Telegram|Viber|WhatsApp|\bLine\//.test(ua) || (iphone && !/Safari\//.test(ua));  /* страница открыта внутри другого приложения */
  const stoit = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const koren = new URL(STR ? '../' : './', location.href), ssylka = new URL('ustanovka/', koren).href, izChrome = new URLSearchParams(location.search).has('chrome');
  const $ = id => document.getElementById(id), knopka = $('ustanovit');
  const hran = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) { return null; } };
  let sobytie = null, zhdut = null;

  const uzel = (tag, svoj, ...deti) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(svoj)) k === 'onclick' ? e.addEventListener('click', v) : e.setAttribute(k, v); e.append(...deti); return e; };
  function podelitsya() {
    const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'znak'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', 'M12 15V3M8 7l4-4 4 4M8 10H5v11h14V10h-3'); s.append(p); return s;
  }
  const spisok = (...li) => uzel('ol', { class: 'shagi' }, ...li.map(x => uzel('li', {}, ...[].concat(x))));
  function shagi() {
    if (iphone && vnutri) {
      const k = uzel('button', { class: 'btn', onclick: () => navigator.clipboard.writeText(ssylka).then(() => { k.textContent = 'Скопировано'; }, () => { k.textContent = ssylka; }) }, 'Скопировать ссылку');
      return [uzel('p', {}, 'Страница открыта внутри другого приложения. Откройте её в Safari: скопируйте ссылку и вставьте в адресную строку.'), k];
    }
    if (iphone) return [spisok(['Нажмите «Поделиться» ', podelitsya(), '. Если кнопки не видно, сначала «···» рядом с адресом.'], 'Прокрутите список вниз и выберите «На экран „Домой“».', 'Включите «Открыть как веб-приложение» и нажмите «Добавить».')];
    if (android) return [uzel('p', {}, 'Возможно, Переводчик уже установлен: поищите его значок на телефоне. Если значка нет:'),
      spisok('Нажмите «⋮» вверху справа.', 'Выберите «Добавить на главный экран» или «Установить приложение».', 'Нажмите «Установить».')];
    return [uzel('p', {}, 'Откройте эту ссылку на телефоне: '), uzel('p', { class: 'adres' }, ssylka)];
  }
  function pokazatShagi() {
    if (STR) { $('shagi').replaceChildren(...shagi()); knopka.hidden = true; return; }
    const d = uzel('dialog', { class: 'okno', 'aria-label': 'Как установить' }, uzel('h2', {}, 'Как установить'), ...shagi(), uzel('button', { class: 'btn glavnaya', onclick: () => d.close() }, 'Понятно'));
    d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.addEventListener('close', () => d.remove());
    document.body.append(d); d.showModal();
  }
  function vChrome() {
    const u = new URL(ssylka); u.searchParams.set('chrome', '1');
    location.href = `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(u.href)};end`;
  }
  async function ustanovit() {
    if (!sobytie && android && !vnutri) {  /* событие приходит через секунду-две после открытия, когда встал service worker */
      const t = knopka.textContent; knopka.disabled = true; knopka.textContent = 'Секунду…';
      await new Promise(r => { zhdut = r; setTimeout(r, 3000); }); knopka.disabled = false; knopka.textContent = t;
    }
    if (sobytie) { const s = sobytie; sobytie = null; try { await s.prompt(); } catch (e) {} return; }
    if (android && !izChrome) { vChrome(); return; }
    pokazatShagi();
  }

  function ris() {
    if (STR) return;
    $('ustanovka').hidden = stoit || !!hran('perevod.bezUstanovki') || !(sobytie || ((iphone || android) && !hran('perevod.postavleno')));
  }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); sobytie = e; hran('perevod.postavleno', ''); zhdut?.(); ris(); });  /* предлагают — значит, не стоит */
  addEventListener('appinstalled', () => {
    sobytie = null; hran('perevod.postavleno', '1'); ris();
    if (STR) { knopka.hidden = true; $('shagi').replaceChildren(uzel('p', {}, 'Готово. Значок Переводчика появится на телефоне, открывайте его оттуда.')); }
  });
  knopka.onclick = ustanovit;
  if (STR) {
    if (stoit) { location.replace(koren); return; }
    navigator.serviceWorker?.register(new URL('sw.js', koren).href).catch(() => {});
    if (iphone) pokazatShagi();
  } else { $('bezUstanovki').onclick = () => { hran('perevod.bezUstanovki', '1'); ris(); }; ris(); }
})();
