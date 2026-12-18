/* ARRANQUE: carga los datos, monta menú y pie, y pinta la sección de la URL. */
(function () {
  'use strict';
  const SL = window.SL, h = SL.h;

  SL.updateNav = function (id) {
    document.querySelectorAll('#nav a').forEach(a => {
      if (a.dataset.nav === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  };

  function buildChrome() {
    const D = SL.data, L = D.config.league;
    const anyLive = D.matches.some(m => m.status === 'directo');

    document.getElementById('nav').replaceChildren(...D.config.sections.map(s =>
      h('a', { class: 'nav-link', href: '#' + s.id, 'data-nav': s.id },
        s.label,
        s.badge === 'live' && anyLive ? h('span', { class: 'nav-live', title: 'Hay partidos en directo' }) : null)),
      h('a', { class: 'nav-link nav-admin', href: 'admin.html' }, 'Admin'));

    const bar = document.getElementById('demo-bar');
    if (D.config.demo) {
      bar.className = 'demo-bar';
      bar.hidden = false;
      bar.replaceChildren(h('div', { class: 'wrap' },
        'Datos de ejemplo · sustitúyelos editando los archivos de la carpeta data'));
    }

    document.getElementById('footer').replaceChildren(h('div', { class: 'wrap footer-in' },
      h('div', { class: 'footer-brand' },
        h('img', { src: 'img/logo.webp', alt: '', width: 44, height: 44 }),
        h('div', null, h('b', null, L.name), h('p', null, L.tagline))),
      h('div', { class: 'footer-side' },
        h('ul', { class: 'footer-links' }, (D.config.socials || []).map(s =>
          h('li', null, h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.name)))),
        h('a', { class: 'footer-admin', href: 'admin.html' }, 'Acceso administración'))));
  }

  (async function boot() {
    try {
      await SL.load();
      const D = SL.data, saved = SL.store.get('sl-division');
      SL.state.division = D.divById[saved] ? saved : D.divisions[0].id;
      buildChrome();
      SL.render();
      window.addEventListener('hashchange', SL.render);
    } catch (e) {
      document.getElementById('view').replaceChildren(h('div', { class: 'wrap view' },
        h('p', { class: 'eyebrow' }, 'Error'),
        h('h1', { class: 'view-title' }, 'No se han podido cargar los datos'),
        h('p', { class: 'view-desc' }, (e && e.message) + '. Revisa que los archivos de la carpeta data existan y sean JSON válido.')));
    }
  })();
})();
