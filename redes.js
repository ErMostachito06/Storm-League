/* VISTA: Redes sociales (se lee de config.socials) */
(function () {
  'use strict';
  const SL = window.SL, h = SL.h, ui = SL.ui;

  SL.registerView('redes', function () {
    const D = SL.data, L = D.config.league;
    return h('div', { class: 'wrap view' },
      ui.head('Comunidad', 'Redes sociales', 'Resultados, clips y avisos de cada jornada de ' + L.name + '.'),
      h('div', { class: 'social-grid' }, (D.config.socials || []).map(s =>
        h('a', { class: 'social-card', href: s.url, target: '_blank', rel: 'noopener noreferrer' },
          h('span', { class: 'mark', 'aria-hidden': 'true' }, s.mark || s.name.slice(0, 2).toUpperCase()),
          h('span', { class: 'social-text' }, h('b', null, s.name), h('small', null, s.handle)),
          h('span', { class: 'go', 'aria-hidden': 'true' }, '↗')))));
  });
})();
