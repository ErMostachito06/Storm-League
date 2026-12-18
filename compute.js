/* CÁLCULOS: todo lo que se deriva de los datos (clasificación, estadísticas). Nada se escribe a mano. */
(function () {
  'use strict';
  const SL = window.SL;

  /* Clasificación de una división a partir de los partidos con status "finalizado". */
  SL.standings = function (divId) {
    const D = SL.data;
    const pts = D.config.points || { win: 3, loss: 0 };
    const rows = new Map(D.teams.filter(t => t.division === divId).map(t =>
      [t.id, { team: t, pj: 0, w: 0, l: 0, gf: 0, ga: 0, pts: 0, form: [] }]));

    D.matches
      .filter(m => m.division === divId && m.status === 'finalizado' && m.score)
      .sort(SL.byTime)
      .forEach(m => {
        const hr = rows.get(m.home), ar = rows.get(m.away);
        if (!hr || !ar) return;
        const hs = m.score[0], as = m.score[1];
        if (hs === as) return; // en Rocket League no hay empates
        hr.pj++; ar.pj++;
        hr.gf += hs; hr.ga += as; ar.gf += as; ar.ga += hs;
        const win = hs > as ? hr : ar, lose = hs > as ? ar : hr;
        win.w++; lose.l++;
        win.pts += pts.win; lose.pts += pts.loss || 0;
        win.form.push('V'); lose.form.push('D');
      });

    const arr = Array.from(rows.values());
    arr.forEach(r => { r.dif = r.gf - r.ga; r.form = r.form.slice(-5); });
    arr.sort((a, b) => b.pts - a.pts || b.dif - a.dif || b.gf - a.gf || a.team.name.localeCompare(b.team.name, 'es'));
    arr.forEach((r, i) => { r.pos = i + 1; });
    return arr;
  };

  /* Una fila por jugador con sus estadísticas de data/stats.json (divId = null para todas las divisiones). */
  SL.playerRows = function (divId) {
    const D = SL.data, rows = [];
    D.teams.forEach(t => {
      if (divId && t.division !== divId) return;
      t.players.forEach(p => {
        const s = D.stats[p.id] || {};
        rows.push({ player: p, team: t, pj: s.pj || 0, goals: s.goals || 0, assists: s.assists || 0, saves: s.saves || 0, shots: s.shots || 0 });
      });
    });
    return rows;
  };

  SL.totalJornadas = function (divId) {
    return SL.data.matches.filter(m => m.division === divId).reduce((n, m) => Math.max(n, m.jornada), 0);
  };
})();
