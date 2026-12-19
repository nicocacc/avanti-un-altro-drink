/* Passport · Quiz Edition — logica del quiz regalo di Bea */
'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const Q = window.QUIZ;
  const NS = 'http://www.w3.org/2000/svg';
  const PLANE = 'M12 1.6c.9 0 1.55.8 1.55 1.9v5.3l8.2 5.05v2.15l-8.2-2.5v5.15l2.2 1.6v1.6L12 20.9l-3.75.95v-1.6l2.2-1.6v-5.15l-8.2 2.5V14l8.2-5.05V3.5c0-1.1.65-1.9 1.55-1.9z';
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================= MAPPAMONDO ================= */
  function makeGlobe(svg, { r = 34, orbit = true } = {}) {
    const gid = 'goldG' + svg.id;
    svg.innerHTML = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ecd0a0"/><stop offset=".5" stop-color="#dcb57c"/><stop offset="1" stop-color="#c59a5f"/></linearGradient></defs>`;
    const el = (tag, attrs, parent = svg) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };
    const ob = 1.45 * r, oh = 0.4 * r, tilt = -18;
    if (orbit) el('path', { class: 'g-orbit', opacity: .8, d: `M${ob} 0 A${ob} ${oh} 0 0 0 ${-ob} 0`, transform: `rotate(${tilt})` });
    el('circle', { class: 'g-ocean', r });
    const grat = el('path', { class: 'g-grat' });
    const land = el('path', { class: 'g-land', fill: `url(#${gid})` });
    el('circle', { class: 'g-rim', r });
    const pins = el('g', {});
    if (orbit) {
      el('path', { class: 'g-orbit', d: `M${-ob} 0 A${ob} ${oh} 0 0 0 ${ob} 0`, transform: `rotate(${tilt})` });
      const pl = el('g', { transform: `rotate(${tilt})` });
      const plane = el('path', { class: 'g-plane', d: PLANE }, pl);
      let t0 = performance.now();
      const fly = now => { // aereo che gira sull'orbita
        const a = ((now - t0) / 9000 * Math.PI * 2) % (Math.PI * 2);
        const x = Math.cos(a) * ob, y = -Math.sin(a) * oh;
        const dx = -Math.sin(a) * ob, dy = -Math.cos(a) * oh;
        const ang = Math.atan2(dy, dx) * 180 / Math.PI + 90;
        const s = r * 0.3 / 24, behind = Math.sin(a) > 0.15;
        plane.setAttribute('transform', `translate(${x} ${y}) rotate(${ang}) scale(${s}) translate(-12 -12)`);
        plane.style.opacity = behind ? 0 : 1;
        if (!reduceMotion) requestAnimationFrame(fly);
      };
      requestAnimationFrame(fly);
    }
    const proj = d3.geoOrthographic().scale(r).translate([0, 0]).clipAngle(90).precision(0.3);
    const path = d3.geoPath(proj);
    const graticule = d3.geoGraticule().step([20, 20])();
    let rot = [-12, -30, 0], spinning = false, anim = null, marks = [];
    function draw() {
      proj.rotate(rot);
      grat.setAttribute('d', path(graticule));
      land.setAttribute('d', path(window.TERRE));
      pins.innerHTML = '';
      for (const [lat, lon] of marks) {
        const p = proj([lon, lat]);
        const visible = d3.geoDistance([lon, lat], [-rot[0], -rot[1]]) < Math.PI / 2 - 0.05;
        if (!p || !visible) continue;
        const g = el('g', { class: 'g-pin', transform: `translate(${p[0]} ${p[1]})` }, pins);
        el('circle', { class: 'pulse', r: r * 0.05 }, g);
        el('circle', { r: r * 0.05 }, g);
      }
    }
    function spin() {
      spinning = true; let last = performance.now();
      const step = now => { if (!spinning) return; rot = [rot[0] + (now - last) * 0.012, rot[1], 0]; last = now; draw(); requestAnimationFrame(step); };
      if (reduceMotion) { draw(); return; }
      requestAnimationFrame(step);
    }
    function flyTo(points, dur = 1600) {
      spinning = false; if (anim) cancelAnimationFrame(anim);
      marks = points || [];
      if (!marks.length) { draw(); return; }
      // centro tra i luoghi (per due luoghi lontani, il punto di mezzo)
      const target = marks.length === 1 ? [marks[0][1], marks[0][0]] : d3.geoInterpolate([marks[0][1], marks[0][0]], [marks[1][1], marks[1][0]])(0.5);
      const from = [-rot[0], -rot[1]];
      const interp = d3.geoInterpolate(from, [target[0], Math.max(-55, Math.min(55, target[1]))]);
      const t0 = performance.now(), d = reduceMotion ? 1 : dur;
      const step = now => {
        const t = Math.min(1, (now - t0) / d), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const c = interp(e); rot = [-c[0], -c[1], 0]; draw();
        if (t < 1) anim = requestAnimationFrame(step);
      };
      anim = requestAnimationFrame(step);
    }
    function clear() { marks = []; draw(); }
    draw();
    return { spin, flyTo, clear };
  }

  /* ================= IMPOSTAZIONI ================= */
  const KEY = 'quizbea.set';
  function loadSet() {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (_) {}
    return { num: s.num ?? Q.numDomande ?? 10, cats: s.cats || Q.categorie.map(c => c.id), mix: s.mix ?? true };
  }
  let SET = loadSet();
  const saveSet = () => { try { localStorage.setItem(KEY, JSON.stringify(SET)); } catch (_) {} };

  function openSettings() {
    $('setNum').value = String(SET.num);
    if (!$('setNum').value) $('setNum').value = '10';
    const fs = $('setCats'); fs.querySelectorAll('label').forEach(l => l.remove());
    for (const c of Q.categorie) {
      const l = document.createElement('label');
      l.innerHTML = `<input type="checkbox" value="${c.id}" ${SET.cats.includes(c.id) ? 'checked' : ''}> ${c.nome} <small style="opacity:.6">(${c.domande.length})</small>`;
      fs.appendChild(l);
    }
    $('setMix').checked = SET.mix;
    $('dlgSet').showModal();
  }
  $('dlgSet').addEventListener('close', () => {
    const cats = [...$('setCats').querySelectorAll('input:checked')].map(i => i.value);
    SET = { num: +$('setNum').value, cats: cats.length ? cats : Q.categorie.map(c => c.id), mix: $('setMix').checked };
    saveSet();
  });

  /* ================= SCELTA DOMANDE ================= */
  function buildDeck() {
    const cats = Q.categorie.filter(c => SET.cats.includes(c.id));
    const all = cats.reduce((n, c) => n + c.domande.length, 0);
    const N = SET.num > 0 ? Math.min(SET.num, all) : all;
    // quante per categoria: in proporzione al campo "quante", poi si riempie il resto a caso
    const wTot = cats.reduce((n, c) => n + (c.quante || 1), 0);
    const take = cats.map(c => Math.min(c.domande.length, Math.floor(N * (c.quante || 1) / wTot)));
    let left = N - take.reduce((a, b) => a + b, 0);
    while (left > 0) {
      const free = cats.map((c, i) => i).filter(i => take[i] < cats[i].domande.length);
      if (!free.length) break;
      take[pick(free)]++; left--;
    }
    let deck = [];
    cats.forEach((c, i) => shuffle(c.domande).slice(0, take[i]).forEach(d => deck.push({ ...d, cat: c })));
    if (SET.mix) {
      // mescola evitando, se possibile, due domande di fila della stessa categoria
      deck = shuffle(deck);
      for (let k = 0; k < 40; k++) {
        let fixed = true;
        for (let i = 1; i < deck.length; i++) if (deck[i].cat === deck[i - 1].cat) {
          const j = deck.findIndex((d, x) => x > i && d.cat !== deck[i - 1].cat && (!deck[x - 1] || deck[x - 1].cat !== deck[i].cat));
          if (j > 0) { [deck[i], deck[j]] = [deck[j], deck[i]]; } fixed = false;
        }
        if (fixed) break;
      }
    }
    return deck;
  }

  /* ================= TIMBRI (SVG) ================= */
  function stampSVG(ok) {
    if (ok) return `<svg viewBox="-50 -50 100 100"><g fill="none" stroke="#6c1727" stroke-width="3">
      <circle r="46"/><circle r="36" stroke-width="1.5"/></g>
      <path d="${PLANE}" fill="#6c1727" transform="translate(0 -4) rotate(60) scale(1.5) translate(-12 -12)"/>
      <path id="arcT" d="M-40 0 A40 40 0 0 1 40 0" fill="none"/><text font-family="Cormorant Garamond" font-weight="700" font-size="11" letter-spacing="3" fill="#6c1727"><textPath href="#arcT" startOffset="50%" text-anchor="middle">APPROVATO</textPath></text>
      <text y="30" text-anchor="middle" font-family="Cormorant Garamond" font-weight="700" font-size="12" letter-spacing="2" fill="#6c1727">✓ OK</text></svg>`;
    return `<svg viewBox="-60 -30 120 60"><rect x="-56" y="-26" width="112" height="52" rx="6" fill="none" stroke="#a8323e" stroke-width="3.5"/>
      <rect x="-50" y="-20" width="100" height="40" rx="3" fill="none" stroke="#a8323e" stroke-width="1.2"/>
      <text y="8" x="-44" textLength="88" lengthAdjust="spacingAndGlyphs" font-family="Cormorant Garamond" font-weight="700" font-size="22" fill="#a8323e">RESPINTO</text></svg>`;
  }

  /* ================= GIOCO ================= */
  const coverGlobe = makeGlobe($('coverGlobe'), { r: 30 });
  coverGlobe.spin();
  let gameGlobe = null;
  let deck = [], idx = 0, ok = 0, ko = 0, answered = false;

  function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); }

  function start() {
    deck = buildDeck(); idx = 0; ok = 0; ko = 0;
    show('game');
    if (!gameGlobe) gameGlobe = makeGlobe($('gameGlobe'), { r: 36 });
    $('qTot').textContent = deck.length;
    $('visas').innerHTML = deck.map((_, i) => `<div class="visa">${i + 1}</div>`).join('');
    $('sOk').textContent = 0; $('sKo').textContent = 0;
    render();
  }

  function render() {
    const d = deck[idx]; answered = false;
    $('qNum').textContent = idx + 1;
    $('cat').textContent = d.cat.nome;
    $('q').textContent = d.d;
    $('answers').innerHTML = '';
    d.r.forEach((txt, i) => {
      const b = document.createElement('button');
      b.className = 'ans';
      b.innerHTML = `<span class="l">${'ABC'[i]}</span><span></span>`;
      b.lastChild.textContent = txt;
      b.onclick = () => answer(i);
      $('answers').appendChild(b);
    });
    $('feedback').classList.remove('on');
    $('stamp').className = 'stamp'; $('stamp').innerHTML = '';
    $('place').classList.remove('on');
    const page = $('page'); page.classList.remove('enter'); void page.offsetWidth; page.classList.add('enter');
    [...$('visas').children].forEach((v, i) => v.classList.toggle('cur', i === idx));
    gameGlobe.clear(); gameGlobe.spin();
  }

  function answer(i) {
    if (answered) return; answered = true;
    const d = deck[idx], good = i === d.ok;
    const btns = [...$('answers').children];
    btns.forEach((b, k) => { b.disabled = true; if (k === d.ok) b.classList.add('right'); else if (k === i) b.classList.add('wrong'); else b.classList.add('dim'); });
    if (good) ok++; else ko++;
    const sc = good ? $('sOk') : $('sKo');
    sc.textContent = good ? ok : ko;
    const box = sc.parentElement; box.classList.remove('bump'); void box.offsetWidth; box.classList.add('bump');
    const v = $('visas').children[idx]; v.classList.remove('cur'); v.classList.add(good ? 'ok' : 'ko'); v.textContent = good ? '✓' : '✗';
    const st = $('stamp'); st.innerHTML = stampSVG(good); st.style.setProperty('--r', (good ? -14 : 10) + 'deg'); st.classList.add('go');
    const ph = $('fbPhrase'); ph.textContent = pick(good ? Q.frasiGiusta : Q.frasiSbagliata); ph.className = 'fb-phrase ' + (good ? 'ok' : 'ko');
    const right = `Risposta giusta: ${'ABC'[d.ok]}) ${d.r[d.ok]}.`;
    $('fbInfo').textContent = good ? (d.info || '') : `${right} ${d.info || ''}`;
    $('btnNext').textContent = idx === deck.length - 1 ? 'Vedi il regalo ✈' : 'Avanti ✈';
    $('feedback').classList.add('on');
    if (d.luoghi && d.luoghi.length) {
      gameGlobe.flyTo(d.luoghi);
      $('place').textContent = d.luoghi.map(l => l[2]).filter(Boolean).join(' · ');
      setTimeout(() => $('place').classList.add('on'), 900);
    }
    setTimeout(() => $('btnNext').focus({ preventScroll: true }), 50);
    if (matchMedia('(max-width:760px)').matches) setTimeout(() => $('feedback').scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 250);
  }

  function next() {
    if (!answered) return;
    if (idx < deck.length - 1) { idx++; render(); } else finish();
  }

  function finish() {
    const R = Q.regalo, tot = deck.length;
    $('tName').textContent = R.passeggera; $('tDa').textContent = R.da; $('tA').textContent = R.a;
    $('tOk').textContent = ok; $('tKo').textContent = ko;
    $('tTitolo').textContent = R.titolo; $('tFrase').textContent = R.frase; $('tSotto').textContent = R.sotto;
    const p = ok / tot;
    $('tVerdict').textContent =
      p === 1 ? `Percorso netto: ${ok} su ${tot}! Passaporto pieno di timbri, l'imbarco è tuo.` :
      p >= .7 ? `${ok} su ${tot}: viaggiatrice esperta! Qualche visto respinto, ma l'imbarco è confermato.` :
      p >= .4 ? `${ok} su ${tot}: un po' di turbolenza, ma l'aereo parte lo stesso.` :
      `${ok} su ${tot}: la dogana ha avuto pietà di te. Imbarco confermato… per miracolo!`;
    show('end');
    confetti();
  }

  function confetti() {
    const box = $('confetti'); box.innerHTML = '';
    if (reduceMotion) return;
    const colors = ['#dcb57c', '#ecd0a0', '#e9c3b8', '#f6e7d7', '#c59a5f'];
    for (let i = 0; i < 70; i++) {
      const e = document.createElement('i');
      const heart = Math.random() < .5;
      e.innerHTML = heart
        ? `<svg viewBox="-6 -6 12 12" width="100%" height="100%"><path d="M0 3.6C-1.2 2.5-5 .2-5-2c0-2.4 3-3.2 5-.7 2-2.5 5-1.7 5 .7 0 2.2-3.8 4.5-5 5.6z" fill="${pick(colors)}"/></svg>`
        : `<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="${PLANE}" fill="${pick(colors)}"/></svg>`;
      const s = 10 + Math.random() * 18;
      e.style.cssText = `left:${Math.random() * 100}vw;width:${s}px;height:${s}px;animation-duration:${4 + Math.random() * 5}s;animation-delay:${Math.random() * 3}s;--rot:${Math.random() * 720 - 360}deg`;
      box.appendChild(e);
    }
  }

  /* ================= EVENTI ================= */
  $('btnStart').onclick = start;
  $('btnNext').onclick = next;
  $('btnAgain').onclick = () => show('cover');
  $('btnSet').onclick = openSettings;
  document.addEventListener('keydown', e => {
    if ($('dlgSet').open) return;
    if (!$('game').classList.contains('on')) {
      if ($('cover').classList.contains('on') && e.key === 'Enter' && document.activeElement === document.body) start();
      return;
    }
    const k = e.key.toLowerCase();
    const i = { 1: 0, 2: 1, 3: 2, a: 0, b: 1, c: 2 }[k];
    if (i !== undefined && !answered) { e.preventDefault(); answer(i); }
    else if ((k === 'enter' || k === ' ' || k === 'arrowright') && answered) { e.preventDefault(); next(); }
  });
})();
