/* Proyecto CAS · guía de estudio — motor de la app (datos reales viven cifrados en data.enc.json) */
(() => {
"use strict";
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const rowsHtml = (head, data) => `<thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${data.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
const cardsHtml = data => data.map(([t, d]) => `<div class="card"><h3>${t}</h3>${d}</div>`).join('');
const tagHtml = (txt, cls = '') => `<span class="tag ${cls}">${txt}</span>`;
const pbHtml = p => p == null ? '<small>sin %</small>' : `<div class="bar"><i style="width:${p}%"></i></div><small>${p}%</small>`;

function montarApp(DATA) {
  document.title = DATA.meta.titulo;

  /* ---------- navegación principal ---------- */
  $('#nav').innerHTML = DATA.tabs.map(([id, n]) => `<button role="tab" data-t="${id}">${n}</button>`).join('');
  function showTab(id) {
    DATA.tabs.forEach(([t]) => { const el = $('#' + t); if (el) el.hidden = t !== id; });
    $$('#nav button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === id));
    const f = $('.foot'); if (f) f.style.display = id === 'practicar' ? '' : 'none';
    scrollTo(0, 0);
  }
  $('#nav').onclick = e => e.target.dataset.t && showTab(e.target.dataset.t);

  /* ---------- resumen ---------- */
  const R = DATA.resumen;
  $('#top-title').textContent = DATA.meta.titulo;
  $('#top-sub').textContent = DATA.meta.subtitulo;
  $('#pitch').innerHTML = R.pitch;
  $('#kpis').innerHTML = R.kpis.map(([n, t]) => `<div class="card kpi"><b>${n}</b>${t}</div>`).join('');
  $('#ficha').innerHTML = rowsHtml(R.ficha.head, R.ficha.rows);
  $('#fechas-nota').textContent = R.fechasNota;
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  $('#fechas').innerHTML = rowsHtml([...R.fechas.head, 'Faltan'], R.fechas.rows.map(([f, h, e]) => {
    const [y, m, d] = f.split('-'); const n = Math.round((new Date(y, m - 1, d) - hoy) / 864e5);
    return [`<b>${d}/${m}</b>`, h, e, n < 0 ? tagHtml('fecha pasada') : tagHtml(n === 0 ? 'hoy' : n + ' días', n <= 7 ? 'bad' : n <= 14 ? 'warn' : 'ok')];
  }));
  $('#glos').innerHTML = rowsHtml(R.glosario.head, R.glosario.rows);

  /* ---------- problema ---------- */
  const P = DATA.problema;
  const drawAD = i => $('#ad').innerHTML = cardsHtml(P.ad.map(r => [`${r[0]} ${tagHtml(i == 1 ? 'antes' : 'después', i == 1 ? 'bad' : 'ok')}`, r[i]]));
  $('#seg').onclick = e => { if (!e.target.dataset.i) return; $$('#seg button').forEach(b => b.classList.toggle('on', b === e.target)); drawAD(+e.target.dataset.i); };
  drawAD(1);
  $('#ciclo-nota').textContent = P.cicloNota;
  $('#ciclo').innerHTML = P.ciclo.map(([t, d], i) => `<button class="step" aria-expanded="false"><span class="n">${i + 1}</span><span><b>${t}</b><span class="d">${d}</span></span></button>`).join('');
  $$('#ciclo .step').forEach(s => s.onclick = () => s.setAttribute('aria-expanded', s.classList.toggle('on')));
  $('#evidencia').innerHTML = P.evidencia.map(([n, t]) => `<div class="card kpi"><b>${n}</b>${t}</div>`).join('');

  /* ---------- proyecto ---------- */
  const Y = DATA.proyecto;
  $('#flow').innerHTML = Y.flow.map(([t, s], i) => `<button class="node" data-i="${i}"><b>${t}</b><br><small>${s}</small></button>`).join('');
  const drawF = i => { $$('#flow .node').forEach((n, j) => n.classList.toggle('on', i === j)); $('#flowd').textContent = Y.flow[i][2]; };
  $$('#flow .node').forEach(n => n.onclick = () => drawF(+n.dataset.i));
  drawF(0);
  $('#flow-nota').textContent = Y.flowNota;

  $('#utc-titulo').textContent = Y.utc.titulo;
  $('#utc-nota').textContent = Y.utc.nota;
  function drawU() {
    const h = +$('#hora').value, u = (h + 3) % 24, next = h + 3 >= 24;
    $('#utc').innerHTML = `Argentina: <b>día ${Y.utc.dia}, ${h}:00</b><br>Servidor (UTC): <b>día ${next ? Y.utc.dia + 1 : Y.utc.dia}, ${u}:00</b><br>${tagHtml(next ? 'Una acción que vence el ' + Y.utc.dia + ' ya figura vencida' : 'Mismo día: el error no se ve', next ? 'bad' : 'ok')}`;
  }
  $('#hora').oninput = drawU; drawU();

  $('#cnc-titulo').textContent = Y.cnc.titulo;
  $('#cnc-nota').textContent = Y.cnc.nota;
  function drawC(v) {
    $('#cncd').innerHTML = Y.cnc.montos.map((m, i) => `<div>Incidente A · costo ${i + 1}: ${v || i === 0 ? m : `<s class="mut">${m}</s> ${tagHtml('tomado como duplicado', 'bad')}`}</div>`).join('')
      + `<p>Total en el tablero: <b>${v ? '$750' : '$100'}</b></p>`;
  }
  $('#cnc').onclick = e => { if (!e.target.dataset.v) return; $$('#cnc button').forEach(b => b.classList.toggle('on', b === e.target)); drawC(+e.target.dataset.v); };
  drawC(0);

  $('#activos').innerHTML = rowsHtml(Y.activos.head, Y.activos.rows.map(([a, b, [txt, cls]]) => [a, b, tagHtml(txt, cls)]));
  $('#entreg-nota').innerHTML = Y.entregNota;
  $('#entreg').innerHTML = rowsHtml(Y.entreg.head, Y.entreg.rows.map(([n, e, f, av, nota]) => [n, e, f, pbHtml(av), nota]));
  $('#impacto').innerHTML = Y.impacto.map(([cls, t, d]) => `<div class="card">${tagHtml(cls === 'ok' ? 'Logrado' : 'Esperado', cls)}<h3>${t}</h3>${d}</div>`).join('');
  $('#extra').innerHTML = cardsHtml(Y.extra);
  $('#trasc').innerHTML = cardsHtml(Y.trasc);
  $('#proxima').innerHTML = `<b>Próxima etapa:</b> ${Y.proximaEtapa}`;
  $('#recom-nota').textContent = Y.recomendacionNota;
  $('#recomendacion').innerHTML = cardsHtml(Y.recomendacion);

  /* ---------- arranque (guía de primer día) ---------- */
  const A = DATA.arranque;
  $('#sub-nav').innerHTML = A.subnav.map(([id, n]) => `<button data-s="${id}">${n}</button>`).join('');
  function showSub(id) {
    A.subnav.forEach(([s]) => { const el = $('#a-' + s); if (el) el.hidden = s !== id; });
    $$('#sub-nav button').forEach(b => b.setAttribute('aria-selected', b.dataset.s === id));
  }
  $('#sub-nav').onclick = e => e.target.dataset.s && showSub(e.target.dataset.s);
  $('#a-intro').textContent = A.intro;
  $('#a-no-decir-cards').innerHTML = A.noDecir.map(([t, items]) => `<div class="card badnope"><h3>${t}</h3><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul></div>`).join('');
  $('#a-errores-table').innerHTML = rowsHtml(A.errores.head, A.errores.rows);
  $('#a-profesional-cards').innerHTML = cardsHtml(A.profesional);
  $('#a-no-se-intro').textContent = A.noSeIntro;
  $('#a-no-se-cards').innerHTML = A.noSe.map(([t, decir, noDecir]) => `<div class="card"><h3>${t}</h3>
    ${decir.map(d => `<div class="ej"><b>Decí:</b> "${d}"</div>`).join('')}
    ${noDecir.map(d => `<div class="ej"><b>No digas:</b> ${d}</div>`).join('')}</div>`).join('');
  $('#a-estudiar-cards').innerHTML = cardsHtml(A.estudiar);
  $('#a-pasoapaso-steps').innerHTML = A.pasoapaso.map(([t, ej], i) => `<div class="step"><span class="n">${i + 1}</span><div><b>${t}</b><div class="ej">${ej}</div></div></div>`).join('');
  $('#a-primerdia-cards').innerHTML = `
    <div class="card"><h3>Actitud humana</h3><ul>${A.primerdia.actitud.map(i => `<li>${i}</li>`).join('')}</ul></div>
    <div class="card"><h3>Tu valor profesional (actuario + dev + data)</h3><ul>${A.primerdia.valor.map(i => `<li>${i}</li>`).join('')}</ul></div>
    <div class="card"><h3>Para que la primera impresión sea perfecta</h3><ul>${A.primerdia.impresion.map(i => `<li>${i}</li>`).join('')}</ul></div>`;
  $('#a-footer').textContent = A.footerNota;
  showSub('no-decir');

  /* ---------- defensa ---------- */
  const D = DATA.defensa;
  $('#defensa-intro').textContent = D.intro;
  $('#duras').innerHTML = D.duras.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');
  $('#flojos-nota').textContent = D.flojosNota;
  $('#flojos').innerHTML = D.flojos.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');

  /* ---------- juego (practicar) ---------- */
  const UNITS = DATA.units;
  let store = { xp: 0, best: {} };
  try { store = Object.assign(store, JSON.parse(localStorage.getItem('cas-guia')) || {}); } catch (e) {}
  const save = () => { try { localStorage.setItem('cas-guia', JSON.stringify(store)); } catch (e) {} };
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
  let S = null;

  function home() {
    S = null; $('.foot')?.remove();
    const done = Object.keys(store.best).length;
    $('#game').innerHTML = `<div class="stats"><span>⚡ ${store.xp} XP</span><span>👑 ${done}/${UNITS.length} unidades</span></div>
    <div class="units">${UNITS.map(([t, d, q], i) => `<button class="unit" data-u="${i}"><h3>${i + 1}. ${t}</h3><small>${d} · ${q.length} preguntas</small><p>${store.best[i] != null ? `👑 Mejor precisión: ${store.best[i]}%` : 'Sin completar'}</p></button>`).join('')}
    <button class="unit" data-u="all"><h3>🔁 Repaso mezclado</h3><small>12 preguntas al azar de todas las unidades</small></button></div>
    <p class="mut">5 vidas por lección. Lo que errás vuelve al final.</p>`;
    $$('#game .unit').forEach(b => b.onclick = () => start(b.dataset.u));
  }
  function start(u) {
    const qs = u === 'all' ? mix(UNITS.flatMap(x => x[2])).slice(0, 12) : mix(UNITS[u][2]);
    S = { u, queue: [...qs], total: qs.length, ok: 0, tries: 0, lives: 5, combo: 0, xp: 0 };
    render();
  }
  function render() {
    if (!S.queue.length || S.lives <= 0) return end();
    const q = S.queue[0]; S.ans = null; S.checked = false;
    $('#game').innerHTML = `<div class="hud"><button class="x" aria-label="Salir">✕</button><div class="bar"><i style="width:${S.ok / S.total * 100}%"></i></div><b>❤️ ${S.lives}</b>${S.combo > 1 ? `<b>🔥 ${S.combo}</b>` : ''}</div>
    <small>${{ c: 'Elegí una opción', v: '¿Verdadero o falso?', m: 'Tocá un par: izquierda y derecha', o: 'Tocá en el orden correcto', n: 'Escribí el número' }[q.t]}</small><div class="q">${q.q}</div><div id="body"></div>`;
    $('#game .x').onclick = home;
    $('.foot')?.remove();
    document.body.insertAdjacentHTML('beforeend', `<div class="foot"><div class="wrap"><div id="fb"></div><button class="go" disabled>Comprobar</button></div></div>`);
    $('.go').onclick = () => S.checked ? (S.queue.length && render()) : check();
    const B = $('#body'), ready = x => $('.go').disabled = !x;

    if (q.t === 'c' || q.t === 'v') {
      const opts = q.t === 'v' ? [['Verdadero', q.a], ['Falso', !q.a]] : mix(q.o.map((t, i) => [t, i === 0]));
      B.innerHTML = opts.map(([t], i) => `<button class="opt">${i + 1}. ${t}</button>`).join('');
      [...B.children].forEach((b, i) => b.onclick = () => { if (S.checked) return;[...B.children].forEach(x => x.classList.remove('sel')); b.classList.add('sel'); S.ans = opts[i][1]; S.mark = () => [...B.children].forEach((x, j) => { if (opts[j][1]) x.classList.add('good'); else if (j === i) x.classList.add('wrong'); }); ready(true); });
    }
    if (q.t === 'n') {
      B.innerHTML = `<input class="num" inputmode="numeric" aria-label="Respuesta">`;
      const i = B.firstChild; i.oninput = () => { S.ans = Number(i.value.trim()) === q.a; ready(i.value.trim() !== ''); };
      S.mark = () => i.disabled = true; i.focus();
    }
    if (q.t === 'o') {
      const pool = mix(q.s); let pick = [];
      const draw = () => {
        B.innerHTML = `<div class="chips">${pick.map((s, i) => `<button class="opt sel" style="width:auto" data-r="${i}">${i + 1}. ${s}</button>`).join('')}</div>` + pool.filter(s => !pick.includes(s)).map(s => `<button class="opt" data-a="${pool.indexOf(s)}">${s}</button>`).join('');
        [...B.querySelectorAll('button')].forEach(b => b.onclick = () => { if (S.checked) return; b.dataset.a != null ? pick.push(pool[b.dataset.a]) : pick.splice(b.dataset.r, 1); S.ans = pick.join('|') === q.s.join('|'); ready(pick.length === q.s.length); draw(); });
      };
      S.mark = () => {}; draw();
    }
    if (q.t === 'm') {
      const L = mix(q.p.map((_, i) => i)), R2 = mix(L); let a = null, left = q.p.length, miss = false;
      B.innerHTML = `<div class="cols"><div>${L.map(i => `<button class="opt" data-l="${i}">${q.p[i][0]}</button>`).join('')}</div><div>${R2.map(i => `<button class="opt" data-r="${i}">${q.p[i][1]}</button>`).join('')}</div></div>`;
      B.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { if (b.classList.contains('done')) return; B.querySelectorAll('[data-l]').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); a = b; });
      B.querySelectorAll('[data-r]').forEach(b => b.onclick = () => {
        if (!a || b.classList.contains('done')) return;
        if (a.dataset.l === b.dataset.r) {[a, b].forEach(x => { x.classList.remove('sel'); x.classList.add('done', 'good'); }); a = null; if (!--left) { S.ans = !miss; check(); } }
        else { miss = true; b.classList.add('wrong'); setTimeout(() => b.classList.remove('wrong'), 500); }
      });
      S.mark = () => {};
    }
  }
  function check() {
    if (S.checked || S.ans === null) return;
    S.checked = true; S.tries++;
    const q = S.queue.shift(), good = S.ans === true;
    S.mark();
    if (good) { S.ok++; S.combo++; const g = 10 + (S.combo >= 3 ? 5 : 0); S.xp += g; store.xp += g; save(); }
    else { S.combo = 0; S.lives--; S.queue.push(q); }
    const sol = good ? '' : q.t === 'c' ? q.o[0] : q.t === 'v' ? (q.a ? 'Verdadero' : 'Falso') : q.t === 'n' ? q.a : q.t === 'o' ? q.s.join(' → ') : q.p.map(p => p.join(' = ')).join(' · ');
    $('.foot').classList.add(good ? 'good' : 'wrong');
    $('#fb').innerHTML = `<b>${good ? '✓ Correcto' : '✗ Incorrecto'}</b>${sol !== '' ? `<div>Respuesta: <b>${sol}</b></div>` : ''}<div>${q.e}</div>`;
    const go = $('.go'); go.disabled = false; go.textContent = 'Continuar';
    go.onclick = render; go.focus();
  }
  function end() {
    $('.foot')?.remove();
    const win = S.lives > 0, acc = Math.round(S.ok / S.tries * 100), u = S.u;
    if (win && u !== 'all') { store.best[u] = Math.max(acc, store.best[u] || 0); save(); }
    $('#game').innerHTML = `<div class="big"><b>${win ? '👑 Lección completa' : '💔 Sin vidas'}</b><p>+${S.xp} XP · precisión ${acc}%</p><button class="go" id="re">Repetir</button> <button class="ghost" id="bk">Volver a las unidades</button></div>`;
    $('#re').onclick = () => start(u); $('#bk').onclick = home;
  }
  addEventListener('keydown', e => {
    if (!S || $('#practicar')?.hidden) return;
    if (e.key === 'Enter') { const g = $('.foot .go'); if (g && !g.disabled && document.activeElement !== g) { e.preventDefault(); g.click(); } }
    else if (/^[1-4]$/.test(e.key) && ['c', 'v'].includes(S.queue[0]?.t) && !S.checked) $$('#body .opt')[e.key - 1]?.click();
  });
  home();
  showTab('resumen');

  /* ---------- salir (volver a la puerta) ---------- */
  $('#lock').onclick = () => {
    document.title = 'Acceso privado';
    $('.app').classList.remove('on');
    $('.puerta').hidden = false;
    $('.foot')?.remove();
    $$('.codigo__casilla').forEach(c => { c.value = ''; c.disabled = false; });
    $('.codigo')?.classList.remove('codigo--ok', 'codigo--error');
    $('[data-casilla]')[0]?.focus();
  };
}

window.CasApp = { montar: montarApp };
})();
