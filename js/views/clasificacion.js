/* VISTA: Clasificación (se calcula sola con los partidos finalizados) */
(function () {
  'use strict';
  const SL = window.SL, h = SL.h, ui = SL.ui;

  SL.registerView('clasificacion', function () {
    const D = SL.data, div = ui.currentDivision();
    const rows = SL.standings(div.id), n = rows.length;
    const up = div.promote || 0, down = div.relegate || 0;
    const pts = D.config.points || { win: 3 };
    const abbr = (t, title) => h('abbr', { title }, t);

    const table = h('div', { class: 'table-wrap' },
      h('table', null,
        h('caption', { class: 'sr' }, 'Clasificación de ' + div.name),
        h('thead', null, h('tr', null,
          h('th', null, '#'),
          h('th', { class: 'team' }, 'Equipo'),
          h('th', null, abbr('PJ', 'Partidos jugados')),
          h('th', null, abbr('G', 'Ganados')),
          h('th', null, abbr('P', 'Perdidos')),
          h('th', null, abbr('Dif', 'Diferencia de partidas')),
          h('th', null, abbr('Pts', 'Puntos')),
          h('th', { class: 'hide-sm' }, 'Últimos 5'))),
        h('tbody', null, rows.map(r => {
          const zone = r.pos <= up ? 'zone-up' : r.pos > n - down && down ? 'zone-down' : null;
          return h('tr', { class: zone },
            h('td', { class: 'pos num' }, r.pos),
            h('td', { class: 'team' }, h('span', { class: 'team-cell' }, ui.crest(r.team, 28), h('span', null, r.team.name))),
            h('td', { class: 'num' }, r.pj),
            h('td', { class: 'num' }, r.w),
            h('td', { class: 'num' }, r.l),
            h('td', { class: 'num' }, (r.dif > 0 ? '+' : '') + r.dif),
            h('td', { class: 'num pts' }, r.pts),
            h('td', { class: 'hide-sm' }, ui.form(r.form)));
        }))));

    const legend = h('div', { class: 'legend' },
      up ? h('span', { class: 'key up' }, 'Ascenso') : null,
      down ? h('span', { class: 'key down' }, 'Descenso') : null,
      h('span', null, 'PJ partidos · G ganados · P perdidos · Dif diferencia de partidas · ' + pts.win + ' puntos por victoria'));

    return h('div', { class: 'wrap view' },
      ui.head('Temporada ' + D.config.league.season.replace('Temporada ', ''), 'Clasificación',
        div.tier + ' · ' + n + ' equipos · ' + SL.totalJornadas(div.id) + ' jornadas · ' + (D.config.format || '')),
      ui.divisionTabs({ value: div.id, onChange: SL.setDivision }),
      table, legend);
  });
})();
