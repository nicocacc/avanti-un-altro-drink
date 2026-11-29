/* Avanti un Altro Drink! — codice condiviso tra ingresso, conduttore e concorrente.
   Nessuna libreria esterna: funziona su GitHub Pages e con server.py. */
'use strict';
const AUD = (() => {
  const $ = id => document.getElementById(id);

  /* ---------------- Impostazioni (salvate nel browser) ---------------- */
  const DEFAULTS = {
    durataSec: 180,          // 3 minuti, come il gioco originale
    numDomande: 30,          // 30 risposte di fila per vincere
    layout: 'nuovo',         // 'nuovo' = tempo sopra, caselle sotto · 'classico' = tempo a sinistra, caselle a destra
    musica: 'mp3',           // 'mp3' = file musica/sottofondo.mp3 in loop · 'off' = niente musica
    volume: 60,
    pausaMeta: 'una',        // pausa "siamo a metà, bevi!": 'una' = una volta a partita · 'sempre' = ogni volta che ci arriva · 'off'
    suspenseSec: 60,         // da quando partono le luci di suspense
    suoni: true
  };
  function loadSettings() {
    let s;
    try { s = { ...DEFAULTS, ...JSON.parse(localStorage.getItem('aud.settings') || '{}') }; }
    catch (_) { s = { ...DEFAULTS }; }
    if (!['mp3', 'off'].includes(s.musica)) s.musica = 'mp3';
    if (!['una', 'sempre', 'off'].includes(s.pausaMeta)) s.pausaMeta = 'una';
    delete s.youtube;
    return s;
  }
  function saveSettings(s) { try { localStorage.setItem('aud.settings', JSON.stringify(s)); } catch (_) {} }
  function ytId(u) {
    const s = String(u || '').trim();
    const m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : (/^[\w-]{11}$/.test(s) ? s : '');
  }
  function fmt(ms) {
    const t = Math.ceil(Math.max(0, ms) / 1000);
    return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  }

  /* ---------------- Domande ---------------- */
  // Formato testo (editor nel conduttore): una domanda per riga
  //   Domanda | risposta VERA | risposta FALSA
  function parseQuestions(text) {
    return String(text || '').split(/\r?\n/).map(l => l.trim())
      .filter(l => l && !l.startsWith('#'))
      .map(l => l.split('|').map(x => x.trim()))
      .filter(p => p.length >= 3 && p[0] && p[1] && p[2])
      .map(p => ({ domanda: p[0], vera: p[1], falsa: p[2] }));
  }
  function questionsToText(list) {
    return list.map(q => `${q.domanda} | ${q.vera} | ${q.falsa}`).join('\n');
  }
  function fileQuestions() {
    return (window.DOMANDE || []).filter(q => q && q.domanda && q.vera && q.falsa);
  }
  function customQuestionsText() { try { return localStorage.getItem('aud.domande'); } catch (_) { return null; } }
  function getQuestions() {
    const custom = customQuestionsText();
    if (custom) { const p = parseQuestions(custom); if (p.length) return p; }
    return fileQuestions();
  }

  /* ---------------- Foto (cartella foto/ oppure caricate nel browser) ---------------- */
  const EXT = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG'];
  let dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => {
      try {
        const r = indexedDB.open('avanti-drink', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('foto');
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    });
    return dbp;
  }
  async function idb(mode, fn) {
    const d = await db();
    return new Promise((res, rej) => {
      const tx = d.transaction('foto', mode); const st = tx.objectStore('foto');
      const req = fn(st);
      tx.oncomplete = () => res(req && req.result);
      tx.onerror = () => rej(tx.error);
    });
  }
  const urlCache = new Map();
  async function storeLocalPhotos(files) {
    let n = 0;
    for (const f of files) {
      const m = f.name.match(/^(\d+)\.(jpe?g|png|webp|gif)$/i);
      if (!m) continue;
      await idb('readwrite', st => st.put(f, Number(m[1])));
      urlCache.delete(Number(m[1]));
      n++;
    }
    return n;
  }
  async function clearLocalPhotos() { await idb('readwrite', st => st.clear()); urlCache.clear(); }
  async function countLocalPhotos() { try { return await idb('readonly', st => st.count()); } catch (_) { return 0; } }
  function probe(src) {
    return new Promise(res => { const i = new Image(); i.onload = () => res(src); i.onerror = () => res(null); i.src = src; });
  }
  // Restituisce l'URL della foto per la domanda n (1, 2, 3…) oppure null.
  async function photoUrl(n) {
    if (!n) return null;
    if (urlCache.has(n)) return urlCache.get(n);
    let url = null;
    try { const blob = await idb('readonly', st => st.get(n)); if (blob) url = URL.createObjectURL(blob); } catch (_) {}
    if (!url) for (const e of EXT) { url = await probe(`foto/${n}.${e}`); if (url) break; }
    urlCache.set(n, url);
    return url;
  }

  /* ---------------- Collegamento tra gli schermi ----------------
     1) BroadcastChannel: due finestre dello stesso browser (computer + proiettore). Funziona ovunque, anche su GitHub Pages.
     2) server.py (facoltativo): se la pagina è servita da server.py si collegano anche telefono/altri computer sullo stesso Wi-Fi. */
  const Bus = (() => {
    const me = Math.random().toString(36).slice(2, 10);
    const handlers = []; const seen = new Set(); const order = [];
    let n = 0, bc = null, server = false, after = 0;
    function remember(id) { seen.add(id); order.push(id); if (order.length > 600) seen.delete(order.shift()); }
    function deliver(m, base) {
      if (!m || !m.id || seen.has(m.id)) return;
      remember(m.id);
      if (m.from === me) return;
      m.base = base;
      handlers.forEach(h => { try { h(m); } catch (e) { console.error(e); } });
    }
    try { bc = new BroadcastChannel('avanti-un-altro-drink'); bc.onmessage = e => deliver(e.data, e.data && e.data.sentAt); } catch (_) {}
    function send(type, data) {
      const m = { id: me + '-' + (++n), from: me, type, data, sentAt: Date.now() };
      remember(m.id);
      if (bc) bc.postMessage(m);
      if (server) fetch('api/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) }).catch(() => {});
    }
    async function poll() {
      try {
        const r = await fetch('api/recv?after=' + after, { cache: 'no-store' });
        const d = await r.json();
        for (const it of d.messages) { after = Math.max(after, it.n); deliver(it.m, Date.now() - (d.now - it.t)); }
      } catch (_) {}
      setTimeout(poll, 150);
    }
    const ready = (async () => {
      if (location.protocol === 'file:') return null;
      try {
        const r = await fetch('api/ping', { cache: 'no-store' });
        if (!r.ok) return null;
        const d = await r.json();
        if (!d.avantiDrink) return null;
        server = true; after = d.last; poll();
        return d;
      } catch (_) { return null; }
    })();
    return { send, on: h => handlers.push(h), ready, get server() { return server; } };
  })();

  /* ---------------- Suoni (sintetizzati, nessun file) ---------------- */
  const Sound = (() => {
    let ctx = null, on = true;
    function c() {
      if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    function tone(freq, len = .1, type = 'sine', vol = .07, delay = 0, slide = 0) {
      if (!on) return; const a = c(); if (!a) return;
      const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + len + .02);
    }
    return {
      unlock: () => c(),
      set on(v) { on = !!v; }, get on() { return on; },
      tone,
      correct() { tone(880, .09, 'sine', .08); tone(1320, .16, 'sine', .08, .08); },
      wrong() { tone(180, .55, 'sawtooth', .09); tone(140, .55, 'square', .05); },
      tick() { tone(700, .05, 'sine', .07); },
      heart() { tone(70, .12, 'sine', .25); tone(62, .14, 'sine', .2, .16); },
      go() { tone(520, .1, 'triangle', .08); tone(780, .14, 'triangle', .08, .09); },
      pause() { tone(440, .12, 'triangle', .06); },
      drink() { [523, 659, 784, 1046].forEach((f, i) => tone(f, .18, 'triangle', .07, .1 * i)); },
      win() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, .25, 'triangle', .08, .13 * i)); },
      over() { [392, 330, 262, 196].forEach((f, i) => tone(f, .35, 'sawtooth', .05, .22 * i)); },
      whoosh() { tone(200, .5, 'sine', .05, 0, 1200); }
    };
  })();

  /* ---------------- Frasi (file frasi.js) ---------------- */
  const lastPick = {};
  // frase('bevi', 'BEVI!') → una frase a caso della lista "bevi" di frasi.js (o il testo di riserva)
  // frase('didascaliaFoto', 'Domanda {n}', { n: 12 }) → sostituisce {n} con 12
  function frase(key, fallback, vars) {
    let raw = (window.FRASI || {})[key];
    if (typeof raw === 'string') raw = [raw];
    const list = Array.isArray(raw) ? raw.filter(x => typeof x === 'string') : [];
    let out = fallback;
    if (list.length) {
      let i = Math.floor(Math.random() * list.length);
      if (list.length > 1 && list[i] === lastPick[key]) i = (i + 1) % list.length;
      out = lastPick[key] = list[i];
    }
    if (vars) out = String(out).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
    return out;
  }

  function fullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.();
  }
  function typing(e) { return e.target.closest && e.target.closest('input,textarea,select,[contenteditable]'); }

  // Comandi da tastiera condivisi. Funzionano anche con un "puntatore/clicker" da presentazioni (PagSu/PagGiù).
  function keyCommand(e) {
    if (e.ctrlKey || e.altKey || e.metaKey) return null;
    switch (e.code) {
      case 'ArrowRight': case 'PageDown': return 'correct';
      case 'ArrowLeft': case 'PageUp': return 'wrong';
      case 'Space': case 'Enter': case 'NumpadEnter': return 'toggle';
      case 'Backspace': case 'KeyZ': return 'undo';
      case 'KeyS': return 'skip';
      case 'KeyL': return 'layout';
      case 'KeyM': return 'mute';
    }
    return null;
  }

  return { $, DEFAULTS, loadSettings, saveSettings, ytId, fmt, parseQuestions, questionsToText, fileQuestions,
    customQuestionsText, getQuestions, storeLocalPhotos, clearLocalPhotos, countLocalPhotos, photoUrl,
    Bus, Sound, fullscreen, typing, keyCommand, frase };
})();
