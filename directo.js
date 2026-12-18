/* VISTA: Ver en directo.
   Los partidos con status "directo" salen aquí. La emisión se abre en el canal definido en data/config.json
   (stream.url), porque una página no puede incrustar Twitch ni YouTube. */
(function () {
  'use strict';
  const SL = window.SL, h = SL.h, ui = SL.ui;

  SL.registerView('directo', function () {
    const D = SL.data, st = D.config.stream || {};
    const live = D.matches.filter(m => m.status === 'directo').sort(SL.byTime);
    const next = D.matches.filter(m => m.status === 'programado').sort(SL.byTime).slice(0, 6);
    const watch = st.url ? ui.external(st.url, (st.cta || 'Ver emisión') + ' ↗', 'btn btn-primary') : null;

    const side = (team, cls) => h('div', { class: 'live-side ' + cls },
      ui.crest(team, 72), h('span', { class: 'live-team' }, team.name));

    const cards = live.map(m => {
      const div = D.divById[m.division], home = D.teamById[m.home], away = D.teamById[m.away];
      return h('article', { class: 'live-card', style: '--dc:' + div.color },
        h('div', { class: 'live-top' },
          ui.liveBadge(),
          h('span', { class: 'chip' }, div.name + ' · Jornada ' + m.jornada),
          m.live ? h('span', { class: 'live-clock num' }, 'Partida ' + m.live.partida + ' · ' + m.live.reloj) : null),
        h('div', { class: 'live-board' },
          side(home, 'l'),
          h('div', { class: 'live-nums num' }, h('b', null, m.score[0]), h('i', null, '–'), h('b', null, m.score[1])),
          side(away, 'r')),
        watch);
    });

    const idle = h('section', { class: 'panel idle' },
      h('h2', { class: 'panel-title' }, 'Ahora mismo no hay partidos en directo'),
      next.length
        ? h('p', { class: 'view-desc' }, 'El siguiente empieza el ' + SL.fmtDay(SL.parseDT(next[0].datetime)) + ' a las ' + SL.fmtTime(SL.parseDT(next[0].datetime)) + '.')
        : null,
      watch);

    return h('div', { class: 'wrap view' },
      ui.head('Emisión oficial', 'Ver en directo',
        'Sigue el marcador de cada serie y salta a la retransmisión' + (st.platform ? ' en ' + st.platform : '') + '.'),
      live.length ? h('div', { class: 'live-grid' }, cards) : idle,
      h('section', { class: 'block' },
        h('h2', { class: 'block-title' }, 'Próximas emisiones'),
        next.length
          ? h('div', { class: 'match-list' }, next.map(m => ui.matchRow(m, { showDate: true, showDivision: true })))
          : ui.empty('No hay partidos programados.')));
  });
})();
