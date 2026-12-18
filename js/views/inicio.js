/* VISTA: Inicio */
(function () {
  'use strict';
  const SL = window.SL, h = SL.h, ui = SL.ui;

  SL.registerView('inicio', function () {
    const D = SL.data, L = D.config.league;
    const live = D.matches.filter(m => m.status === 'directo').sort(SL.byTime);
    const next = D.matches.filter(m => m.status === 'programado').sort(SL.byTime).slice(0, 6);
    const played = D.matches.filter(m => m.status === 'finalizado').length;
    const players = D.teams.reduce((n, t) => n + t.players.length, 0);
    const stat = (v, label) => h('div', null, h('dt', null, label), h('dd', { class: 'num' }, v));

    const hero = h('section', { class: 'hero' },
      h('div', { class: 'wrap hero-grid' },
        h('div', { class: 'hero-emblem' },
          h('img', { src: 'img/logo.webp', alt: 'Logotipo de ' + L.name, width: 640, height: 640 })),
        h('div', { class: 'hero-copy' },
          h('p', { class: 'eyebrow' }, 'Liga de eSports · ' + L.game),
          h('h1', { class: 'hero-title' }, L.name),
          h('p', { class: 'hero-sub' }, L.season + ' · ' + D.teams.length + ' equipos en ' + D.divisions.length + ' divisiones'),
          h('div', { class: 'hero-actions' },
            h('a', { class: 'btn btn-primary', href: '#clasificacion' }, 'Ver clasificación'),
            h('a', { class: 'btn', href: '#directo' }, live.length ? 'Ver en directo' : 'Emisiones')),
          h('dl', { class: 'hero-stats' },
            stat(D.teams.length, 'Equipos'), stat(players, 'Jugadores'), stat(played, 'Partidos jugados')))));

    const liveStrip = live.length ? h('section', { class: 'panel live-strip' },
      h('header', { class: 'panel-head' },
        h('h2', { class: 'panel-title' }, ui.liveBadge(), 'Jugándose ahora'),
        h('a', { class: 'link', href: '#directo' }, 'Ir al directo')),
      h('div', { class: 'match-list' }, live.map(m => ui.matchRow(m, { showDivision: true })))) : null;

    const nextPanel = h('section', { class: 'panel' },
      h('header', { class: 'panel-head' },
        h('h2', { class: 'panel-title' }, 'Próximos partidos'),
        h('a', { class: 'link', href: '#jornadas' }, 'Todas las jornadas')),
      next.length
        ? h('div', { class: 'match-list' }, next.map(m => ui.matchRow(m, { showDate: true, showDivision: true })))
        : ui.empty('No hay partidos programados.'));

    const leaders = D.divisions.map(div => h('section', { class: 'panel mini', style: '--dc:' + div.color },
      h('header', { class: 'panel-head' },
        h('h2', { class: 'panel-title' }, ui.divisionLabel(div)),
        h('a', {
          class: 'link', href: '#clasificacion',
          onclick: () => { SL.state.division = div.id; SL.store.set('sl-division', div.id); }
        }, 'Clasificación')),
      h('ol', { class: 'mini-list' }, SL.standings(div.id).slice(0, 3).map(r =>
        h('li', null,
          h('span', { class: 'num mini-pos' }, r.pos),
          ui.crest(r.team, 28),
          h('span', { class: 'mini-name' }, r.team.name),
          h('span', { class: 'num mini-pts' }, r.pts + ' pts'))))));

    return [
      hero,
      h('div', { class: 'wrap view home' },
        liveStrip,
        h('div', { class: 'home-grid' }, nextPanel, h('div', { class: 'home-side' }, leaders)))
    ];
  });
})();
