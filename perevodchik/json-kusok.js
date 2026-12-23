/* Разбор недописанного JSON: ответ приходит кусками, и варианты показываются по мере появления.
   Оборванная строка отдаётся как есть, незаконченный ключ отбрасывается. */
window.jsonKusok = s => {
  let i = 0;
  const KONEC = Symbol('конец');
  const probel = () => { while (i < s.length && /\s/.test(s[i])) i++; };
  function stroka() {
    let r = ''; i++;
    while (i < s.length) {
      const c = s[i++];
      if (c === '"') return { r, cela: true };
      if (c !== '\\') { r += c; continue; }
      const e = s[i++];
      if (e === undefined) break;
      if (e === 'u') { const h = s.slice(i, i + 4); if (h.length < 4) break; r += String.fromCharCode(parseInt(h, 16)); i += 4; }
      else r += { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f' }[e] ?? e;
    }
    i = s.length;
    return { r, cela: false };
  }
  function znachenie() {
    probel();
    const c = s[i];
    if (c === undefined) return KONEC;
    if (c === '"') return stroka().r;
    if (c === '[') {
      const a = []; i++;
      for (;;) {
        probel();
        if (s[i] === undefined) return a;
        if (s[i] === ']') { i++; return a; }
        if (s[i] === ',') { i++; continue; }
        const v = znachenie(); if (v === KONEC) return a;
        a.push(v);
      }
    }
    if (c === '{') {
      const o = {}; i++;
      for (;;) {
        probel();
        if (s[i] === undefined) return o;
        if (s[i] === '}') { i++; return o; }
        if (s[i] === ',') { i++; continue; }
        const k = stroka(); if (!k.cela) return o;
        probel(); if (s[i] === undefined) return o;
        i++;  /* двоеточие */
        const v = znachenie(); if (v === KONEC) return o;
        o[k.r] = v;
      }
    }
    const m = s.slice(i).match(/^[^\s,\]}]+/); i += m[0].length;
    try { return JSON.parse(m[0]); } catch (e) { return KONEC; }
  }
  const v = znachenie();
  return v === KONEC ? null : v;
};
