/* VISTA: Equipos con sus jugadores */
(function () {
  'use strict';
  const SL = window.SL, h = SL.h, ui = SL.ui;

  SL.registerView('equipos', function () {
    const D = SL.data, div = ui.currentDivision();
    const rows = SL.standings(div.id);

    const cards = rows.map(r => {
      const t = r.team;
      const players = t.players.slice().sort((a, b) => (a.role === 'Titular' ? 0 : 1) - (b.role === 'Titular' ? 0 : 1));
      return h('article', { class: 'team-card', style: '--c:' + t.color },
        h('header', { class: 'team-head' },
          ui.crest(t, 52),
          h('div', { class: 'team-id' },
            h('h2', null, t.name),
            h('p', { class: 'team-meta num' }, r.pos + 'º · ' + r.w + 'G ' + r.l + 'P · ' + r.pts + ' pts'))),
        h('ul', { class: 'roster' }, players.map(p => h('li', null,
          h('span', { class: 'avatar', 'aria-hidden': 'true' }, p.nick.slice(0, 2)),
          h('span', { class: 'nick' }, p.nick),
          p.captain ? h('span', { class: 'cap', title: 'Capitán' }, 'C') : null,
          h('span', { class: 'role ' + (p.role === 'Titular' ? 'main' : 'sub') }, p.role)))));
    });

    return h('div', { class: 'wrap view' },
      ui.head('Plantillas', 'Equipos y jugadores', div.tier + ' · ' + rows.length + ' equipos, ordenados por posición.'),
      ui.divisionTabs({ value: div.id, onChange: SL.setDivision }),
      h('div', { class: 'team-grid' }, cards));
  });
})();
