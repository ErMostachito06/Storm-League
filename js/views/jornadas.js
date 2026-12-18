/* VISTA: Jornadas y próximos partidos */
(function () {
  'use strict';
  const SL = window.SL, h = SL.h, ui = SL.ui;

  SL.registerView('jornadas', function () {
    const D = SL.data, div = ui.currentDivision();
    const all = D.matches.filter(m => m.division === div.id).sort(SL.byTime);
    const js = Array.from(new Set(all.map(m => m.jornada))).sort((a, b) => a - b);

    let j = SL.state.jornada[div.id];
    if (!js.includes(j)) {
      const open = js.find(n => all.some(m => m.jornada === n && m.status !== 'finalizado'));
      j = open != null ? open : js[js.length - 1];
    }
    const idx = js.indexOf(j);
    const list = all.filter(m => m.jornada === j);
    const done = list.filter(m => m.status === 'finalizado').length;
    const upcoming = all.filter(m => m.status === 'programado').slice(0, 4);
    const go = n => { SL.state.jornada[div.id] = n; SL.render(); };
    const dayOf = n => {
      const m = all.find(x => x.jornada === n);
      return m ? SL.fmtDay(SL.parseDT(m.datetime)) : '';
    };

    const bar = h('div', { class: 'jornada-bar' },
      h('button', {
        type: 'button', class: 'btn btn-icon', 'data-key': 'j-prev', 'aria-label': 'Jornada anterior',
        disabled: idx <= 0, onclick: () => go(js[idx - 1])
      }, '‹'),
      h('label', { class: 'jornada-select' },
        h('span', { class: 'sr' }, 'Jornada'),
        h('select', { class: 'field', 'data-key': 'j-select', onchange: e => go(Number(e.target.value)) },
          js.map(n => h('option', { value: n, selected: n === j }, 'Jornada ' + n + ' · ' + dayOf(n))))),
      h('button', {
        type: 'button', class: 'btn btn-icon', 'data-key': 'j-next', 'aria-label': 'Jornada siguiente',
        disabled: idx >= js.length - 1, onclick: () => go(js[idx + 1])
      }, '›'));

    return h('div', { class: 'wrap view' },
      ui.head('Calendario de juego', 'Jornadas y próximos partidos',
        'Resultados y horarios de cada jornada. Las series son ' + ((D.config.format || '').toLowerCase() || 'al mejor de 5') + '.'),
      ui.divisionTabs({ value: div.id, onChange: SL.setDivision }),

      h('section', { class: 'block' },
        h('h2', { class: 'block-title' }, 'Próximos partidos'),
        upcoming.length
          ? h('div', { class: 'match-list' }, upcoming.map(m => ui.matchRow(m, { showDate: true })))
          : ui.empty('No quedan partidos por jugar en esta división.')),

      h('section', { class: 'block' },
        h('div', { class: 'block-head' },
          h('h2', { class: 'block-title' }, 'Jornada ' + j,
            h('small', null, done + ' de ' + list.length + ' partidos jugados')),
          bar),
        h('div', { class: 'match-list' }, list.map(m => ui.matchRow(m, { showDate: true })))));
  });
})();
