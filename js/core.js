/* NÚCLEO: utilidades, carga de datos y router por hash. No contiene nada propio de una sección. */
(function () {
  'use strict';

  const FIREBASE_CONFIG_URL = new URL('firebase-config.js', document.currentScript ? document.currentScript.src : location.href + 'js/').href;

  const SL = (window.SL = {
    views: {},
    data: null,
    state: {
      division: null,
      jornada: {},
      cal: null,
      calDivision: 'all',
      statsDivision: 'all',
      statsSort: { key: 'goals', dir: -1 },
      statsAll: false
    }
  });

  /* ---------- DOM ---------- */
  function append(el, kid) {
    if (kid == null || kid === false) return;
    if (Array.isArray(kid)) { kid.forEach(k => append(el, k)); return; }
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }

  /* h('div', { class: 'x', onclick: fn }, hijo, hijo…) — crea nodos sin usar innerHTML. */
  SL.h = function h(tag, props) {
    const el = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(k => {
        const v = props[k];
        if (v == null || v === false) return;
        if (k === 'class') el.className = v;
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    for (let i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  };

  /* ---------- almacenamiento ligero (solo comodidad del visitante) ---------- */
  SL.store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }
  };

  /* ---------- fechas: los datos van en hora local de la liga, sin zona horaria ---------- */
  const pad = n => String(n).padStart(2, '0');
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  SL.pad = pad;
  SL.parseDT = function (s) {
    const parts = s.split('T');
    const d = parts[0].split('-').map(Number);
    const t = (parts[1] || '00:00').split(':').map(Number);
    return new Date(d[0], d[1] - 1, d[2], t[0], t[1]);
  };
  SL.dayKey = s => s.slice(0, 10);
  SL.fmtTime = d => pad(d.getHours()) + ':' + pad(d.getMinutes());
  const dayFmt = new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
  SL.fmtDay = d => cap(dayFmt.format(d).replace(/\./g, '').replace(',', ''));
  const monthFmt = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' });
  SL.fmtMonth = d => cap(monthFmt.format(d));
  SL.byTime = (a, b) => (a.datetime < b.datetime ? -1 : a.datetime > b.datetime ? 1 : a.id.localeCompare(b.id));

  /* ---------- datos ---------- */
  async function loadLocal(n) {
    const r = await fetch('data/' + n + '.json');
    if (!r.ok) throw new Error('No se encuentra data/' + n + '.json');
    try { return await r.json(); } catch (e) { throw new Error('data/' + n + '.json no es un JSON válido'); }
  }

  const isEmpty = v => v == null || (typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 0);

  /* Lee league/{section}.data de Firestore; devuelve null si no existe, está vacío o no se puede leer. */
  async function loadRemote(names) {
    try {
      const { FIREBASE_SDK, firebaseConfig } = await import(FIREBASE_CONFIG_URL);
      const [{ initializeApp, getApps }, fs] = await Promise.all([
        import(FIREBASE_SDK + '/firebase-app.js'),
        import(FIREBASE_SDK + '/firebase-firestore.js')
      ]);
      const app = getApps()[0] || initializeApp(firebaseConfig);
      const db = fs.getFirestore(app);
      const out = {};
      await Promise.all(names.map(async n => {
        try {
          const snap = await fs.getDoc(fs.doc(db, 'league', n));
          const data = snap.exists() ? snap.data().data : null;
          out[n] = isEmpty(data) ? null : data;
        } catch (e) {
          console.warn('Firestore: no se pudo leer league/' + n + ' (' + (e.code || e.message) + '). Se usan los datos locales.');
          out[n] = null;
        }
      }));
      return out;
    } catch (e) {
      console.warn('Firestore no disponible, se usan los datos locales.', e);
      return {};
    }
  }

  const withTimeout = (p, ms, fallback) => Promise.race([p, new Promise(r => setTimeout(() => r(fallback), ms))]);

  SL.load = async function () {
    const names = ['config', 'teams', 'matches', 'stats'];
    const remote = await withTimeout(loadRemote(names.concat('divisions')), 6000, {});
    const res = await Promise.all(names.map(n => remote[n] != null ? remote[n] : loadLocal(n)));
    const D = { config: res[0], teams: res[1], matches: res[2], stats: res[3], teamById: {}, divById: {} };
    if (Array.isArray(remote.divisions) && remote.divisions.length) D.config.divisions = remote.divisions;
    D.source = Object.fromEntries(names.map(n => [n, remote[n] != null ? 'firestore' : 'local']));
    D.divisions = D.config.divisions;
    D.divisions.forEach(d => { D.divById[d.id] = d; });
    D.teams.forEach(t => { t.players = t.players || []; D.teamById[t.id] = t; });
    SL.data = D;
  };

  /* ---------- vistas y router ---------- */
  SL.registerView = function (id, fn) { SL.views[id] = fn; };

  function comingSoon(section) {
    const h = SL.h;
    return h('div', { class: 'wrap view' },
      h('p', { class: 'eyebrow' }, 'Próximamente'),
      h('h1', { class: 'view-title' }, section.label),
      h('p', { class: 'view-desc' }, 'Esta sección ya está en el menú pero todavía no tiene contenido. Crea js/views/' + section.id + '.js y regístrala con SL.registerView.'));
  }

  SL.currentSection = function () {
    const sections = SL.data.config.sections;
    const id = (location.hash || '').replace(/^#/, '');
    return sections.find(s => s.id === id) || sections[0];
  };

  SL.render = function () {
    if (!SL.data) return;
    const section = SL.currentSection();
    const root = document.getElementById('view');
    const active = document.activeElement;
    const key = active && active.dataset ? active.dataset.key : null;
    const y = window.scrollY;
    const view = SL.views[section.id];
    const out = view ? view(section) : comingSoon(section);
    root.replaceChildren(...[].concat(out));
    if (SL.updateNav) SL.updateNav(section.id);
    if (SL._last !== section.id) window.scrollTo(0, 0); else window.scrollTo(0, y);
    SL._last = section.id;
    if (key) {
      const el = root.querySelector('[data-key="' + key + '"]');
      if (el) el.focus({ preventScroll: true });
    }
  };

  SL.setDivision = function (id) {
    SL.state.division = id;
    SL.store.set('sl-division', id);
    SL.render();
  };
})();
