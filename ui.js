/* COMPONENTES COMPARTIDOS: escudos, pestañas de división, fila de partido… Las vistas solo los combinan. */
(function () {
  'use strict';
  const SL = window.SL, h = SL.h;
  const ui = (SL.ui = {});

  const lum = hex => {
    const n = parseInt(hex.slice(1), 16);
    return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  };

  /* Escudo: usa team.logo si existe; si no, dibuja uno con la sigla y el color del equipo. */
  ui.crest = function (team, size) {
    size = size || 36;
    if (team.logo) return h('img', { class: 'crest-img', src: team.logo, alt: '', width: size, height: size });
    return h('span', {
      class: 'crest', 'aria-hidden': 'true',
      style: '--s:' + size + 'px;--c:' + team.color + ';--ct:' + (lum(team.color) > 0.6 ? '#15101c' : '#ffffff')
    }, team.tag);
  };

  ui.currentDivision = function () {
    const D = SL.data;
    return D.divById[SL.state.division] || D.divisions[0];
  };

  ui.divisionLabel = function (div) {
    return h('span', { class: 'div-label', style: '--dc:' + div.color },
      h('span', { class: 'dot' }), h('span', null, div.name));
  };

  /* Pestañas de división. o = { value, all, onChange } */
  ui.divisionTabs = function (o) {
    const items = (o.all ? [{ id: 'all', name: 'Todas' }] : []).concat(SL.data.divisions);
    return h('div', { class: 'tabs', role: 'group', 'aria-label': 'División' },
      items.map(d => h('button', {
        type: 'button', class: 'tab', style: d.color ? '--dc:' + d.color : null,
        'aria-pressed': String(o.value === d.id), 'data-key': 'tab-' + d.id,
        onclick: () => o.onChange(d.id)
      },
        d.color ? h('span', { class: 'dot' }) : null,
        h('span', null, d.name),
        d.tier ? h('small', null, d.tier.replace(' División', '')) : null)));
  };

  ui.head = function (eyebrow, title, desc) {
    return h('header', { class: 'view-head' },
      h('p', { class: 'eyebrow' }, eyebrow),
      h('h1', { class: 'view-title' }, title),
      desc ? h('p', { class: 'view-desc' }, desc) : null);
  };

  ui.liveBadge = () => h('span', { class: 'live-badge' }, 'En directo');

  ui.form = function (arr) {
    return h('span', { class: 'form', 'aria-label': 'Últimos resultados' },
      arr.map(r => h('i', { class: r }, r)));
  };

  ui.empty = msg => h('p', { class: 'empty' }, msg);

  ui.external = function (url, label, cls) {
    return h('a', { class: cls || 'btn', href: url, target: '_blank', rel: 'noopener noreferrer' }, label);
  };

  /* Fila de partido. opts = { showDate, showDivision } */
  ui.matchRow = function (m, opts) {
    opts = opts || {};
    const D = SL.data;
    const home = D.teamById[m.home], away = D.teamById[m.away], div = D.divById[m.division];
    const dt = SL.parseDT(m.datetime);
    const fin = m.status === 'finalizado', live = m.status === 'directo';
    const hasScore = (fin || live) && m.score;
    const hw = fin && m.score[0] > m.score[1], aw = fin && m.score[1] > m.score[0];

    return h('article', { class: 'match' + (live ? ' is-live' : ''), style: '--dc:' + div.color },
      h('div', { class: 'match-when' },
        opts.showDate ? h('span', { class: 'match-date' }, SL.fmtDay(dt)) : null,
        h('span', { class: 'match-time num' }, SL.fmtTime(dt)),
        opts.showDivision ? h('span', { class: 'chip' }, div.name + ' · J' + m.jornada) : null),
      h('div', { class: 'match-team home' + (hw ? ' win' : '') },
        h('span', { class: 'match-name' }, home.name), ui.crest(home, 34)),
      h('div', { class: 'match-score num' }, hasScore
        ? [h('b', { class: fin && !hw ? 'lose' : null }, m.score[0]), h('i', null, '–'), h('b', { class: fin && !aw ? 'lose' : null }, m.score[1])]
        : h('span', { class: 'vs' }, 'VS')),
      h('div', { class: 'match-team away' + (aw ? ' win' : '') },
        ui.crest(away, 34), h('span', { class: 'match-name' }, away.name)),
      h('div', { class: 'match-status' }, live ? ui.liveBadge() : fin ? 'Final' : 'Programado'));
  };
})();
