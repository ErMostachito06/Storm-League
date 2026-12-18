/* VISTA: Estadísticas (goles, asistencias, salvadas y tiros) a partir de data/stats.json */
(function () {
  'use strict';
  const SL = window.SL, h = SL.h, ui = SL.ui;

  const METRICS = [
    { key: 'goals', label: 'Goles' },
    { key: 'assists', label: 'Asistencias' },
    { key: 'saves', label: 'Salvadas' },
    { key: 'shots', label: 'Tiros' }
  ];
  const COLS = [
    { key: 'nick', label: 'Jugador', text: true },
    { key: 'team', label: 'Equipo', text: true },
    { key: 'pj', label: 'PJ', title: 'Partidas jugadas' },
    { key: 'goals', label: 'G', title: 'Goles' },
    { key: 'assists', label: 'A', title: 'Asistencias' },
    { key: 'saves', label: 'S', title: 'Salvadas' },
    { key: 'shots', label: 'T', title: 'Tiros' },
    { key: 'acc', label: '%', title: 'Goles por tiro' }
  ];
  const val = (r, k) => k === 'nick' ? r.player.nick : k === 'team' ? r.team.name
    : k === 'acc' ? (r.shots ? r.goals / r.shots : 0) : r[k];

  SL.registerView('estadisticas', function () {
    const S = SL.state, divId = S.statsDivision;
    const rows = SL.playerRows(divId === 'all' ? null : divId);

    const leaderCards = METRICS.map(mt => {
      const top = rows.slice().sort((a, b) => b[mt.key] - a[mt.key] || a.pj - b.pj || a.player.nick.localeCompare(b.player.nick)).slice(0, 5);
      const max = Math.max(1, top.length ? top[0][mt.key] : 1);
      return h('section', { class: 'panel leader' },
        h('h2', { class: 'leader-title' }, mt.label),
        h('ol', { class: 'leader-list' }, top.map((r, i) =>
          h('li', { style: '--w:' + ((r[mt.key] / max) * 100).toFixed(1) + '%' },
            h('span', { class: 'num rank' }, i + 1),
            ui.crest(r.team, 26),
            h('span', { class: 'who' }, h('b', null, r.player.nick), h('small', null, r.team.name)),
            h('span', { class: 'num val' }, r[mt.key]),
            h('span', { class: 'bar', 'aria-hidden': 'true' })))));
    });

    const sort = S.statsSort;
    const sorted = rows.slice().sort((a, b) => {
      const va = val(a, sort.key), vb = val(b, sort.key);
      const c = typeof va === 'string' ? va.localeCompare(vb, 'es') : va - vb;
      return c * sort.dir || a.player.nick.localeCompare(b.player.nick);
    });
    const shown = S.statsAll ? sorted : sorted.slice(0, 20);
    const setSort = key => {
      const text = COLS.find(c => c.key === key).text;
      S.statsSort = { key, dir: sort.key === key ? -sort.dir : (text ? 1 : -1) };
      SL.render();
    };

    const table = h('div', { class: 'table-wrap' },
      h('table', { class: 'stats-table' },
        h('caption', { class: 'sr' }, 'Estadísticas de jugadores'),
        h('thead', null, h('tr', null,
          h('th', null, '#'),
          COLS.map(c => h('th', {
            class: c.text ? 'team' : null,
            'aria-sort': sort.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'
          }, h('button', { type: 'button', class: 'th-btn', title: c.title, 'data-key': 'sort-' + c.key, onclick: () => setSort(c.key) },
            c.label, sort.key === c.key ? (sort.dir === 1 ? ' ▲' : ' ▼') : ''))))),
        h('tbody', null, shown.map((r, i) => h('tr', null,
          h('td', { class: 'pos num' }, i + 1),
          h('td', { class: 'team nick-cell' }, r.player.nick),
          h('td', { class: 'team' }, h('span', { class: 'team-cell' }, ui.crest(r.team, 22), h('span', null, r.team.name))),
          h('td', { class: 'num' }, r.pj),
          h('td', { class: 'num' }, r.goals),
          h('td', { class: 'num' }, r.assists),
          h('td', { class: 'num' }, r.saves),
          h('td', { class: 'num' }, r.shots),
          h('td', { class: 'num' }, r.shots ? Math.round((r.goals / r.shots) * 100) + '%' : '–'))))));

    return h('div', { class: 'wrap view' },
      ui.head('Jugadores', 'Estadísticas', 'Líderes de la temporada y tabla completa. Pulsa una columna para ordenar.'),
      ui.divisionTabs({ all: true, value: divId, onChange: id => { S.statsDivision = id; SL.render(); } }),
      h('div', { class: 'leader-grid' }, leaderCards),
      h('section', { class: 'block' },
        h('h2', { class: 'block-title' }, 'Tabla completa', h('small', null, rows.length + ' jugadores')),
        table,
        sorted.length > 20 ? h('button', {
          type: 'button', class: 'btn more', 'data-key': 'stats-more',
          onclick: () => { S.statsAll = !S.statsAll; SL.render(); }
        }, S.statsAll ? 'Mostrar menos' : 'Ver los ' + sorted.length + ' jugadores') : null));
  });
})();
