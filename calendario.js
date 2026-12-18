/* VISTA: Calendario mensual con los partidos de cada día */
(function () {
  'use strict';
  const SL = window.SL, h = SL.h, ui = SL.ui;
  const DOW = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];

  SL.registerView('calendario', function () {
    const D = SL.data, S = SL.state, pad = SL.pad;
    const sel = S.calDivision;
    const matches = D.matches.filter(m => sel === 'all' || m.division === sel).sort(SL.byTime);
    const byDay = {};
    matches.forEach(m => { (byDay[SL.dayKey(m.datetime)] = byDay[SL.dayKey(m.datetime)] || []).push(m); });

    const monthDays = (y, mo) => Object.keys(byDay).filter(k => k.slice(0, 7) === y + '-' + pad(mo + 1)).sort();

    if (!S.cal) {
      const ref = matches.find(m => m.status === 'programado') || matches[matches.length - 1];
      const d = ref ? SL.parseDT(ref.datetime) : new Date();
      S.cal = { y: d.getFullYear(), m: d.getMonth(), day: ref ? SL.dayKey(ref.datetime) : null };
    }
    const cal = S.cal;
    if (!cal.day || cal.day.slice(0, 7) !== cal.y + '-' + pad(cal.m + 1)) cal.day = monthDays(cal.y, cal.m)[0] || null;

    const shift = n => {
      const d = new Date(cal.y, cal.m + n, 1);
      S.cal = { y: d.getFullYear(), m: d.getMonth(), day: null };
      SL.render();
    };

    const first = new Date(cal.y, cal.m, 1);
    const lead = (first.getDay() + 6) % 7;
    const total = new Date(cal.y, cal.m + 1, 0).getDate();
    const now = new Date();
    const todayKey = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());

    const cells = [];
    for (let i = 0; i < lead; i++) cells.push(h('div', { class: 'cal-day blank', 'aria-hidden': 'true' }));
    for (let d = 1; d <= total; d++) {
      const key = cal.y + '-' + pad(cal.m + 1) + '-' + pad(d);
      const list = byDay[key];
      const isToday = key === todayKey;
      const num = h('span', { class: 'n num' + (isToday ? ' today' : '') }, d);
      if (!list) { cells.push(h('div', { class: 'cal-day' }, num)); continue; }
      const divs = Array.from(new Set(list.map(m => m.division)));
      cells.push(h('button', {
        type: 'button', class: 'cal-day has' + (cal.day === key ? ' sel' : ''), 'data-key': 'day-' + d,
        'aria-pressed': String(cal.day === key), 'aria-label': d + ', ' + list.length + ' partidos',
        onclick: () => { cal.day = key; SL.render(); }
      }, num, h('span', { class: 'cal-dots' }, divs.map(id => h('i', { style: '--dc:' + D.divById[id].color })))));
    }

    const dayList = cal.day ? byDay[cal.day] || [] : [];
    const panel = h('section', { class: 'block' },
      h('h2', { class: 'block-title' }, cal.day ? SL.fmtDay(SL.parseDT(cal.day)) : 'Sin partidos este mes',
        cal.day ? h('small', null, dayList.length + ' partidos') : null),
      dayList.length
        ? h('div', { class: 'match-list' }, dayList.map(m => ui.matchRow(m, { showDivision: true })))
        : ui.empty('Elige un día marcado en el calendario para ver sus partidos.'));

    return h('div', { class: 'wrap view' },
      ui.head('Temporada', 'Calendario', 'Los días con partidos están marcados con el color de cada división.'),
      ui.divisionTabs({ all: true, value: sel, onChange: id => { S.calDivision = id; S.cal = null; SL.render(); } }),
      h('section', { class: 'panel cal' },
        h('div', { class: 'cal-head' },
          h('button', { type: 'button', class: 'btn btn-icon', 'data-key': 'cal-prev', 'aria-label': 'Mes anterior', onclick: () => shift(-1) }, '‹'),
          h('h2', { class: 'cal-month' }, SL.fmtMonth(first)),
          h('button', { type: 'button', class: 'btn btn-icon', 'data-key': 'cal-next', 'aria-label': 'Mes siguiente', onclick: () => shift(1) }, '›')),
        h('div', { class: 'cal-grid' }, DOW.map(d => h('div', { class: 'cal-dow' }, d)), cells)),
      panel);
  });
})();
