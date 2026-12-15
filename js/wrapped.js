/* =================================================================
   LA BUENÍSIMA WRAPPED · resumen de temporada estilo Spotify Wrapped
   - Uno privado por equipo (cada manager abre el suyo con su link)
   - Uno de toda la liga
   - Bloqueado hasta LB_CONFIG.wrappedUnlock (2 días después de la final)
   - Música: una canción de YouTube por tarjeta (reproductor visible)
   ================================================================= */
(function () {
  const LB = window.LB, UI = LB.ui, CFG = window.LB_CONFIG;
  const { esc, f1, pct, rec } = UI;
  const W = (LB.wrapped = {});
  const T = (D, r) => esc(UI.tName(D, r));
  const N = (D, r) => esc(UI.oName(D, r));
  const P = (D, p) => esc(D.players[p] ? D.players[p].name : p);
  const fmt = (n) => Math.round(n).toLocaleString("es-MX");
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  /* Paletas por tarjeta: fondo, texto, acento */
  const PAL = {
    forest: { bg: "#0F3D2E", fg: "#F4F1E8", ac: "#C8F169" },
    lime: { bg: "#C8F169", fg: "#0F2A20", ac: "#0F3D2E" },
    navy: { bg: "#1E2E6B", fg: "#F4F1E8", ac: "#FF8BA7" },
    coral: { bg: "#FF5A36", fg: "#1A0F0A", ac: "#FFE3C2" },
    cream: { bg: "#F6E7CB", fg: "#2A1A10", ac: "#E4572E" },
    purple: { bg: "#5B2A86", fg: "#F4F1E8", ac: "#7CF2C2" },
    black: { bg: "#121212", fg: "#F4F1E8", ac: "#C8F169" },
    mustard: { bg: "#F2B33D", fg: "#1A1206", ac: "#6B3E26" },
    blue: { bg: "#2F6CA8", fg: "#F4F1E8", ac: "#FFD166" },
    cafe: { bg: "#6B3E26", fg: "#F6E7CB", ac: "#F2B33D" },
    pink: { bg: "#FF8BA7", fg: "#1E1030", ac: "#1E2E6B" },
    mint: { bg: "#7CF2C2", fg: "#0E2A24", ac: "#5B2A86" },
  };
  const POSC = { QB: "#E4572E", RB: "#2BB673", WR: "#3E7CB1", TE: "#F2B33D", K: "#8E8D8A", DEF: "#5B2A86" };

  /* Música: YouTube solo en los momentos clave (ids), beats originales en el resto (beat).
     Se puede cambiar en config.js con wrappedSongs */
  const BEAT_A = "Beat original · La Buenísima";
  const SONGS = Object.assign({
    portada: { t: "Sirius", a: "The Alan Parsons Project", ids: ["UywKZcH_Wk0", "E_NNCNDYEpU"], s: 0 },
    personalidad: { t: "Who Are You", a: "The Who", ids: ["PNbBDrceCy8", "LYb_nqU_43w"], s: 0 },
    campeon: { t: "We Are the Champions", a: "Queen", ids: ["04854XqcfCY", "62v4y43D-3k"], s: 0 },
    cierre: { t: "Good Riddance (Time of Your Life)", a: "Green Day", ids: ["CnQ8N1KacJc", "zwEyuzaNUTA"], s: 0 },
    liga: { t: "Seven Nation Army", a: "The White Stripes", ids: ["0J2QdDbelmY"], s: 0 },
    numeros: { t: "Modo Bestia", a: BEAT_A, beat: "hype" },
    montana: { t: "Subidas y Bajadas", a: BEAT_A, beat: "rusa" },
    adivina: { t: "Cuenta Regresiva", a: BEAT_A, beat: "suspense" },
    vsliga: { t: "Tú contra Todos", a: BEAT_A, beat: "battle" },
    mvp: { t: "Salón de la Fama", a: BEAT_A, beat: "epic" },
    fiel: { t: "Siempre Titular", a: BEAT_A, beat: "chill" },
    ladrillo: { t: "Ladrillazo", a: BEAT_A, beat: "ladrillo" },
    banca: { t: "La Banca Llora", a: BEAT_A, beat: "sad" },
    movidas: { t: "Wall Street", a: BEAT_A, beat: "funk" },
    versus: { t: "Némesis", a: BEAT_A, beat: "battle" },
    suerte: { t: "Casino", a: BEAT_A, beat: "lounge" },
    resumen: { t: "Otra Temporada", a: BEAT_A, beat: "hype" },
    carrera: { t: "Sprint Final", a: BEAT_A, beat: "sprint" },
    partido: { t: "Final de Infarto", a: BEAT_A, beat: "battle" },
    robo: { t: "Robo a Mano Armada", a: BEAT_A, beat: "funk" },
    personalidades: { t: "Quién es Quién", a: BEAT_A, beat: "lounge" },
  }, CFG.wrappedSongs || {});
  W.SONGS = SONGS;

  W.unlockAt = () => new Date(CFG.wrappedUnlock || "2027-01-06T00:00:00-06:00");
  W.isOpen = () => Date.now() >= W.unlockAt().getTime();
  W.codeFor = (D, rid) => { const own = D.teams[rid].owner; const m = CFG.wrappedCodes || {}; return Object.keys(m).find((c) => (m[c] || "").toLowerCase() === (own || "").toLowerCase()); };
  W.ridForCode = (D, code) => { const own = (CFG.wrappedCodes || {})[code]; if (!own) return null; return D.rids.find((r) => D.teams[r].owners.some((o) => o.toLowerCase() === own.toLowerCase())) || null; };

  /* ---------------- datos ---------------- */
  /* ---------------- datos ---------------- */
  function weeksOf(D, r) { return D.playedWeeks.filter((w) => D.tw[r][w]).map((w) => D.tw[r][w]); }
  function startersPts(D, r) {
    const by = {}, wk = {};
    D.playedWeeks.forEach((w) => { const e = D.weeks[w][r]; if (!e) return; e.starters.forEach((p, i) => { by[p] = (by[p] || 0) + (e.sp[i] || 0); wk[p] = (wk[p] || 0) + 1; }); });
    return { by, wk };
  }
  function personalities(D) {
    if (D._pers) return D._pers;
    const st = D.standings, get = (r) => st.find((x) => x.rid === r) || {};
    const ms = D.moveStats;
    const sdOf = (r) => LB.util.sd(weeksOf(D, r).map((x) => x.pf));
    const types = [
      { k: "cirujano", name: "El Cirujano", line: "Nunca dejas un punto en la mesa.", v: (r) => get(r).eff },
      { k: "alquimista", name: "El Alquimista", line: "Conviertes basura del waiver en oro.", v: (r) => ms[r].waiverStart },
      { k: "lobo", name: "El Lobo de Wall Street", line: "Cada trade tuyo es un atraco legal.", v: (r) => (ms[r].trades ? ms[r].tradeNet : -1e9) },
      { k: "ratero", name: "El Ratero", line: "Vives en el waiver. Tu familia te extraña.", v: (r) => ms[r].moves },
      { k: "monje", name: "El Monje", line: "Draft y a rezar. Cero estrés.", v: (r) => -ms[r].moves - ms[r].trades * 3 },
      { k: "bendecido", name: "El Bendecido", line: "Ganas sin saber cómo, y no pides perdón.", v: (r) => get(r).luck },
      { k: "salado", name: "El Salado", line: "Jugaste para más. El calendario te odia.", v: (r) => -get(r).luck },
      { k: "rusa", name: "La Montaña Rusa", line: "Contigo nunca se sabe: 160 o 70.", v: (r) => sdOf(r) },
      { k: "suizo", name: "El Reloj Suizo", line: "Siempre igual. Aburrido, pero efectivo.", v: (r) => -sdOf(r) },
      { k: "bancas", name: "El Coleccionista de Bancas", line: "Tu banca jugaría playoffs.", v: (r) => get(r).max - get(r).pf },
    ];
    const pairs = [];
    types.forEach((t) => {
      const vals = D.rids.map((r) => t.v(r)).filter((x) => x > -1e8);
      const m = LB.util.avg(vals), s = LB.util.sd(vals) || 1;
      D.rids.forEach((r) => { const v = t.v(r); if (v > -1e8) pairs.push({ t, r, z: (v - m) / s }); });
    });
    pairs.sort((a, b) => b.z - a.z);
    const out = {}, usedT = new Set();
    for (const p of pairs) { if (out[p.r] || usedT.has(p.t.k)) continue; out[p.r] = p.t; usedT.add(p.t.k); }
    D.rids.forEach((r) => { if (!out[r]) out[r] = types.find((t) => !usedT.has(t.k)) || types[0]; });
    D._pers = out;
    return out;
  }
  W.teamData = function (D, r) {
    const st = D.standings.find((x) => x.rid === r) || {};
    const ws = weeksOf(D, r);
    const best = ws.slice().sort((a, b) => b.pf - a.pf)[0], worst = ws.slice().sort((a, b) => a.pf - b.pf)[0];
    const allPf = []; D.rids.forEach((x) => weeksOf(D, x).forEach((t) => allPf.push(t.pf))); allPf.sort((a, b) => b - a);
    const bestRankAll = best ? allPf.indexOf(best.pf) + 1 : null;
    const { by, wk } = startersPts(D, r);
    const total = Object.values(by).reduce((s, x) => s + x, 0) || 1;
    const mvp = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
    const loyalList = Object.entries(wk).sort((a, b) => b[1] - a[1] || by[b[0]] - by[a[0]]);
    const loyal = loyalList.find((x) => !mvp || x[0] !== mvp[0] || x[1] < loyalList[0][1]) && loyalList[0][0] === (mvp && mvp[0]) && loyalList[1] && loyalList[1][1] === loyalList[0][1] ? loyalList[1] : loyalList[0];
    const worstStarter = (w) => { const e = D.weeks[w.w][r]; return e.starters.map((p, i) => ({ p, pts: e.sp[i] || 0 })).sort((a, b) => a.pts - b.pts)[0]; };
    const bestStarter = (w) => { const e = D.weeks[w.w][r]; return e.starters.map((p, i) => ({ p, pts: e.sp[i] || 0 })).sort((a, b) => b.pts - a.pts)[0]; };
    const bench = ws.reduce((s, x) => s + (x.max - x.pf), 0);
    const benchLoss = ws.filter((x) => x.res === "L" && x.max > (x.pa || 0)).sort((a, b) => (b.max - b.pf) - (a.max - a.pf))[0];
    const pick = D.pickups.filter((p) => p.rid === r).sort((a, b) => b.start - a.start)[0];
    let trade = null;
    D.trades.forEach((t) => { if (t.sides.length !== 2 || !t.rids.includes(r)) return; const me = t.sides.find((s) => s.rid === r), ot = t.sides.find((s) => s.rid !== r); const n = me.startPts - ot.startPts; if (!trade || n > trade.n) trade = { n, me, ot, w: t.week }; });
    const gift = D.drops.filter((d) => d.rid === r && d.to).sort((a, b) => b.gave - a.gave)[0];
    const bestMove = trade && (!pick || trade.n > pick.start) ? { kind: "trade", v: trade.n, txt: `El trade de la semana ${trade.w} con ${T(D, trade.ot.rid)}`, sub: `Te trajo a ${trade.me.gets.map((g) => P(D, g.pid)).join(" y ")}` } : pick ? { kind: "pick", v: pick.start, txt: `Levantar a ${P(D, pick.pid)} del waiver`, sub: `Semana ${pick.week}` } : null;
    // rivales
    const vs = {};
    ws.forEach((x) => { if (x.opp == null) return; const v = (vs[x.opp] = vs[x.opp] || { r: x.opp, W: 0, L: 0, diff: 0 }); if (x.res === "W") v.W++; else if (x.res === "L") v.L++; v.diff += x.pf - (x.pa || 0); });
    const vl = Object.values(vs);
    const nemesis = vl.slice().sort((a, b) => b.L - a.L || a.diff - b.diff)[0];
    const victim = vl.slice().sort((a, b) => b.W - a.W || b.diff - a.diff)[0];
    const rivals = vl.filter((v) => UI.rivals(D, r, v.r)).map((v) => ({ ...v, name: UI.rivals(D, r, v.r) }));
    // montaña rusa
    const ranks = D.regWeeksPlayed.map((w) => ({ w, rank: (D.standingsAt(w).find((x) => x.rid === r) || {}).rank }));
    const low = ranks.slice().sort((a, b) => b.rank - a.rank || a.w - b.w)[0], high = ranks.slice().sort((a, b) => a.rank - b.rank || a.w - b.w)[0];
    // óscars (datos) donde va primero
    const oscars = [];
    try { (window.LB_AWARDS.categories || []).filter((k) => k.type === "data").forEach((k) => { const L = LB.awards._metric && LB.awards._metric(k.metric, D); if (L && L[0] && L[0].rid === r) oscars.push(k.name); }); } catch (e) {}
    const final = D.bracket && D.bracket.length ? D.bracket.filter((m) => m.r === Math.max(...D.bracket.map((x) => x.r)) && m.p === 1)[0] : null;
    return { r, st, ws, best, worst, bestRankAll, mvp, mvpShare: mvp ? mvp[1] / total : 0, loyal, bench, benchLoss, bestMove, gift, nemesis, victim, rivals, ranks, low, high, pers: personalities(D)[r], worstStarter, bestStarter, oscars, champ: final && final.w === r, runner: final && final.l === r };
  };

  /* datos extra para gráficas */
  W.extra = function (D, r, X) {
    const avgWk = {};
    D.playedWeeks.forEach((w) => { const v = D.rids.map((x) => D.tw[x][w] && D.tw[x][w].pf).filter((x) => x != null); avgWk[w] = LB.util.avg(v); });
    let mvpInfo = null;
    if (X.mvp) {
      const p = X.mvp[0]; let wk = 0, bestG = 0, bestW = null;
      D.playedWeeks.forEach((w) => { const e = D.weeks[w][r]; if (!e) return; const i = e.starters.indexOf(p); if (i < 0) return; wk++; const v = e.sp[i] || 0; if (v > bestG) { bestG = v; bestW = w; } });
      mvpInfo = { p, pts: X.mvp[1], wk, bestG, bestW, share: X.mvpShare };
    }
    const st = (x) => D.standings.find((s) => s.rid === x) || {};
    const ms = D.moveStats;
    const metric = (label, f, hi, fmtv) => {
      const vals = D.rids.map((x) => ({ r: x, v: f(x) }));
      const sorted = vals.slice().sort((a, b) => (hi ? b.v - a.v : a.v - b.v));
      return { label, vals, rank: sorted.findIndex((x) => x.r === r) + 1, me: f(r), fmtv, hi };
    };
    const vs = [
      metric("Puntos a favor", (x) => st(x).pf || 0, true, (v) => fmt(v)),
      metric("Alineaciones (% del máximo)", (x) => st(x).eff || 0, true, (v) => pct(v)),
      metric("Movidas en el waiver", (x) => ms[x].moves || 0, true, (v) => fmt(v)),
      metric("Puntos en contra", (x) => st(x).pa || 0, false, (v) => fmt(v)),
    ];
    return { avgWk, mvpInfo, vs };
  };

  /* ---------------- datos para las dinámicas 2026 ---------------- */
  const zMap = (D, f) => { const v = D.rids.map(f), m = LB.util.avg(v), s = LB.util.sd(v) || 1; const o = {}; D.rids.forEach((r, i) => (o[r] = (v[i] - m) / s)); return o; };
  // Reparte etiquetas sin repetir: cada equipo recibe la que más le queda (z más alta)
  function assign(D, types) {
    const pairs = [];
    types.forEach((t) => { const z = zMap(D, t.v); D.rids.forEach((r) => pairs.push({ t, r, z: z[r] })); });
    pairs.sort((a, b) => b.z - a.z);
    const out = {}, used = new Set();
    for (const p of pairs) { if (out[p.r] || used.has(p.t.k)) continue; out[p.r] = p.t; used.add(p.t.k); }
    D.rids.forEach((r) => { if (!out[r]) out[r] = types.find((t) => !used.has(t.k)) || types[0]; });
    return out;
  }
  function features(D) {
    if (D._feat) return D._feat;
    const st = (r) => D.standings.find((s) => s.rid === r) || {};
    const f = {};
    D.rids.forEach((r) => {
      const ws = weeksOf(D, r), pos = { QB: 0, RB: 0, WR: 0, TE: 0, K: 0, DEF: 0 };
      let tot = 0;
      D.playedWeeks.forEach((w) => { const e = D.weeks[w][r]; if (!e) return; e.starters.forEach((p, i) => { const pl = D.players[p]; const k = pl && pos[pl.pos] != null ? pl.pos : null; const v = e.sp[i] || 0; tot += v; if (k) pos[k] += v; }); });
      const s = st(r), ms = D.moveStats[r] || {};
      f[r] = { pos, tot: tot || 1, moves: ms.moves || 0, trades: ms.trades || 0, waiver: ms.waiverStart || 0, tradeNet: ms.tradeNet || 0, ppg: s.ppg || 0, sd: LB.util.sd(ws.map((x) => x.pf)), bench: ws.reduce((a, x) => a + (x.max - x.pf), 0), eff: s.eff || 0, luck: s.luck || 0, wins: s.W || 0, pf: s.pf || 0, pa: s.pa || 0 };
    });
    return (D._feat = f);
  }
  const BOOKS = [
    { k: "waivers", t: "Cien años de waivers", sub: (F) => `${F.moves} movidas y contando`, v: (F) => F.moves },
    { k: "trade", t: "El amor en los tiempos del trade", sub: (F) => `${F.trades} trade${F.trades === 1 ? "" : "s"}, cero arrepentimientos`, v: (F) => F.trades },
    { k: "abajo", t: "Los de abajo (de la banca)", sub: (F) => `${fmt(F.bench)} puntos que nunca jugaron`, v: (F) => F.bench },
    { k: "laberinto", t: "El laberinto de la mala suerte", sub: () => "Una novela sobre el calendario", v: (F) => -F.luck },
    { k: "cronica", t: "Crónica de una eliminación anunciada", sub: (F) => `${F.wins} victorias no alcanzaron`, v: (F) => -F.wins },
    { k: "agua", t: "Como agua para campeonato", sub: (F) => `${F.wins} victorias y contando`, v: (F) => F.wins },
    { k: "montana", t: "La montaña mágica", sub: () => "Subidas, bajadas y vértigo semanal", v: (F) => F.sd },
    { k: "coronel", t: "El coronel no tiene quien le gane", sub: (F) => `Alineaciones al ${pct(F.eff)} del máximo`, v: (F) => F.eff },
    { k: "suerte", t: "La suerte está echada", sub: () => "Ganó más de lo que merecía", v: (F) => F.luck },
    { k: "miserables", t: "Los miserables", sub: (F) => `${fmt(F.pf)} puntos y aun así sufrió`, v: (F) => F.pf / 100 - F.wins },
  ];
  const PLACES = [
    { k: "palco", t: "Un palco VIP en el estadio", line: "Desde arriba se ve todo, y casi siempre ganando.", v: (F) => F.wins + F.ppg / 20 },
    { k: "banca", t: "La banca helada del estadio", line: "Tus mejores puntos vieron todo desde la banca.", v: (F) => F.bench },
    { k: "casino", t: "Un casino en Las Vegas", line: "La casa siempre gana. Esta vez, la casa eras tú.", v: (F) => F.luck },
    { k: "tortillas", t: "La fila de las tortillas a las 2 de la tarde", line: "Esperaste tu turno toda la temporada. No llegó.", v: (F) => -F.luck },
    { k: "tianguis", t: "El tianguis del domingo", line: "Compras, vendes, regateas. Nadie mueve más mercancía.", v: (F) => F.moves + F.trades * 3 },
    { k: "asada", t: "Una carne asada en el Ajusco", line: "Sin prisas, sin waivers, con la cerveza en la mano.", v: (F) => -(F.moves + F.trades * 3) },
    { k: "metro", t: "El Metro en hora pico", line: "Empujones, sorpresas y nunca sabes dónde bajas.", v: (F) => F.sd },
    { k: "estacionamiento", t: "El último cajón del estacionamiento", line: "Llegaste tarde a la fiesta, pero llegaste.", v: (F) => -F.wins },
    { k: "sillon", t: "Un sillón reclinable con control remoto", line: "Todo bajo control: alineación perfecta, cero estrés.", v: (F) => F.eff },
  ];
  W.more = function (D, r, X) {
    const F = features(D), me = F[r];
    // posiciones (para el ticket)
    const byPos = Object.entries(me.pos).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
    // top 5 jugadores (sobre de cromos)
    const { by, wk } = startersPts(D, r);
    const top5 = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([p, pts]) => {
      let best = 0, bw = null; D.playedWeeks.forEach((w) => { const e = D.weeks[w][r]; if (!e) return; const i = e.starters.indexOf(p); if (i >= 0 && (e.sp[i] || 0) > best) { best = e.sp[i] || 0; bw = w; } });
      return { p, pts, wk: wk[p], best, bw };
    });
    // gemelo: distancia entre perfiles (todo en z)
    const keys = [(x) => x.moves, (x) => x.trades, (x) => x.ppg, (x) => x.sd, (x) => x.pos.QB / x.tot, (x) => x.pos.RB / x.tot, (x) => x.pos.WR / x.tot, (x) => x.pos.TE / x.tot, (x) => x.bench / x.tot, (x) => x.eff];
    const Z = keys.map((k) => zMap(D, (x) => k(F[x])));
    let twin = null;
    D.rids.forEach((o) => { if (o === r) return; const d = Math.sqrt(Z.reduce((s, z) => s + (z[r] - z[o]) ** 2, 0) / Z.length); if (!twin || d < twin.d) twin = { r: o, d }; });
    if (twin) {
      twin.pct = Math.round(clamp(100 - twin.d * 28, 51, 99));
      const zt = (k) => Z[k][twin.r], zm = (k) => Z[k][r];
      const tr = [];
      const both = (k, hi, lo) => { if (zm(k) > 0.35 && zt(k) > 0.35 && hi) tr.push(hi); else if (zm(k) < -0.35 && zt(k) < -0.35 && lo) tr.push(lo); };
      both(0, "Los dos viven en el waiver", "Ninguno de los dos toca el waiver");
      both(1, "Los dos hacen trades sin miedo", "Los dos odian los trades");
      both(2, "Los dos anotan como locos", "A los dos les costó anotar");
      both(3, "Los dos son montaña rusa", "Los dos son reloj suizo");
      both(5, "Los dos dependen de sus corredores", null);
      both(6, "Los dos viven de sus receptores", null);
      both(4, "Los dos le apuestan al QB", null);
      both(8, "Los dos coleccionan puntos en la banca", "Los dos alinean perfecto");
      if (!tr.length) tr.push("Mismo estilo, distinto destino");
      twin.traits = tr.slice(0, 3);
      const tb = startersPts(D, twin.r).by, tm = Object.entries(tb).sort((a, b) => b[1] - a[1])[0];
      twin.fav = tm ? tm[0] : null;
    }
    // libro y lugar (sin repetir en la liga)
    const book = (D._books = D._books || assign(D, BOOKS.map((b) => ({ ...b, v: (x) => b.v(F[x]) }))))[r];
    const place = (D._places = D._places || assign(D, PLACES.map((b) => ({ ...b, v: (x) => b.v(F[x]) }))))[r];
    // máquina del tiempo
    const drafted = D.draft.filter((p) => p.rid === r).sort((a, b) => a.pick - b.pick);
    const roster = D.teams[r].roster || [];
    const survivors = drafted.filter((p) => roster.includes(p.pid));
    const origin = (pid) => {
      const d = drafted.find((x) => x.pid === pid); if (d) return `R${d.round}`;
      const t = D.trades.find((t) => t.sides.some((s) => s.rid === r && s.gets.some((g) => g.pid === pid))); if (t) return `Trade`;
      const pk = D.pickups.filter((p) => p.rid === r && p.pid === pid).sort((a, b) => b.week - a.week)[0]; if (pk) return `Waiver`;
      return "Libre";
    };
    const now = roster.slice().sort((a, b) => (by[b] || 0) - (by[a] || 0) || (D.ppg(b) || 0) - (D.ppg(a) || 0)).slice(0, 8).map((p) => ({ p, from: origin(p), drafted: drafted.some((d) => d.pid === p) }));
    // edad de los titulares (si Sleeper la da)
    let age = null;
    const refDate = new Date(`${Number(D.season) + 1}-01-06T00:00:00-06:00`);
    const ageOf = (p) => { const pl = D.players[p]; if (!pl) return null; if (pl.birth) return (refDate - new Date(pl.birth)) / (365.25 * 864e5); return pl.age || null; };
    const teamAge = (x) => { let s = 0, n = 0; D.playedWeeks.forEach((w) => { const e = D.weeks[w][x]; if (!e) return; e.starters.forEach((p) => { const pl = D.players[p]; if (pl && pl.pos === "DEF") return; const a = ageOf(p); if (a) { s += a; n++; } }); }); return n > 20 ? s / n : null; };
    const ages = D.rids.map((x) => ({ r: x, a: teamAge(x) })).filter((x) => x.a);
    if (ages.length >= Math.min(6, D.rids.length) && ages.find((x) => x.r === r)) {
      const mine = ages.find((x) => x.r === r).a;
      const sorted = ages.slice().sort((a, b) => a.a - b.a);
      const sp = Object.keys(by).filter((p) => ageOf(p) && D.players[p].pos !== "DEF").map((p) => ({ p, a: ageOf(p), n: wk[p] })).filter((x) => x.n >= 2);
      age = { mine, rank: sorted.findIndex((x) => x.r === r) + 1, n: sorted.length, league: LB.util.avg(ages.map((x) => x.a)), oldest: sp.slice().sort((a, b) => b.a - a.a)[0], youngest: sp.slice().sort((a, b) => a.a - b.a)[0] };
    }
    // caja de semanas: tus 3 mejores
    const crate = X.ws.slice().sort((a, b) => b.pf - a.pf).slice(0, 3).map((x) => ({ ...x, star: X.bestStarter(x) }));
    return { F: me, byPos, top5, twin, book, place, drafted, survivors, now, age, crate };
  };
  // Edades: si el catálogo de la temporada no las trae, se baja el catálogo completo una vez (se guarda 1 día)
  W.prep = async function (D) {
    if (D._agesReady) return;
    const need = new Set(); D.playedWeeks.forEach((w) => D.rids.forEach((r) => { const e = D.weeks[w][r]; if (e) e.starters.forEach((p) => need.add(p)); }));
    const missing = [...need].filter((p) => D.players[p] && !D.players[p].birth && !D.players[p].age && D.players[p].pos !== "DEF");
    if (missing.length > 10) {
      // El archivo de jugadores de Sleeper pesa ~15 MB. Convertirlo completo a objetos gasta mucha memoria
      // en iPhone (y Safari puede recargar la página). Se busca solo a los jugadores necesarios dentro del texto
      // y se guarda el resultado chiquito en el teléfono para no volver a bajarlo.
      let saved = {}; try { saved = JSON.parse(localStorage.getItem("lb-ages-v1") || "{}"); } catch (e) {}
      const apply = () => missing.forEach((p) => { if (saved[p] && D.players[p]) D.players[p].birth = saved[p]; });
      apply();
      const still = missing.filter((p) => !saved[p]);
      if (still.length > 10) {
        try {
          let txt = await LB.fetchSleeper("https://api.sleeper.app/v1/players/nfl");
          still.forEach((p) => {
            const at = txt.indexOf(`"${p}":`); if (at < 0) return;
            const chunk = txt.slice(at, at + 6000), end = chunk.slice(4).search(/,\s*"[0-9A-Z]{1,7}":\s*\{/);
            const m = (end > 0 ? chunk.slice(0, end + 4) : chunk).match(/"birth_date":\s*"(\d{4}-\d{2}-\d{2})"/);
            if (m) saved[p] = m[1];
          });
          txt = null;
          try { localStorage.setItem("lb-ages-v1", JSON.stringify(saved)); } catch (e) {}
          apply();
        } catch (e) {}
      }
    }
    D._agesReady = true;
  };

  /* =================================================================
     ESTILO 2026: negro, aura iridiscente, curvas topográficas, grano,
     un solo acento por tarjeta y títulos gigantes inclinados
     ================================================================= */
  const ACC = { coral: "#F4948C", lime: "#CCEC74", lav: "#A0A0F4", white: "#F4F1E8" };
  const AURA = ["#3DDC97", "#4C7DFF", "#FF6FB5", "#B69CFF", "#2EC4D6", "#F4948C"];
  const BG = "#0A0A0B";
  const palOf = (ac) => ({ bg: BG, fg: "#F4F1E8", ac });
  let GRAIN = "";
  function grain() {
    if (GRAIN) return GRAIN;
    try {
      const c = document.createElement("canvas"); c.width = c.height = 180; const x = c.getContext("2d"), d = x.createImageData(180, 180);
      for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 34; }
      x.putImageData(d, 0, 0); GRAIN = c.toDataURL("image/png");
    } catch (e) { GRAIN = ""; }
    return GRAIN;
  }
  function rngS(seed) { let a = seed >>> 0 || 1; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; }
  // Aura: tres manchas de color que se mueven solas, con la música y con el dedo
  function aura(seed) {
    const R = rngS(seed * 7919 + 13);
    const pick = () => AURA[Math.floor(R() * AURA.length)];
    const blob = (i) => { const x = 10 + R() * 80, y = 8 + R() * 84, s = 70 + R() * 50, c1 = pick(), c2 = pick(); return `<div class="wr-bl wr-bl${i}" style="left:${x}%;top:${y}%;width:${s}%;--d:${-R() * 8}s"><i style="background:radial-gradient(closest-side,${c1}ee,${c2}66 55%,transparent)"></i></div>`; };
    return `<div class="wr-aura">${blob(1)}${blob(2)}${blob(3)}</div>`;
  }
  // Curvas de nivel: anillos ondulados alrededor de un punto
  function topo(seed) {
    const R = rngS(seed * 104729 + 7), cx = 200 + R() * 680, cy = 300 + R() * 1300, ph = [R() * 6, R() * 6, R() * 6];
    let paths = "";
    for (let k = 0; k < 16; k++) {
      const r0 = 90 + k * 62; let d = "";
      for (let a = 0; a <= 72; a++) {
        const t = (a / 72) * Math.PI * 2;
        const rr = r0 * (1 + 0.09 * Math.sin(3 * t + ph[0] + k * 0.2) + 0.06 * Math.sin(5 * t + ph[1]) + 0.04 * Math.sin(7 * t + ph[2] - k * 0.15));
        d += `${a ? "L" : "M"}${(cx + rr * Math.cos(t)).toFixed(1)},${(cy + rr * Math.sin(t)).toFixed(1)}`;
      }
      paths += `<path d="${d}Z" />`;
    }
    return `<svg class="wr-topo" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="tg${seed}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3DDC97"/><stop offset=".35" stop-color="#4C7DFF"/><stop offset=".7" stop-color="#FF6FB5"/><stop offset="1" stop-color="#B69CFF"/></linearGradient></defs><g fill="none" stroke="url(#tg${seed})" stroke-width="2.2" opacity=".42">${paths}</g></svg>`;
  }

  // Títulos: mayúsculas pesadas, angostas e inclinadas; cada palabra entra con retraso
  function title(txt, base = 128, color) {
    const plain = String(txt).replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/g, "x");
    const longest = Math.max(...plain.split(/\s+/).map((w) => w.length), 1);
    let size = Math.min(base, Math.floor(940 / (longest * 0.5)));
    if (plain.length > 42) size = Math.min(size, 96);
    let k = 0;
    const words = String(txt).split(/(\s+)/).map((w) => (/^\s+$/.test(w) || !w ? w : `<span class="wr-w" style="--d:${k++ * 80}ms">${w}</span>`)).join("");
    return `<div class="wr-title" style="font-size:${size}px${color ? ";color:" + color : ""}">${words}</div>`;
  }
  const kick = (t) => `<div class="wr-kick">${t}</div>`;
  const big = (n, suf = "") => `<div class="wr-big"><span data-count="${typeof n === "number" ? n : ""}">${typeof n === "number" ? fmt(n) : n}</span>${suf}</div>`;
  const line = (t, cls = "") => `<div class="wr-line ${cls}">${t}</div>`;
  const tiles = (arr, cols = 3) => `<div class="wr-tiles" style="grid-template-columns:repeat(${cols},1fr)">${arr.map(([v, l], i) => `<div style="--i:${i}"><b${String(v).replace(/<[^>]+>|&[a-z#0-9]+;/g, "x").length > 8 * (3 / cols) ? ' class="sm"' : ""}>${v}</b><span>${l}</span></div>`).join("")}</div>`;

  let SEQ = 0;
  function card(o, inner, D, foot) {
    const ac = ACC[o.ac] || ACC.lime, seed = ++SEQ + (o.seed || 0);
    const h = `<div class="wr-card ${o.cls || ""}" style="--ac:${ac};--bg:${BG};--fg:#F4F1E8">
      ${aura(seed)}${topo(seed)}<div class="wr-grain" style="background-image:url(${grain()})"></div>
      <div class="wr-top"><img src="${esc(CFG.logo || "")}" alt=""><span>La Buenísima · Wrapped ${esc(D.season)}</span></div>
      <div class="wr-body">${inner}</div>
      <div class="wr-foot"><span>${foot || ""}</span><span>labuenisima</span></div></div>`;
    return { h, song: o.song, conf: o.conf, kind: o.kind };
  }

  /* --- gráficas (reciben la paleta {bg, fg, ac}) --- */
  const CF = 'font-family="Barlow Condensed, Arial Narrow, Arial, sans-serif"';
  function rankChart(ranks, n, p) {
    if (ranks.length < 2) return "";
    const w = 920, h = 520, x = (i) => 70 + (i * (w - 110)) / (ranks.length - 1), y = (k) => 40 + ((k - 1) * (h - 90)) / Math.max(1, n - 1);
    const d = ranks.map((q, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(q.rank).toFixed(1)}`).join("");
    const hiI = ranks.reduce((b, q, i) => (q.rank < ranks[b].rank ? i : b), 0), loI = ranks.reduce((b, q, i) => (q.rank > ranks[b].rank ? i : b), 0);
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" class="wr-chart">
      ${[...Array(n)].map((_, k) => `<line x1="60" x2="${w}" y1="${y(k + 1)}" y2="${y(k + 1)}" stroke="${p.fg}" opacity="${k === 5 ? 0.45 : 0.08}" stroke-width="2" ${k === 5 ? 'stroke-dasharray="8 8"' : ""}/>`).join("")}
      <text x="0" y="${y(1) + 10}" font-size="30" font-weight="800" fill="${p.fg}" ${CF}>1°</text><text x="0" y="${y(n) + 10}" font-size="30" font-weight="800" fill="${p.fg}" ${CF}>${n}°</text>
      <path d="${d}" fill="none" stroke="${p.ac}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round" class="wr-draw"/>
      ${ranks.map((q, i) => `<circle class="wr-pop" style="animation-delay:${300 + i * 80}ms" cx="${x(i)}" cy="${y(q.rank)}" r="${i === hiI || i === loI ? 18 : 8}" fill="${i === hiI || i === loI ? p.ac : p.fg}" stroke="${p.bg}" stroke-width="5"/>`).join("")}
      <text x="${x(hiI)}" y="${y(ranks[hiI].rank) - 30}" text-anchor="middle" font-size="30" font-weight="800" fill="${p.fg}" ${CF}>${ranks[hiI].rank}° · S${ranks[hiI].w}</text>
      ${loI !== hiI ? `<text x="${x(loI)}" y="${y(ranks[loI].rank) + 52}" text-anchor="middle" font-size="30" font-weight="800" fill="${p.fg}" ${CF}>${ranks[loI].rank}° · S${ranks[loI].w}</text>` : ""}</svg>`;
  }
  function vsRows(D, r, vs) {
    return `<div class="wr-vs">${vs.map((m, i) => {
      const vals = m.vals.map((x) => x.v), lo = Math.min(...vals), hi = Math.max(...vals), sp = hi - lo || 1;
      const pos = (v) => (m.hi ? (v - lo) / sp : (hi - v) / sp) * 100;
      return `<div class="wr-vsr" style="--i:${i}"><div class="wr-vsl"><span>${m.label}<small>${m.fmtv(m.me)}</small></span><b>${m.rank}° <small>de ${D.numTeams}</small></b></div>
        <div class="wr-track">${m.vals.filter((x) => x.r !== r).map((x) => `<i style="left:${pos(x.v).toFixed(1)}%"></i>`).join("")}<em style="left:${pos(m.me).toFixed(1)}%;--d:${400 + i * 200}ms"></em></div>
        <div class="wr-vse"><span>${m.hi ? "Peor" : "Más"}</span><span>${m.hi ? "Mejor" : "Menos"}</span></div></div>`;
    }).join("")}</div>`;
  }
  function gauge(luck, p) {
    const a = clamp(luck / 3, -1, 1) * 80;
    return `<svg viewBox="0 0 600 340" width="760" height="430" class="wr-chart"><path d="M60,300 A240,240 0 0 1 540,300" fill="none" stroke="${p.fg}" stroke-opacity=".14" stroke-width="54"/><path d="M60,300 A240,240 0 0 1 300,60" fill="none" stroke="${p.fg}" stroke-opacity=".32" stroke-width="54"/><path d="M300,60 A240,240 0 0 1 540,300" fill="none" stroke="${p.ac}" stroke-width="54"/>
      <text x="40" y="336" font-size="26" fill="${p.fg}" ${CF} font-weight="700">SALADO</text><text x="560" y="336" font-size="26" fill="${p.fg}" text-anchor="end" ${CF} font-weight="700">SUERTUDO</text>
      <g class="wr-needle" style="--a:${a.toFixed(1)}deg;transform:rotate(${a.toFixed(1)}deg)"><line x1="300" y1="300" x2="300" y2="92" stroke="${p.fg}" stroke-width="14" stroke-linecap="round"/></g><circle cx="300" cy="300" r="26" fill="${p.fg}"/></svg>`;
  }
  function spark(ws, p, w = 920, h = 170) {
    if (ws.length < 2) return "";
    const mx = Math.max(...ws.map((x) => x.pf)), mn = Math.min(...ws.map((x) => x.pf)), sp = mx - mn || 1;
    const X = (i) => 10 + (i * (w - 20)) / (ws.length - 1), Y = (v) => h - 14 - ((v - mn) / sp) * (h - 34);
    const d = ws.map((x, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(x.pf).toFixed(1)}`).join("");
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" class="wr-chart sm"><path d="${d}" fill="none" stroke="${p.ac}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" class="wr-draw"/>${ws.map((x, i) => `<circle cx="${X(i)}" cy="${Y(x.pf)}" r="7" fill="${x.res === "W" ? p.ac : p.fg}" class="wr-pop" style="animation-delay:${400 + i * 60}ms"/>`).join("")}</svg>`;
  }

  /* --- cromos --- */
  const initials = (n) => String(n || "").replace(/[^A-Za-zÀ-ÿ' .-]/g, "").split(/[\s.]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  function chromo(D, pid, rows, o = {}) {
    const pl = D.players[pid] || { name: pid, pos: "?", team: "" };
    const pc = o.cursed ? "#6E6E6E" : POSC[pl.pos] || "#5C6B3A";
    const cracks = o.cursed ? `<svg class="wr-crack" viewBox="0 0 600 600"><path d="M330,0 L300,120 L360,190 L280,300 L330,380 L250,600 M300,120 L200,160 M280,300 L420,330 M330,380 L160,430" fill="none" stroke="#111" stroke-width="7" stroke-linejoin="round"/></svg>` : "";
    return `<div class="wr-chromo ${o.cursed ? "cursed" : ""} ${o.size || ""}" style="--pc:${pc}${o.style ? ";" + o.style : ""}">
      <div class="wr-ch-in">
        <div class="wr-ch-top"><b>${esc(pl.pos || "")}</b><span>${esc(pl.team || "")}</span><em>${o.badge || "MVP"}</em></div>
        <div class="wr-ch-art"><svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice">${[...Array(16)].map((_, i) => { const a = (i * 22.5 * Math.PI) / 180, b = ((i * 22.5 + 11) * Math.PI) / 180; return `<polygon points="300,300 ${300 + 700 * Math.cos(a)},${300 + 700 * Math.sin(a)} ${300 + 700 * Math.cos(b)},${300 + 700 * Math.sin(b)}" fill="#fff" opacity=".12"/>`; }).join("")}
          <g transform="rotate(-28 300 300)"><ellipse cx="300" cy="300" rx="210" ry="128" fill="#6B3E26" stroke="#2A1A10" stroke-width="10"/><path d="M118,300 Q300,250 482,300" fill="none" stroke="#fff" stroke-width="10" opacity=".85"/><line x1="230" y1="300" x2="370" y2="300" stroke="#fff" stroke-width="12"/>${[250, 280, 310, 340].map((x) => `<line x1="${x}" y1="284" x2="${x}" y2="316" stroke="#fff" stroke-width="9"/>`).join("")}</g>
          <text x="300" y="560" text-anchor="middle" font-size="150" font-weight="800" fill="#fff" opacity=".92" ${CF}>${esc(initials(pl.name))}</text></svg>${cracks}</div>
        <div class="wr-ch-name">${esc(pl.name)}</div>
        <div class="wr-ch-stats">${rows.map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join("")}</div>
        <div class="wr-ch-foot">${o.foot || `Edición La Buenísima ${esc(D.season)}`}</div>
      </div><i class="wr-shine"></i></div>`;
  }
  // Sobre de cromos: se toca para abrir y salen los 5 en abanico
  function pack(D, top5) {
    const n = top5.length, mid = (n - 1) / 2;
    // el MVP va en medio y al frente; los demás se abren hacia los lados
    const slot = top5.map((_, i) => Math.round(mid + (i % 2 ? -1 : 1) * Math.ceil(i / 2)));
    const cards = top5.map((x, i) => {
      const off = Math.min(n - 1, Math.max(0, slot[i])) - mid, rot = off * 7, tx = off * 150, ty = Math.abs(off) * 26;
      return chromo(D, x.p, [["Puntos", fmt(x.pts)], ["Titular", x.wk + " sem"], ["Mejor", f1(x.best)]], { badge: i === 0 ? "MVP" : "#" + (i + 1), size: "xs", style: `--tx:${tx}px;--ty:${ty}px;--rot:${rot}deg;--z:${10 - Math.abs(Math.round(off))};--i:${i}` });
    }).join("");
    return `<div class="wr-pack" data-pack>
      <div class="wr-pk-cards">${cards}</div>
      <div class="wr-pk-foil"><div class="wr-pk-top"></div><div class="wr-pk-body"><img src="${esc(CFG.logo || "")}" alt=""><b>Sobre de cromos</b><span>Tus ${n} mejores jugadores</span><em>Toca para abrir</em></div></div>
    </div>`;
  }
  /* --- ticket --- */
  function receipt(D, r, X, M) {
    const s = X.st, ms = D.moveStats[r] || {};
    const POSN = { QB: "Mariscales (QB)", RB: "Corredores (RB)", WR: "Receptores (WR)", TE: "Alas cerradas (TE)", K: "Pateador (K)", DEF: "Defensa (DEF)" };
    const ln = (a, b, cls = "") => `<div class="rc-l ${cls}"><span>${a}</span><b>${b}</b></div>`;
    const bars = [...Array(46)].map((_, i) => `<i style="width:${[2, 4, 3, 6, 2, 3][(i * 7 + r) % 6]}px"></i>`).join("");
    return `<div class="wr-rcpt"><div class="rc-in">
      <div class="rc-h"><b>LA BUENÍSIMA</b><span>Ticket de temporada · ${esc(D.season)}</span><span>${esc(UI.tName(D, r))}</span><span>Cliente: ${esc(UI.oName(D, r))}</span></div>
      <div class="rc-sep"></div>
      ${M.byPos.map(([k, v]) => ln(POSN[k] || k, f1(v))).join("")}
      <div class="rc-sep"></div>
      ${ln("Subtotal titulares", f1(s.pf || 0), "b")}
      ${ln("Puntos del waiver", f1(ms.waiverStart || 0))}
      ${ms.trades ? ln("Saldo de trades", (ms.tradeNet >= 0 ? "+" : "−") + f1(Math.abs(ms.tradeNet || 0))) : ""}
      ${ln("Se quedaron en la banca", f1(X.bench), "dim")}
      ${ln("Puntos en contra", f1(s.pa || 0), "dim")}
      <div class="rc-sep dbl"></div>
      ${ln("TOTAL", fmt(s.pf || 0) + " pts", "tot")}
      ${ln("Récord", rec(s))}
      <div class="rc-sep"></div>
      <div class="rc-f">GRACIAS POR SU PREFERENCIA<br>No se aceptan devoluciones de puntos</div>
      <div class="rc-bar">${bars}</div></div></div>`;
  }
  /* --- caja de semanas (discos) --- */
  function crate(D, r, list) {
    return `<div class="wr-crate" data-crate>${list.map((x, i) => {
      const hue = [AURA[i % AURA.length], AURA[(i + 2) % AURA.length]];
      return `<div class="wr-vy" style="--i:${i};--n:${list.length}"><div class="vy-disc"><i></i></div><div class="vy-sleeve" style="background:linear-gradient(135deg,${hue[0]},${hue[1]})"><span>Semana ${x.w}</span><b>${f1(x.pf)}</b><em>${x.opp == null ? "Sin rival esa semana" : `${x.res === "W" ? "Ganaste" : x.res === "L" ? "Perdiste" : "Empate"} vs ${esc(UI.tName(D, x.opp))}`}</em>${x.star ? `<small>Figura: ${P(D, x.star.p)} · ${f1(x.star.pts)}</small>` : ""}<u>#${i + 1}</u></div></div>`;
    }).join("")}<p class="wr-crate-hint">Toca los discos para hojear</p></div>`;
  }
  /* --- libro --- */
  function bookCover(D, r, M) {
    const b = M.book;
    return `<div class="wr-book"><div class="bk-spine"></div><div class="bk-cover">
      <div class="bk-ed">Editorial La Buenísima · ${esc(D.season)}</div>
      <div class="bk-t">${esc(b.t)}</div><div class="bk-rule"></div>
      <div class="bk-sub">${esc(b.sub(M.F))}</div>
      <svg class="bk-art" viewBox="0 0 400 160"><circle cx="200" cy="80" r="62" fill="none" stroke="var(--ac)" stroke-width="6"/><circle cx="200" cy="80" r="34" fill="var(--ac)" opacity=".85"/><path d="M40,140 Q200,40 360,140" fill="none" stroke="#F4F1E8" stroke-width="3" opacity=".5"/></svg>
      <div class="bk-au">${esc(UI.oName(D, r))}</div></div></div>`;
  }
  /* --- lugar: escena ilustrada --- */
  function scene(k) {
    const S = (inner) => `<svg class="wr-scene" viewBox="0 0 900 600"><defs><linearGradient id="sk_${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#161626"/><stop offset="1" stop-color="#26213A"/></linearGradient></defs><rect width="900" height="600" rx="28" fill="url(#sk_${k})"/>${inner}</svg>`;
    const ac = "var(--ac)", fg = "#F4F1E8", dim = "#3A3552";
    switch (k) {
      case "palco": return S(`${[...Array(6)].map((_, i) => `<rect x="${60 + i * 10}" y="${330 + i * 42}" width="${780 - i * 20}" height="26" rx="6" fill="${dim}"/>`).join("")}<rect x="300" y="150" width="300" height="140" rx="14" fill="${ac}" opacity=".9"/><rect x="320" y="170" width="260" height="70" rx="8" fill="#161626"/><text x="450" y="218" text-anchor="middle" font-size="38" font-weight="800" fill="${fg}" ${CF}>VIP</text>${[0, 1, 2].map((i) => `<circle cx="${380 + i * 70}" cy="272" r="16" fill="${fg}"/>`).join("")}<circle cx="120" cy="90" r="30" fill="${fg}" opacity=".9"/><circle cx="780" cy="90" r="30" fill="${fg}" opacity=".9"/>`);
      case "banca": return S(`<rect y="430" width="900" height="170" fill="#1E3A2C"/><rect x="170" y="330" width="560" height="26" rx="8" fill="${ac}"/><rect x="200" y="356" width="18" height="90" fill="${dim}"/><rect x="682" y="356" width="18" height="90" fill="${dim}"/><rect x="170" y="270" width="560" height="22" rx="8" fill="${ac}" opacity=".7"/>${[0, 1, 2, 3].map((i) => `<g transform="translate(${250 + i * 120},0)"><circle cx="0" cy="250" r="26" fill="${fg}"/><rect x="-24" y="276" width="48" height="58" rx="12" fill="${fg}" opacity=".85"/></g>`).join("")}${[...Array(14)].map((_, i) => `<circle cx="${(i * 67) % 900}" cy="${40 + ((i * 53) % 160)}" r="4" fill="${fg}" opacity=".8"/>`).join("")}`);
      case "casino": return S(`<rect x="300" y="120" width="300" height="400" rx="30" fill="${ac}"/><rect x="330" y="200" width="240" height="120" rx="12" fill="#161626"/>${[0, 1, 2].map((i) => `<text x="${370 + i * 80}" y="282" text-anchor="middle" font-size="70" font-weight="800" fill="${fg}" ${CF}>7</text>`).join("")}<rect x="620" y="200" width="20" height="140" rx="10" fill="${fg}"/><circle cx="630" cy="190" r="26" fill="#FF6FB5"/><rect x="350" y="360" width="200" height="40" rx="8" fill="#161626"/>${[...Array(10)].map((_, i) => `<circle cx="${120 + (i % 5) * 40}" cy="${470 - Math.floor(i / 5) * 18}" r="18" fill="#F2C14E" stroke="#161626" stroke-width="3"/>`).join("")}`);
      case "tortillas": return S(`<rect x="560" y="200" width="280" height="300" rx="16" fill="${ac}"/><rect x="560" y="160" width="280" height="60" rx="10" fill="#FF6FB5"/><text x="700" y="203" text-anchor="middle" font-size="34" font-weight="800" fill="#161626" ${CF}>TORTILLERÍA</text><rect x="600" y="260" width="200" height="90" rx="8" fill="#161626"/>${[...Array(7)].map((_, i) => `<g transform="translate(${500 - i * 66},${0})"><circle cx="0" cy="330" r="22" fill="${fg}" opacity="${1 - i * 0.1}"/><rect x="-20" y="354" width="40" height="80" rx="12" fill="${fg}" opacity="${0.85 - i * 0.08}"/></g>`).join("")}<circle cx="120" cy="100" r="44" fill="#F2C14E"/><text x="120" y="112" text-anchor="middle" font-size="30" font-weight="800" fill="#161626" ${CF}>2PM</text>`);
      case "tianguis": return S(`${[0, 1, 2].map((i) => `<g transform="translate(${60 + i * 280},0)"><path d="M0,200 L240,200 L220,250 L20,250 Z" fill="${i % 2 ? "#FF6FB5" : ac}"/>${[0, 1, 2, 3, 4].map((j) => `<rect x="${20 + j * 40}" y="200" width="20" height="50" fill="#F4F1E8" opacity=".35"/>`).join("")}<rect x="20" y="250" width="8" height="200" fill="${dim}"/><rect x="212" y="250" width="8" height="200" fill="${dim}"/><rect x="10" y="380" width="220" height="70" rx="8" fill="${dim}"/>${[0, 1, 2, 3].map((j) => `<circle cx="${40 + j * 50}" cy="370" r="16" fill="${["#3DDC97", "#F2C14E", "#4C7DFF", "#F4948C"][j]}"/>`).join("")}</g>`).join("")}`);
      case "asada": return S(`<path d="M0,420 L200,230 L330,330 L520,170 L720,320 L900,220 L900,600 L0,600 Z" fill="#1E3A2C"/><rect x="330" y="400" width="240" height="20" rx="6" fill="${fg}"/><path d="M330,420 L570,420 L540,480 L360,480 Z" fill="${dim}"/>${[0, 1, 2].map((i) => `<rect x="${360 + i * 66}" y="388" width="50" height="16" rx="6" fill="#8B3A2A"/>`).join("")}${[0, 1, 2].map((i) => `<path d="M${380 + i * 60},370 q-14,-30 0,-60 q14,-30 0,-60" fill="none" stroke="${fg}" stroke-width="5" opacity=".5"/>`).join("")}<rect x="640" y="430" width="34" height="60" rx="6" fill="#F2C14E"/><rect x="690" y="430" width="34" height="60" rx="6" fill="#F2C14E"/><circle cx="760" cy="110" r="46" fill="${ac}"/>`);
      case "metro": return S(`<rect x="60" y="170" width="780" height="300" rx="40" fill="#E6762B"/><rect x="60" y="400" width="780" height="70" fill="${dim}"/>${[0, 1, 2, 3].map((i) => `<rect x="${110 + i * 185}" y="215" width="140" height="150" rx="14" fill="#161626"/>${[0, 1, 2].map((j) => `<circle cx="${140 + i * 185 + j * 40}" cy="${290 + (j % 2) * 12}" r="16" fill="${fg}"/>`).join("")}`).join("")}<text x="450" y="160" text-anchor="middle" font-size="40" font-weight="800" fill="${ac}" ${CF}>HORA PICO</text><rect y="470" width="900" height="14" fill="${fg}" opacity=".4"/>`);
      case "estacionamiento": return S(`<rect y="300" width="900" height="300" fill="#22202E"/>${[...Array(8)].map((_, i) => `<rect x="${40 + i * 110}" y="320" width="8" height="160" fill="${fg}" opacity=".7"/>`).join("")}<g transform="translate(780,360)"><rect x="-70" y="0" width="140" height="70" rx="20" fill="${ac}"/><rect x="-46" y="-34" width="92" height="44" rx="14" fill="${ac}" opacity=".85"/><circle cx="-40" cy="74" r="18" fill="#161626"/><circle cx="40" cy="74" r="18" fill="#161626"/></g><text x="80" y="230" font-size="46" font-weight="800" fill="${ac}" ${CF}>CAJÓN 10</text>`);
      case "sillon": return S(`<rect x="150" y="120" width="320" height="200" rx="14" fill="#161626" stroke="${fg}" stroke-width="6"/><rect x="170" y="140" width="280" height="160" rx="8" fill="#3DDC97" opacity=".7"/><rect x="280" y="320" width="60" height="40" fill="${dim}"/><path d="M520,330 Q520,240 640,240 Q760,240 760,330 L760,470 L520,470 Z" fill="${ac}"/><rect x="490" y="350" width="60" height="140" rx="24" fill="${ac}" opacity=".85"/><rect x="730" y="350" width="60" height="140" rx="24" fill="${ac}" opacity=".85"/><rect x="600" y="300" width="20" height="50" rx="6" fill="${fg}"/>`);
      default: return S("");
    }
  }
  /* --- sello de personalidad --- */
  function seal(name, size = 460) {
    const txt = `LA BUENÍSIMA · WRAPPED · ${name.toUpperCase()} · `;
    // el anillo gira como capa propia (más ligero en celulares); el centro queda fijo
    return `<div class="wr-seal" style="width:${size}px;height:${size}px">
      <svg class="wr-spin" viewBox="0 0 520 520" width="${size}" height="${size}"><defs><path id="wrsc${size}" d="M260,260 m-200,0 a200,200 0 1,1 400,0 a200,200 0 1,1 -400,0"/></defs>
      <circle cx="260" cy="260" r="250" fill="var(--ac)"/><text font-size="34" font-weight="800" letter-spacing="6" fill="${BG}" ${CF}><textPath href="#wrsc${size}">${esc(txt + txt).slice(0, 120)}</textPath></text></svg>
      <svg viewBox="0 0 520 520" width="${size}" height="${size}"><circle cx="260" cy="260" r="150" fill="${BG}"/><text x="260" y="296" text-anchor="middle" font-size="110" font-weight="800" fill="var(--ac)" ${CF}>${esc(initials(name.replace(/^(El|La|Los)\s+/i, "")))}</text></svg></div>`;
  }

  /* ---------------- tarjetas del equipo (16) ---------------- */
  W.teamCards = function (D, r) {
    SEQ = r * 31;
    const X = W.teamData(D, r), E = W.extra(D, r, X), M = W.more(D, r, X);
    const s = X.st, nick = N(D, r), team = T(D, r).replace(/\.+\s*$/, "");
    const L = palOf(ACC.lime), C = palOf(ACC.coral), V = palOf(ACC.lav);
    const cards = [];
    // 1 portada
    cards.push(card({ ac: "lime", song: "portada", kind: "cover", cls: "cover" }, `${kick("Tu 2026 en La Buenísima")}${title(nick, 170)}${line(`Esta fue la temporada de <b>${team}</b>.`, "lg")}<div class="wr-tap"><i></i>Toca para empezar<span>con música · desliza para avanzar</span></div>`, D));
    // 2 números + montaña rusa
    cards.push(card({ ac: "lime", song: "numeros" }, `${kick("Tus números")}${big(s.pf || 0)}${line("puntos en toda la temporada")}${tiles([[rec(s), "récord"], [s.rank + "°", "de " + D.numTeams], [f1(s.ppg), "por partido"]])}${X.ranks.length > 1 ? `<div class="wr-sub2">Tu viaje en la tabla</div>${rankChart(X.ranks, D.numTeams, L)}` : ""}`, D, team));
    // 3 adivina tu mejor semana → caja de discos
    if (X.best) {
      const opts = [X.best.w, ...X.ws.filter((x) => x.w !== X.best.w).sort((a, b) => b.pf - a.pf).slice(1, 3).map((x) => x.w)].sort((a, b) => a - b);
      cards.push(card({ ac: "coral", song: "adivina", kind: "guess" }, `${kick("Pregunta")}${title("¿Cuál fue tu mejor semana?", 120)}<div class="wr-guess" data-ans="${X.best.w}">${opts.map((w) => `<button data-w="${w}">Semana ${w}</button>`).join("")}</div><div class="wr-reveal">${line(`<b>Semana ${X.best.w}: ${f1(X.best.pf)} puntos.</b> ${X.bestRankAll === 1 ? "La mejor marca de toda la liga." : `La ${X.bestRankAll}ª mejor de la liga.`}`)}${crate(D, r, M.crate)}</div>`, D, team));
    }
    // 4 sobre de cromos (incluye a tu MVP)
    if (M.top5.length) cards.push(card({ ac: "lav", song: "mvp", kind: "pack", cls: "pack-card" }, `${kick("Tu sobre de cromos")}${title("Tus jugadores del año", 110)}${pack(D, M.top5)}${line(`<b>${P(D, M.top5[0].p)}</b> cargó con el ${pct(X.mvpShare)} de tus puntos.`, "dim c")}`, D, team));
    // 5 ticket (incluye la banca)
    cards.push(card({ ac: "lime", song: "banca", kind: "receipt" }, `${kick("Tu ticket de la temporada")}${receipt(D, r, X, M)}`, D, team));
    // 6 máquina del tiempo (incluye tus movidas)
    if (M.drafted.length) {
      const surv = M.survivors.length, tot = M.drafted.length;
      cards.push(card({ ac: "coral", song: "movidas" }, `${kick("Máquina del tiempo")}${title(`De tu draft quedan ${surv} de ${tot}`, 110)}
        <div class="wr-tm"><div><span>Semana 1 · tu draft</span>${M.drafted.slice(0, 8).map((d) => `<p class="${M.survivors.includes(d) ? "" : "gone"}"><em>R${d.round}</em>${P(D, d.pid)}</p>`).join("")}</div>
        <div><span>Hoy · tu roster</span>${M.now.map((x) => `<p class="${x.drafted ? "" : "new"}"><em>${esc(x.from)}</em>${P(D, x.p)}</p>`).join("")}</div></div>
        ${X.bestMove ? line(`Tu mejor movida: <b>${X.bestMove.txt}</b> (+${f1(X.bestMove.v)}).`, "dim") : ""}${X.gift && X.gift.gave > 10 ? line(`La que dolió: soltar a <b>${P(D, X.gift.pid)}</b> (−${f1(X.gift.gave)}).`, "dim") : ""}`, D, team));
    }
    // 7 edad del roster (adivina)
    if (M.age) {
      const a = M.age.mine, opts = [a, a + (a > M.age.league ? -1.6 : 1.6), a + (a > M.age.league ? 1.3 : -1.3)].map((x) => Math.round(x * 10) / 10).sort((x, y) => x - y);
      cards.push(card({ ac: "lav", song: "fiel", kind: "guess" }, `${kick("La edad de tu roster")}${title("¿Qué edad tienen tus titulares?", 110)}<div class="wr-guess" data-ans="${(Math.round(a * 10) / 10).toFixed(1)}">${opts.map((x) => `<button data-w="${x.toFixed(1)}">${x.toFixed(1)} años</button>`).join("")}</div>
        <div class="wr-reveal">${big((Math.round(a * 10) / 10).toFixed(1), "<small>años</small>")}${line(M.age.rank === 1 ? "El roster más joven de la liga." : M.age.rank === M.age.n ? "El roster más viejo de la liga. Puro colmillo." : `El ${M.age.rank}° más joven de ${M.age.n}. La liga promedia ${M.age.league.toFixed(1)}.`)}${M.age.oldest ? line(`El veterano: <b>${P(D, M.age.oldest.p)}</b> (${Math.floor(M.age.oldest.a)}). El chamaco: <b>${P(D, M.age.youngest.p)}</b> (${Math.floor(M.age.youngest.a)}).`, "dim") : ""}</div>`, D, team));
    }
    // 8 ladrillo
    if (X.worst) {
      const ws = X.worstStarter(X.worst);
      cards.push(card({ ac: "coral", song: "ladrillo" }, `${kick("Tu ladrillo")}${big(X.worst.pf, "<small>pts</small>")}${line(`en la semana ${X.worst.w}. Mejor ni hablamos.`, "lg")}${ws ? `<div class="wr-row">${chromo(D, ws.p, [["Puntos ese día", f1(ws.pts)], ["Semana", X.worst.w]], { cursed: true, badge: "LADRILLO", foot: "Edición maldita", size: "sm" })}<div class="wr-side">${line(`<b>${P(D, ws.p)}</b> hizo ${f1(ws.pts)}. Y lo pusiste de titular.`)}</div></div>` : ""}`, D, team));
    }
    // 9 tú contra la liga
    cards.push(card({ ac: "lime", song: "vsliga" }, `${kick("Tú contra la liga")}${title("Así te comparas con los otros " + (D.numTeams - 1), 100)}${vsRows(D, r, E.vs)}`, D, team));
    // 10 némesis y víctima
    if (X.nemesis) {
      const rv = X.rivals[0];
      cards.push(card({ ac: "coral", song: "versus" }, `${kick("Tú contra ellos")}
        <div class="wr-duel"><div><span>Tu némesis</span><i>${esc(initials(UI.oName(D, X.nemesis.r)))}</i><b>${N(D, X.nemesis.r)}</b><em>te ganó ${X.nemesis.L} de ${X.nemesis.W + X.nemesis.L}</em></div><strong>VS</strong><div><span>Tu víctima</span><i>${esc(initials(UI.oName(D, X.victim.r)))}</i><b>${N(D, X.victim.r)}</b><em>le ganaste ${X.victim.W} de ${X.victim.W + X.victim.L}</em></div></div>
        ${rv ? line(`<b>${esc(rv.name)}:</b> ${rv.W > rv.L ? `fue tuyo, ${rv.W}-${rv.L}.` : rv.W < rv.L ? `lo perdiste ${rv.W}-${rv.L}. Hay revancha en 2027.` : `quedó ${rv.W}-${rv.L}. Nadie presume.`}`, "dim") : ""}`, D, team));
    }
    // 11 gemelo de la liga
    if (M.twin) {
      const tw = M.twin;
      cards.push(card({ ac: "lav", song: "suerte", conf: true }, `${kick("Tu gemelo de la liga")}
        <div class="wr-twin"><div class="tw-c a"><b>${esc(initials(UI.oName(D, r)))}</b></div><div class="tw-c b"><b>${esc(initials(UI.oName(D, tw.r)))}</b></div></div><div class="tw-pct">${tw.pct}%<small>compatibles</small></div>
        ${title(`Juegas igualito que ${N(D, tw.r)}`, 104)}
        <div class="wr-pills">${tw.traits.map((t, i) => `<span style="--i:${i}">${esc(t)}</span>`).join("")}</div>
        ${tw.fav ? line(`Su jugador favorito: <b>${P(D, tw.fav)}</b>. Por si lo quieres en 2027.`, "dim") : ""}`, D, team));
    }
    // 12 suerte
    cards.push(card({ ac: "lime", song: "suerte" }, `${kick("El suertómetro")}${gauge(s.luck || 0, L)}${tiles([[s.W || 0, "victorias reales"], [f1(s.expW || 0), "las que merecías"]], 2)}${line(s.luck >= 1 ? "La suerte te debe la cuenta. Págala en 2027." : s.luck <= -1 ? "El calendario te odió. No fue tu culpa (casi)." : "Ni suertudo ni salado: tienes lo que jugaste.", "lg")}`, D, team));
    // 13 tu temporada como libro
    cards.push(card({ ac: "coral", song: "personalidades", kind: "book" }, `${kick("Tu temporada como libro")}${bookCover(D, r, M)}${line("Disponible en todas las bancas del país.", "dim c")}`, D, team));
    // 14 tu lugar
    cards.push(card({ ac: "lime", song: "fiel" }, `${kick("Tu lugar")}${scene(M.place.k)}${title(M.place.t, 96)}${line(esc(M.place.line), "lg")}`, D, team));
    // 15 personalidad
    cards.push(card({ ac: "lav", song: "personalidad", conf: true, cls: "pers" }, `${kick("Tu estatus de manager")}<div class="wr-sub">Eres</div>${title(esc(X.pers.name), 150)}${seal(X.pers.name, 440)}${line(esc(X.pers.line), "lg")}`, D, team));
    // 16 cierre + resumen para compartir
    const cierre = X.champ ? `Campeón ${esc(D.season)}` : X.runner ? "Subcampeón" : `${s.rank}° de ${D.numTeams}`;
    cards.push(card({ ac: X.champ ? "lime" : "coral", song: X.champ ? "campeon" : "resumen", kind: "summary", cls: "summary", conf: !!X.champ }, `${kick("Mi Wrapped " + esc(D.season))}${title(team, 104)}${line(`${nick} · ${cierre}`, "dim")}
      <div class="wr-sumhead">${seal(X.pers.name, 260)}<div><span>Estatus</span><b>${esc(X.pers.name)}</b><span>Libro</span><em>${esc(M.book.t)}</em></div></div>
      ${tiles([[fmt(s.pf || 0), "puntos"], [rec(s), "récord"], [s.rank + "°", "lugar"], [X.best ? f1(X.best.pf) : "—", X.best ? "mejor semana · S" + X.best.w : "mejor semana"], [M.top5[0] ? P(D, M.top5[0].p).split(" ").slice(-1)[0] : "—", "MVP"], [M.twin ? N(D, M.twin.r) : "—", "gemelo"]])}
      ${spark(X.ws, palOf(X.champ ? ACC.lime : ACC.coral))}${line("Nos vemos en el draft 2027.", "dim c")}`, D, team));
    return cards;
  };

  /* ---------------- tarjetas de la liga ---------------- */
  W.leagueCards = function (D) {
    SEQ = 500;
    const cards = [];
    const tot = D.rids.reduce((s, r) => s + weeksOf(D, r).reduce((a, x) => a + x.pf, 0), 0);
    const nGames = D.records.games.length;
    const avgWk = {}; D.playedWeeks.forEach((w) => { avgWk[w] = LB.util.avg(D.rids.map((x) => D.tw[x][w] && D.tw[x][w].pf).filter((x) => x != null)); });
    const lws = D.playedWeeks.map((w) => ({ w, pf: avgWk[w], res: "W" }));
    const bestLw = lws.slice().sort((a, b) => b.pf - a.pf)[0];
    cards.push(card({ ac: "lime", song: "liga", kind: "cover", cls: "cover" }, `${kick("La liga")}${title("La Buenísima " + esc(D.season), 160)}${big(tot)}${line("puntos entre los " + D.numTeams + " equipos")}${tiles([[nGames, "partidos"], [D.trades.length, "trades"], [D.pickups.length, "altas"]])}<div class="wr-tap"><i></i>Toca para empezar<span>con música · desliza para avanzar</span></div>`, D));
    cards.push(card({ ac: "lav", song: "numeros" }, `${kick("Semana a semana")}${title("El pulso de la liga", 120)}${spark(lws, palOf(ACC.lav), 920, 320)}${bestLw ? line(`La semana más explosiva fue la <b>${bestLw.w}</b>: ${f1(bestLw.pf)} de promedio por equipo.`, "lg") : ""}`, D));
    const final = D.bracket && D.bracket.length ? D.bracket.filter((m) => m.r === Math.max(...D.bracket.map((x) => x.r)) && m.p === 1)[0] : null;
    const champ = final && final.w ? final.w : null;
    const cr = champ || D.standings[0].rid;
    cards.push(card({ ac: "lime", song: "campeon", conf: true, cls: "champ" }, `${kick(champ ? "El campeón" : "El líder (vista previa)")}<svg class="wr-trophy" viewBox="0 0 300 300" width="320" height="320"><path d="M90,40 H210 V110 A60,60 0 0 1 90,110 Z" fill="var(--ac)"/><path d="M90,55 H50 A40,40 0 0 0 95,130 M210,55 H250 A40,40 0 0 1 205,130" fill="none" stroke="var(--ac)" stroke-width="14"/><rect x="138" y="165" width="24" height="50" fill="var(--ac)"/><rect x="95" y="215" width="110" height="26" rx="6" fill="var(--ac)"/><rect x="80" y="241" width="140" height="30" rx="6" fill="#F4F1E8"/></svg>${title(T(D, cr), 140)}${line(N(D, cr), "lg")}${champ ? line(`Venció a ${T(D, final.l)} en la final.`, "dim") : line("El campeón se define en la semana " + D.totalWeeks + ".", "dim")}`, D));
    const weeks = D.regWeeksPlayed;
    if (weeks.length > 1) {
      const w = 960, h = 1050, x = (i) => 30 + (i * (w - 300)) / (weeks.length - 1), y = (k) => 40 + ((k - 1) * (h - 80)) / (D.numTeams - 1);
      const tables = weeks.map((wk) => D.standingsAt(wk));
      const lead = D.standings[0].rid;
      const lines = D.rids.map((r, n) => { const pts = tables.map((t) => (t.find((s) => s.rid === r) || {}).rank); const d = pts.map((k, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(k).toFixed(1)}`).join(""); const hi = r === lead; return `<path d="${d}" fill="none" stroke="${hi ? ACC.lime : AURA[n % AURA.length]}" stroke-opacity="${hi ? 1 : 0.55}" stroke-width="${hi ? 12 : 6}" stroke-linejoin="round" stroke-linecap="round" class="wr-draw" style="animation-delay:${n * 120}ms"/><circle cx="${x(weeks.length - 1)}" cy="${y(pts[pts.length - 1])}" r="${hi ? 14 : 9}" fill="${hi ? ACC.lime : AURA[n % AURA.length]}"/><text x="${x(weeks.length - 1) + 22}" y="${y(pts[pts.length - 1]) + 10}" font-size="28" fill="#F4F1E8" font-weight="${hi ? 800 : 500}" ${CF} class="wr-fade" style="animation-delay:1.6s">${T(D, r).slice(0, 16)}</text>`; }).join("");
      cards.push(card({ ac: "lime", song: "carrera" }, `${kick("La carrera")}${title("Así se movió la tabla", 110)}<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" class="wr-chart">${lines}</svg>`, D));
    }
    const close = D.records.closest[0], high = D.records.games.slice().sort((a, b) => b.pa + b.pb - (a.pa + a.pb))[0];
    if (close) {
      const aw = close.pa > close.pb, A = aw ? close.a : close.b, B = aw ? close.b : close.a;
      cards.push(card({ ac: "coral", song: "partido" }, `${kick("El partido del año")}${title("Semana " + close.w, 130)}<div class="wr-score"><div><b>${T(D, A)}</b><strong class="ac">${f1(Math.max(close.pa, close.pb))}</strong></div><div><b>${T(D, B)}</b><strong>${f1(Math.min(close.pa, close.pb))}</strong></div></div>${line(`Se decidió por <b>${f1(Math.abs(close.pa - close.pb))}</b> puntos.`, "lg")}${high ? line(`Y el de más puntos: ${f1(high.pa + high.pb)} combinados en la semana ${high.w}.`, "dim") : ""}`, D));
    }
    const rv = (CFG.rivalries || []).map((x) => {
      const ra = D.rids.find((r) => D.teams[r].owners.some((o) => o.toLowerCase() === (x.a || "").toLowerCase()));
      const rb = D.rids.find((r) => D.teams[r].owners.some((o) => o.toLowerCase() === (x.b || "").toLowerCase()));
      if (ra == null || rb == null) return null;
      let wa = 0, wb = 0; weeksOf(D, ra).forEach((t) => { if (t.opp === rb) { if (t.res === "W") wa++; else if (t.res === "L") wb++; } });
      return `<div class="wr-rv"><span>${esc(x.name)}</span><div><b>${N(D, ra)}</b><strong>${wa}</strong><em>–</em><strong>${wb}</strong><b>${N(D, rb)}</b></div></div>`;
    }).filter(Boolean);
    if (rv.length) cards.push(card({ ac: "lav", song: "vsliga" }, `${kick("Las rivalidades")}${title("Nadie olvida", 140)}${rv.join("")}`, D));
    const by = {}; D.playedWeeks.forEach((w) => D.rids.forEach((r) => { const e = D.weeks[w][r]; if (!e) return; e.starters.forEach((p, i) => { const k = p + "|" + r; by[k] = (by[k] || 0) + (e.sp[i] || 0); }); }));
    const mvp = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
    const steal = D.draft.filter((p) => p.round >= 4).sort((a, b) => b.value - a.value)[0];
    if (mvp) {
      const [p, r] = mvp[0].split("|");
      cards.push(card({ ac: "lime", song: "robo" }, `${kick("Los cromos del año")}<div class="wr-row two">${chromo(D, p, [["Puntos", fmt(mvp[1])], ["Equipo", T(D, Number(r)).slice(0, 14)]], { badge: "MVP LIGA", size: "sm" })}${steal ? chromo(D, steal.pid, [["Ronda", steal.round], ["Puntos", "#" + steal.ptsRank]], { badge: "ROBO", size: "sm", foot: "Robo del draft" }) : ""}</div>${line(`<b>${P(D, p)}</b> fue el titular con más puntos de la liga.`, "lg")}${steal ? line(`Y el robo del draft: ${P(D, steal.pid)}, ronda ${steal.round}, terminó #${steal.ptsRank} en puntos.`, "dim") : ""}`, D));
    }
    const pers = personalities(D);
    cards.push(card({ ac: "coral", song: "personalidades" }, `${kick("Los estatus")}${title("Quién es quién", 130)}<div class="wr-list">${D.standings.map((s, i) => `<div style="--i:${i}"><span>${N(D, s.rid)}</span><b>${esc(pers[s.rid].name)}</b></div>`).join("")}</div>`, D));
    cards.push(card({ ac: "lav", song: "cierre", conf: true }, `${kick("Wrapped Party")}${title("¿Quién conoce mejor la liga?", 120)}${line("Contesta el quiz de la temporada. Solo hay 24 horas y un intento.", "lg")}${line("Búscalo debajo del botón del Wrapped.", "dim")}`, D));
    return cards;
  };
  /* ---------------- beats originales (Web Audio) ----------------
     Motor con reverb, delay, sidechain, piano eléctrico FM, supersaw, 808,
     hats metálicos y clap. Cada estilo es un loop de 4 compases (16 pasos). */
  const _ = null;
  const MOODS = {
    // Trap: 808, hats con redobles, clap, campanita
    hype: { bpm: 140, duck: 1, crackle: 0,
      bars: [{ c: [60, 63, 67], r: 36 }, { c: [60, 63, 68], r: 32 }, { c: [58, 63, 67], r: 39 }, { c: [58, 62, 65], r: 34 }],
      kick: "x......x..x.....", clap: "........x.......", hat: "x.x.x.x.x.x.x.x.", roll: 1, b808: "x......x..x.....",
      pad: "super", padCut: 1400, padV: 0.6,
      lead: { type: "bell", v: 0.9, notes: [[75, _, _, 72, _, _, 70, _, 72, _, _, _, 67, _, 70, _], [72, _, _, 75, _, _, 77, _, 79, _, 77, _, 75, _, 72, _]] } },
    // Synthwave épico
    epic: { bpm: 104, duck: 1,
      bars: [{ c: [57, 60, 64], r: 45 }, { c: [57, 60, 65], r: 41 }, { c: [55, 60, 64], r: 48 }, { c: [55, 59, 62], r: 43 }],
      kick: "x...x...x...x...", snare: "....x.......x...", hat: "..x...x...x...x.", bass: { type: "saw", pat: "0.1.0.1.0.1.0.1." },
      pad: "super", padCut: 2200, padV: 0.8, arp: { pat: [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 3], oct: 12, v: 0.55 },
      lead: { type: "pluck", v: 0.7, notes: [[76, _, _, _, _, _, 74, _, 72, _, _, _, 71, _, _, _], [72, _, _, _, 74, _, _, _, 76, _, _, _, 79, _, 76, _]] } },
    // Synthpop que sube y baja
    rusa: { bpm: 122, duck: 1,
      bars: [{ c: [60, 64, 67], r: 48 }, { c: [59, 62, 67], r: 43 }, { c: [60, 64, 69], r: 45 }, { c: [60, 65, 69], r: 41 }],
      kick: "x...x...x...x...", clap: "....x.......x...", hat: "xxxxxxxxxxxxxxxx", hatV: 0.45, ohat: "..x...x...x...x.", bass: { type: "saw", pat: "0..0..0.0..0..0." },
      pad: "super", padCut: 1800, padV: 0.55, arp: { pat: [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0, 1, 2, 3, 4, 5], oct: 12, v: 0.6, climb: 1 } },
    // Lo-fi para relajarse
    chill: { bpm: 80, swing: 0.2, crackle: 1,
      bars: [{ c: [53, 57, 60, 64], r: 41 }, { c: [52, 55, 59, 62], r: 40 }, { c: [50, 53, 57, 60], r: 38 }, { c: [48, 52, 55, 59], r: 36 }],
      kick: "x.......x.x.....", snare: "....x.......x...", snareSoft: 1, hat: "x.x.x.x.x.x.x.x.", hatV: 0.5, bass: { type: "sine", pat: "0.........0....." },
      keys: "x......x..x.....", epV: 1.3,
      lead: { type: "ep", v: 0.8, notes: [[72, _, _, _, 69, _, _, 67, _, _, 64, _, _, _, _, _], [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _], [65, _, _, _, 64, _, _, 62, _, _, 60, _, _, _, _, _], [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _]] } },
    // Lo-fi con trombón triste
    ladrillo: { bpm: 80, swing: 0.2, crackle: 1, trombone: 1,
      bars: [{ c: [52, 55, 59, 60], r: 36 }, { c: [52, 55, 57, 60], r: 45 }, { c: [53, 57, 60, 62], r: 38 }, { c: [53, 55, 59, 62], r: 43 }],
      kick: "x.......x.x.....", snare: "....x.......x...", snareSoft: 1, hat: "x.x.x.x.x.x.x.x.", hatV: 0.5, bass: { type: "sine", pat: "0.........0....." }, keys: "x......x........" },
    // Casino / lounge con bajo caminante
    lounge: { bpm: 112, swing: 0.28,
      bars: [{ c: [53, 57, 60, 64], walk: [38, 41, 45, 48] }, { c: [53, 59, 62, 65], walk: [43, 47, 50, 53] }, { c: [52, 55, 59, 62], walk: [36, 40, 43, 45] }, { c: [55, 61, 64, 67], walk: [45, 44, 43, 40] }],
      kick: "x.......x.......", kickV: 0.5, rim: "....x.......x...", hat: "x...x.x.x...x.x.", hatV: 0.55, keys: "x.....x...x.....",
      lead: { type: "bell", v: 0.5, notes: [[_, _, _, _, _, _, _, _, 77, _, 76, _, 74, _, 72, _], [_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _]] } },
    // Suspenso: reloj, latido y tensión que sube
    suspense: { bpm: 120, riser: 1,
      bars: [{ c: [48, 51, 55], r: 36 }, { c: [48, 51, 55], r: 36 }, { c: [49, 52, 56], r: 37 }, { c: [48, 51, 54], r: 36 }],
      kick: "x..x............", kickV: 0.7, tick: "x...x...x...x...", bass: { type: "pulse", pat: "xxxxxxxxxxxxxxxx" }, pad: "dark", padCut: 700, padV: 0.7 },
    // Triste: piano eléctrico con mucha reverb
    sad: { bpm: 66,
      bars: [{ c: [57, 60, 64, 69], r: 45 }, { c: [53, 57, 60, 65], r: 41 }, { c: [52, 55, 60, 64], r: 36 }, { c: [50, 55, 59, 62], r: 43 }],
      rim: "............x...", arpEp: [0, _, 1, _, 2, _, 3, _, 2, _, 1, _, 2, _, 1, _], keysLow: 1, epV: 2.4, pad: "super", padCut: 900, padV: 0.5 },
    // Funk / disco
    funk: { bpm: 112, duck: 0,
      bars: [{ c: [64, 67, 71], r: 40 }, { c: [64, 67, 71], r: 40 }, { c: [61, 64, 67], r: 45 }, { c: [61, 64, 67], r: 45 }],
      kick: "x.....x...x.....", clap: "....x.......x...", hat: "xxxxxxxxxxxxxxxx", hatV: 0.4, ohat: "..x...x...x...x.",
      bass: { type: "funk", notes: [0, _, 12, _, _, 0, _, 0, _, 12, _, _, 10, _, 12, _] }, clav: "..x..x.x..x..x.x" },
    // Batalla: épico con tambores y bajo distorsionado
    battle: { bpm: 150, duck: 0,
      bars: [{ c: [62, 65, 69], r: 38 }, { c: [62, 65, 70], r: 34 }, { c: [60, 64, 67], r: 36 }, { c: [61, 64, 69], r: 33 }],
      kick: "x.x...x.x.x...x.", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x.", hatV: 0.6, bass: { type: "reese", pat: "x.x.x.x.x.x.x.x." },
      brass: "x..x..x.........", tomFill: 1 },
    // Sprint: drum & bass
    sprint: { bpm: 172, duck: 1,
      bars: [{ c: [56, 60, 65], r: 41 }, { c: [56, 61, 65], r: 37 }, { c: [56, 60, 63], r: 44 }, { c: [55, 58, 63], r: 39 }],
      kick: "x.........x.....", snare: "....x.......x...", hat: "..x...x...x...x.", hatV: 0.7, ohat: "......x.......x.", bass: { type: "reese", pat: "x..............." , long: 1 },
      pad: "super", padCut: 2000, padV: 0.6, arp: { pat: [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1], oct: 24, v: 0.4 } },
  };
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  W._Beat = () => Beat();

  function Beat() {
    const AC = window.AudioContext || window.webkitAudioContext;
    const B = { ctx: null, mood: null, next: null, step: 0, bar: 0, t: 0, timer: null, sfxOn: true };
    let X, master, noise, ch = {}, delay;
    B.init = () => {
      if (B.ctx || !AC) return !!B.ctx;
      X = B.ctx = new AC();
      const lim = X.createDynamicsCompressor(); lim.threshold.value = -6; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.1;
      const glue = X.createDynamicsCompressor(); glue.threshold.value = -18; glue.ratio.value = 3; glue.attack.value = 0.01; glue.release.value = 0.2;
      master = X.createGain(); master.gain.value = 0;
      master.connect(glue); glue.connect(lim); lim.connect(X.destination);
      B.an = X.createAnalyser(); B.an.fftSize = 512; lim.connect(B.an); B.buf = new Uint8Array(B.an.fftSize);
      noise = X.createBuffer(1, X.sampleRate * 2, X.sampleRate); const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      // reverb
      const len = X.sampleRate * 2.6, ir = X.createBuffer(2, len, X.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
      const rev = X.createConvolver(); rev.buffer = ir; const revG = X.createGain(); revG.gain.value = 0.9; rev.connect(revG); revG.connect(master);
      // delay
      delay = X.createDelay(2); const fb = X.createGain(); fb.gain.value = 0.33; const dlp = X.createBiquadFilter(); dlp.type = "lowpass"; dlp.frequency.value = 2800;
      delay.connect(dlp); dlp.connect(fb); fb.connect(delay); dlp.connect(master);
      const strip = (vol, r, d) => { const g = X.createGain(); g.gain.value = vol; g.connect(master); if (r) { const s = X.createGain(); s.gain.value = r; g.connect(s); s.connect(rev); } if (d) { const s = X.createGain(); s.gain.value = d; g.connect(s); s.connect(delay); } return g; };
      ch.drums = strip(0.9, 0.08); ch.snare = strip(0.8, 0.28); ch.bass = strip(0.85, 0); ch.keys = strip(0.8, 0.32, 0.12); ch.lead = strip(0.55, 0.25, 0.3); ch.fx = strip(0.7, 0.35);
      ch.duck = X.createGain(); ch.duck.connect(master); ch.pad = strip(0.5, 0.4); ch.pad.disconnect(); ch.pad.connect(ch.duck);
      const ps = X.createGain(); ps.gain.value = 0.4; ch.pad.connect(ps); ps.connect(rev);
      ch.sfx = strip(0.8, 0.3);
      const sat = X.createWaveShaper(); const cv = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = (i / 512) - 1; cv[i] = Math.tanh(x * 2.2); } sat.curve = cv; B.sat = sat;
      return true;
    };
    B.resume = () => { if (X && X.state !== "running") X.resume(); };
    const env = (g, t, a, peak, dec, hold = 0) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); if (hold) g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + dec); };
    const O = (type, f, t) => { const o = X.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); return o; };
    const F = (type, f, q = 0.7) => { const fl = X.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; return fl; };
    const G = () => X.createGain();
    const N = (t, dur) => { const s = X.createBufferSource(); s.buffer = noise; s.start(t, Math.random()); s.stop(t + dur + 0.05); return s; };
    const chain = (...n) => { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n[n.length - 1]; };

    /* batería */
    const kick = (t, v = 1) => {
      const o = O("sine", 165, t), g = G(); o.frequency.exponentialRampToValueAtTime(48, t + 0.09); chain(o, g, ch.drums); env(g, t, 0.002, 0.95 * v, 0.42); o.start(t); o.stop(t + 0.5);
      const c = N(t, 0.02), cg = G(); chain(c, F("highpass", 2500), cg, ch.drums); env(cg, t, 0.001, 0.25 * v, 0.012);
      if (B.duck) { const d = ch.duck.gain; d.cancelScheduledValues(t); d.setValueAtTime(0.25, t); d.linearRampToValueAtTime(1, t + 0.28); }
    };
    const k808 = (t, f, dur) => {
      const o = O("sine", f * 1.6, t), g = G(); o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
      const sh = X.createWaveShaper(); sh.curve = B.sat.curve; chain(o, sh, g, ch.bass); env(g, t, 0.004, 0.5, dur); o.start(t); o.stop(t + dur + 0.1);
      kick(t, 0.55);
    };
    const snare = (t, v = 1) => {
      const n = N(t, 0.25), g = G(); chain(n, F("bandpass", 1900, 0.7), g, ch.snare); env(g, t, 0.002, 0.55 * v, 0.2);
      const o = O("triangle", 200, t), og = G(); o.frequency.exponentialRampToValueAtTime(150, t + 0.08); chain(o, og, ch.snare); env(og, t, 0.002, 0.35 * v, 0.1); o.start(t); o.stop(t + 0.2);
    };
    const clap = (t) => {
      const n = N(t, 0.3), g = G(); chain(n, F("bandpass", 1250, 1.1), g, ch.snare);
      g.gain.setValueAtTime(0.0001, t); [0, 0.011, 0.022].forEach((d) => { g.gain.setValueAtTime(0.55, t + d); g.gain.exponentialRampToValueAtTime(0.08, t + d + 0.009); });
      g.gain.setValueAtTime(0.5, t + 0.033); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    };
    const rim = (t) => { const o = O("triangle", 1650, t), g = G(); chain(o, F("bandpass", 1700, 3), g, ch.drums); env(g, t, 0.001, 0.35, 0.04); o.start(t); o.stop(t + 0.08); };
    const HR = [205.3, 304.4, 369.6, 522.7, 540, 800];
    const hat = (t, open, v = 1) => {
      const g = G(), bp = F("bandpass", 10000, 0.8), hp = F("highpass", 7200); chain(bp, hp, g, ch.drums);
      HR.forEach((f) => { const o = O("square", f, t); o.connect(bp); o.start(t); o.stop(t + (open ? 0.4 : 0.08)); });
      env(g, t, 0.001, (open ? 0.16 : 0.13) * v, open ? 0.3 : 0.045);
    };
    const tick = (t, hi) => { const o = O("sine", hi ? 2300 : 1700, t), g = G(); chain(o, g, ch.drums); env(g, t, 0.001, 0.22, 0.03); o.start(t); o.stop(t + 0.06); };
    const tom = (t, f) => { const o = O("sine", f, t), g = G(); o.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.3); chain(o, g, ch.snare); env(g, t, 0.002, 0.7, 0.35); o.start(t); o.stop(t + 0.45); };
    const crackle = (t) => { const n = N(t, 0.01), g = G(); chain(n, F("highpass", 3000), g, ch.fx); env(g, t, 0.0005, 0.04 + Math.random() * 0.05, 0.004); };

    /* sintetizadores */
    const supersaw = (t, notes, dur, cut, v) => {
      const fl = F("lowpass", cut, 0.4), g = G(); chain(fl, g, ch.pad); env(g, t, 0.35, 0.11 * v, 0.6, Math.max(0, dur - 0.6));
      notes.forEach((n) => [-14, -5, 5, 14].forEach((d) => { const o = O("sawtooth", mtof(n), t); o.detune.value = d; o.connect(fl); o.start(t); o.stop(t + dur + 0.8); }));
    };
    const darkpad = (t, notes, dur, cut, v) => {
      const fl = F("lowpass", cut, 2), g = G(); fl.frequency.setValueAtTime(cut, t); fl.frequency.linearRampToValueAtTime(cut * 2.2, t + dur); chain(fl, g, ch.pad); env(g, t, 0.6, 0.12 * v, 0.6, Math.max(0, dur - 0.9));
      notes.forEach((n) => [-8, 8].forEach((d) => { const o = O("sawtooth", mtof(n - 12), t); o.detune.value = d; o.connect(fl); o.start(t); o.stop(t + dur + 0.8); }));
    };
    const ep = (t, n, dur, v = 1, dest) => { // piano eléctrico FM
      const f = mtof(n), car = O("sine", f, t), mod = O("sine", f, t), mg = G(), tine = O("sine", f * 14, t), tg = G(), g = G();
      mg.gain.setValueAtTime(f * 2.2, t); mg.gain.exponentialRampToValueAtTime(f * 0.25, t + 0.7);
      tg.gain.setValueAtTime(f * 0.9, t); tg.gain.exponentialRampToValueAtTime(1, t + 0.06);
      mod.connect(mg); mg.connect(car.frequency); tine.connect(tg); tg.connect(car.frequency);
      chain(car, g, dest || ch.keys); env(g, t, 0.004, 0.16 * v, dur);
      [car, mod, tine].forEach((o) => { o.start(t); o.stop(t + dur + 0.1); });
    };
    const bell = (t, n, v = 1) => {
      const f = mtof(n), car = O("sine", f, t), mod = O("sine", f * 3.5, t), mg = G(), g = G();
      mg.gain.setValueAtTime(f * 3, t); mg.gain.exponentialRampToValueAtTime(f * 0.1, t + 0.9);
      mod.connect(mg); mg.connect(car.frequency); chain(car, g, ch.lead); env(g, t, 0.003, 0.22 * v, 1.3);
      [car, mod].forEach((o) => { o.start(t); o.stop(t + 1.5); });
    };
    const pluck = (t, n, v = 1, dur = 0.35, dest) => {
      const fl = F("lowpass", 4200, 3), g = G(); fl.frequency.setValueAtTime(4200, t); fl.frequency.exponentialRampToValueAtTime(380, t + dur);
      chain(fl, g, dest || ch.lead); env(g, t, 0.003, 0.17 * v, dur);
      [-7, 7].forEach((d) => { const o = O("sawtooth", mtof(n), t); o.detune.value = d; o.connect(fl); o.start(t); o.stop(t + dur + 0.1); });
    };
    const clav = (t, notes) => {
      notes.forEach((n) => { const o = O("square", mtof(n), t), fl = F("bandpass", 2600, 4), g = G(); fl.frequency.setValueAtTime(2600, t); fl.frequency.exponentialRampToValueAtTime(700, t + 0.14); chain(o, fl, g, ch.lead); env(g, t, 0.002, 0.14, 0.13); o.start(t); o.stop(t + 0.2); });
    };
    const brass = (t, notes, dur) => {
      const fl = F("lowpass", 400, 2), g = G(); fl.frequency.setValueAtTime(400, t); fl.frequency.linearRampToValueAtTime(2600, t + 0.07); fl.frequency.exponentialRampToValueAtTime(900, t + dur);
      chain(fl, g, ch.lead); env(g, t, 0.03, 0.16, dur);
      notes.forEach((n) => [-6, 6].forEach((d) => { const o = O("sawtooth", mtof(n), t); o.detune.value = d; o.connect(fl); o.start(t); o.stop(t + dur + 0.1); }));
    };
    const bassNote = (t, n, dur, type) => {
      const f = mtof(n);
      if (type === "sine") { const o = O("sine", f, t), o2 = O("triangle", f, t), g = G(); chain(o, g, ch.bass); o2.connect(g); env(g, t, 0.01, 0.55, dur); [o, o2].forEach((x) => { x.start(t); x.stop(t + dur + 0.1); }); return; }
      if (type === "reese") { const fl = F("lowpass", 700, 1.5), g = G(), sh = X.createWaveShaper(); sh.curve = B.sat.curve; chain(fl, sh, g, ch.bass); env(g, t, 0.01, 0.32, dur * 0.9, dur * 0.1); [-16, 16].forEach((d) => { const o = O("sawtooth", f, t); o.detune.value = d; o.connect(fl); o.start(t); o.stop(t + dur + 0.1); }); const s = O("sine", f / 2, t), sg = G(); chain(s, sg, ch.bass); env(sg, t, 0.01, 0.35, dur); s.start(t); s.stop(t + dur + 0.1); return; }
      const fl = F("lowpass", type === "pulse" ? 300 + (B.bar % 4) * 260 : 1300, type === "funk" ? 6 : 3), g = G(); fl.frequency.setValueAtTime(fl.frequency.value, t); fl.frequency.exponentialRampToValueAtTime(type === "funk" ? 350 : 260, t + dur);
      chain(fl, g, ch.bass); env(g, t, 0.004, 0.42, dur);
      const o = O("sawtooth", f, t), s = O("sine", f, t); o.connect(fl); s.connect(g); o.start(t); o.stop(t + dur + 0.1); s.start(t); s.stop(t + dur + 0.1);
    };
    const trombone = (t, sd) => { // "wah wah wah waaah"
      [[58, 3], [57, 3], [56, 3], [55, 10]].reduce((tt, [n, len]) => {
        const dur = len * sd * 1.6, o = O("sawtooth", mtof(n), tt), fl = F("lowpass", 500, 5), g = G(), lfo = O("sine", 5.5, tt), lg = G();
        fl.frequency.setValueAtTime(400, tt); fl.frequency.linearRampToValueAtTime(1500, tt + Math.min(0.15, dur / 2)); fl.frequency.linearRampToValueAtTime(600, tt + dur);
        lg.gain.value = len > 5 ? 14 : 0; lfo.connect(lg); lg.connect(o.detune);
        chain(o, fl, g, ch.lead); env(g, tt, 0.04, 0.3, 0.12, dur - 0.16);
        [o, lfo].forEach((x) => { x.start(tt); x.stop(tt + dur + 0.2); });
        return tt + dur;
      }, t);
    };
    const riser = (t, dur) => { const n = N(t, dur), fl = F("bandpass", 300, 2), g = G(); fl.frequency.exponentialRampToValueAtTime(7000, t + dur); chain(n, fl, g, ch.fx); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + dur * 0.95); g.gain.linearRampToValueAtTime(0, t + dur); };

    function tick16(m, t, sd) {
      const s = B.step % 16, bi = B.bar % m.bars.length, bar = m.bars[bi], at = (p) => p && p[s] && p[s] !== ".";
      B.duck = !!m.duck;
      if (at(m.kick)) kick(t, m.kickV || 1);
      if (at(m.b808)) { let len = 1; while (len < 16 && !(m.b808[s + len] === "x") && s + len < 16) len++; k808(t, mtof(bar.r), len * sd * 0.95); }
      if (at(m.snare)) snare(t, m.snareSoft ? 0.55 : 1);
      if (at(m.clap)) clap(t);
      if (at(m.rim)) rim(t);
      if (at(m.hat)) { hat(t, false, m.hatV || 1); if (m.roll && bi % 2 === 1 && s >= 12) hat(t + sd / 2, false, 0.7); }
      if (at(m.ohat)) hat(t, true, 0.8);
      if (at(m.tick)) tick(t, s % 8 === 0);
      if (m.crackle && Math.random() < 0.35) crackle(t + Math.random() * sd);
      if (m.tomFill && bi === 3 && s >= 12) tom(t, [180, 150, 120, 95][s - 12]);
      if (m.riser && bi === 3 && s === 0) riser(t, sd * 16);
      if (m.trombone && B.bar % 8 === 0 && s === 0) trombone(t, sd);
      // bajo
      if (m.bass) {
        const bs = m.bass;
        if (bs.notes) { const off = bs.notes[s]; if (off != null) bassNote(t, bar.r + off, sd * 1.5, "funk"); }
        else if (bs.pat && at(bs.pat)) { const off = bs.pat[s] === "1" ? 12 : 0; bassNote(t, bar.r + off, bs.long ? sd * 15 : bs.type === "pulse" ? sd * 0.9 : sd * 1.8, bs.type); }
      }
      if (bar.walk && s % 4 === 0) bassNote(t, bar.walk[s / 4], sd * 3.6, "sine");
      // armonía
      if (m.pad && s === 0) (m.pad === "dark" ? darkpad : supersaw)(t, bar.c, sd * 16, m.padCut, m.padV || 1);
      if (at(m.keys)) bar.c.forEach((n, k) => ep(t + k * 0.012, n, s === 0 ? sd * 8 : sd * 5, 0.75 * (m.epV || 1)));
      if (m.keysLow && s === 0) ep(t, bar.r, sd * 14, 0.9 * (m.epV || 1));
      if (m.arpEp) { const k = m.arpEp[s]; if (k != null) ep(t, bar.c[k % bar.c.length] + 12, sd * 6, 0.8 * (m.epV || 1)); }
      if (m.arp) { const a = m.arp, k = a.pat[s]; const pool = a.climb ? [...bar.c, ...bar.c.map((x) => x + 12)] : bar.c; if (k != null && pool[k % pool.length] != null) pluck(t, pool[k % pool.length] + (a.climb ? 0 : a.oct), a.v, 0.16); }
      if (at(m.clav)) clav(t, bar.c);
      if (at(m.brass)) brass(t, bar.c.map((x) => x - 12), sd * 2);
      if (m.lead) { const ph = m.lead.notes[B.bar % m.lead.notes.length], n = ph && ph[s]; if (n != null) { const L = m.lead; if (L.type === "bell") bell(t, n, L.v); else if (L.type === "ep") ep(t, n, sd * 6, L.v, ch.lead); else pluck(t, n, L.v, 0.45); } }
    }
    function loop() {
      if (!X) return;
      while (B.t < X.currentTime + 0.15) {
        if (B.step % 16 === 0 && B.next) { B.mood = B.next; B.next = null; B.bar = 0; }
        const m = MOODS[B.mood]; if (!m) { B.t += 0.1; continue; }
        const sd = 60 / m.bpm / 4, sw = m.swing && B.step % 2 ? sd * m.swing : 0;
        try { tick16(m, Math.max(B.t + sw, X.currentTime + 0.005), sd); } catch (e) {}
        B.t += sd; B.step++; if (B.step % 16 === 0) B.bar++;
      }
    }
    B.setMood = (mood) => {
      if (!X) return;
      if (!B.timer) { B.mood = mood; B.step = 0; B.bar = 0; B.t = X.currentTime + 0.06; B.timer = setInterval(loop, 25); }
      else if (mood !== B.mood) { B.next = mood; B.step = Math.ceil(B.step / 16) * 16; B.t = Math.max(B.t, X.currentTime + 0.04); }
    };
    B.fade = (to, sec = 0.4) => { if (!X) return; const g = master.gain, n = X.currentTime; g.cancelScheduledValues(n); g.setValueAtTime(g.value, n); g.linearRampToValueAtTime(to, n + sec); };
    B.stop = () => { clearInterval(B.timer); B.timer = null; B.fade(0, 0.2); };
    B.sfx = (kind) => {
      if (!X || !B.sfxOn) return; const t = X.currentTime + 0.01;
      if (kind === "whoosh") { const n = N(t, 0.45), fl = F("bandpass", 350, 1.8), g = G(); fl.frequency.exponentialRampToValueAtTime(5000, t + 0.35); chain(n, fl, g, ch.sfx); env(g, t, 0.18, 0.28, 0.2); }
      if (kind === "ding") { [84, 88, 91].forEach((n, i) => { const f = mtof(n), c = O("sine", f, t + i * 0.08), m = O("sine", f * 3.5, t + i * 0.08), mg = G(), g = G(); mg.gain.value = f * 1.5; m.connect(mg); mg.connect(c.frequency); chain(c, g, ch.sfx); env(g, t + i * 0.08, 0.003, 0.25, 0.9); [c, m].forEach((o) => { o.start(t + i * 0.08); o.stop(t + 1.2); }); }); }
      if (kind === "buzz") { [0, 0.18].forEach((d) => { const o = O("sawtooth", 92, t + d), fl = F("lowpass", 900), g = G(); chain(o, fl, g, ch.sfx); env(g, t + d, 0.005, 0.22, 0.14); o.start(t + d); o.stop(t + d + 0.2); }); }
      if (kind === "pop") { const n = N(t, 0.1), g = G(); chain(n, F("highpass", 1200), g, ch.sfx); env(g, t, 0.001, 0.35, 0.07); [76, 83, 88].forEach((x, i) => { const o = O("triangle", mtof(x), t + i * 0.05), og = G(); chain(o, og, ch.sfx); env(og, t + i * 0.05, 0.002, 0.15, 0.25); o.start(t + i * 0.05); o.stop(t + 0.5); }); }
    };
    B.close = () => { B.stop(); try { X && X.close(); } catch (e) {} X = B.ctx = null; };
    B._MOODS = MOODS;
    // nivel de audio (0 a 1) para que el aura pulse con la música
    B.level = () => { if (!B.an) return 0; B.an.getByteTimeDomainData(B.buf); let m = 0; for (let i = 0; i < B.buf.length; i++) { const v = Math.abs(B.buf[i] - 128) / 128; if (v > m) m = v; } return m; };
    return B;
  }

  /* ---------------- música (YouTube, reproductor visible) ---------------- */
  function ytAPI() {
    if (window.YT && window.YT.Player) return Promise.resolve();
    if (W._ytp) return W._ytp;
    W._ytp = new Promise((res, rej) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (prev) try { prev(); } catch (e) {} res(); };
      const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.onerror = rej; document.head.appendChild(s);
    });
    return W._ytp;
  }
  function Music(ov) {
    const M = { pl: null, ready: false, on: true, started: false, want: null, cur: null, idx: 0, vt: null, B: Beat() };
    const npT = ov.querySelector(".wr-np b"), npA = ov.querySelector(".wr-np span"), hint = ov.querySelector(".wr-ythint");
    const label = (key, extra) => { const s = SONGS[key]; npT.textContent = s ? s.t : "—"; npA.textContent = extra || (s ? s.a : ""); };
    const isYT = (k) => SONGS[k] && SONGS[k].ids;
    const ramp = (to, ms, cb) => { clearInterval(M.vt); if (!M.pl || !M.pl.getVolume) { cb && cb(); return; } let v = M.pl.getVolume() || 0; const st = (to - v) / Math.max(1, ms / 40); M.vt = setInterval(() => { v += st; if ((st >= 0 && v >= to) || (st < 0 && v <= to)) { v = to; clearInterval(M.vt); cb && cb(); } try { M.pl.setVolume(Math.round(v)); } catch (e) {} }, 40); };
    const ytPause = () => { clearInterval(M.vt); try { M.pl && M.pl.pauseVideo(); } catch (e) {} };
    const load = () => {
      const s = SONGS[M.cur]; if (!s) return;
      const id = s.ids[M.idx]; if (!id) { label(M.cur, "No disponible aquí"); M.B.setMood("hype"); M.B.fade(0.55); return; }
      try { M.pl.unMute(); M.pl.setVolume(0); M.pl.loadVideoById({ videoId: id, startSeconds: s.s || 0 }); } catch (e) {}
      label(M.cur);
      setTimeout(() => ramp(85, 900), 400);
      setTimeout(() => { try { if (M.on && M.cur && isYT(M.cur) && M.pl.getPlayerState() !== 1 && M.pl.getPlayerState() !== 3) hint.classList.add("on"); } catch (e) {} }, 3500);
    };
    M.play = (key) => {
      if (key) M.want = key;
      if (!M.want) return;
      const yt = isYT(M.want);
      ov.classList.toggle("ytoff", !yt);
      label(M.want);
      if (!M.on || !M.started) return;
      if (!yt) { // beat propio
        hint.classList.remove("on");
        if (M.cur && isYT(M.cur)) ytPause();
        M.cur = M.want; M.B.resume(); M.B.setMood(SONGS[M.want].beat); M.B.fade(0.55, 0.5); ov.classList.add("playing");
        return;
      }
      M.B.fade(0, 0.4);
      if (!M.ready) return;
      if (M.cur === M.want) { try { if (M.pl.getPlayerState() !== 1) M.pl.playVideo(); } catch (e) {} return; }
      M.cur = M.want; M.idx = 0; load();
    };
    M.start = () => {
      if (M.started) return false; M.started = true;
      if (M.B.init()) M.B.resume();
      M.play(); return true;
    };
    M.sfx = (k) => { if (M.on && M.started) M.B.sfx(k); };
    M.toggle = () => {
      M.on = !M.on; ov.classList.toggle("nomus", !M.on);
      if (!M.on) { ytPause(); M.B.fade(0, 0.2); ov.classList.remove("playing"); }
      else if (M.started) { const k = M.want; M.cur = isYT(k) ? M.cur : null; if (isYT(k) && M.cur === k) { try { M.pl.playVideo(); } catch (e) {} } else M.play(k); }
      return M.on;
    };
    M.level = () => { if (!M.on || !M.started) return 0; if (M.cur && isYT(M.cur)) { const t = performance.now() / 1000; return ov.classList.contains("playing") ? 0.35 + 0.3 * Math.max(0, Math.sin(t * 2 * Math.PI * 1.9)) : 0; } return Math.min(1, M.B.level() * 1.6); };
    M.destroy = () => { clearInterval(M.vt); M.B.close(); try { M.pl && M.pl.destroy(); } catch (e) {} };
    ytAPI().then(() => {
      M.pl = new YT.Player(ov.querySelector(".wr-ytbox"), {
        width: 200, height: 200, playerVars: { playsinline: 1, rel: 0, modestbranding: 1, controls: 1, fs: 0, iv_load_policy: 3 },
        events: {
          onReady: () => { M.ready = true; if (M.started && isYT(M.want)) M.play(); },
          onError: () => { M.idx++; load(); },
          onStateChange: (e) => { if (isYT(M.cur)) ov.classList.toggle("playing", e.data === 1); if (e.data === 1) hint.classList.remove("on"); if (e.data === 0 && M.cur && isYT(M.cur)) { const s = SONGS[M.cur]; try { M.pl.seekTo(s.s || 0); M.pl.playVideo(); } catch (x) {} } },
        },
      });
    }).catch(() => { M.ytDead = true; });
    return M;
  }

  /* ---------------- confeti ---------------- */
  function confetti(cv, colors) {
    const ctx = cv.getContext("2d"); if (!ctx) return;
    const Wd = (cv.width = cv.clientWidth * (window.devicePixelRatio || 1)), Hd = (cv.height = cv.clientHeight * (window.devicePixelRatio || 1));
    const ps = [...Array(160)].map(() => ({ x: Wd / 2 + (Math.random() - 0.5) * Wd * 0.3, y: Hd * 0.55, vx: (Math.random() - 0.5) * Wd * 0.03, vy: -Math.random() * Hd * 0.028 - Hd * 0.01, s: (6 + Math.random() * 8) * (window.devicePixelRatio || 1), r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: colors[Math.floor(Math.random() * colors.length)], sh: Math.random() < 0.5 }));
    let t = 0; cancelAnimationFrame(cv._raf);
    const step = () => {
      ctx.clearRect(0, 0, Wd, Hd); t++;
      ps.forEach((p) => { p.vy += Hd * 0.0009; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; if (p.sh) ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); else { ctx.beginPath(); ctx.arc(0, 0, p.s / 2.4, 0, 7); ctx.fill(); } ctx.restore(); });
      if (t < 220) cv._raf = requestAnimationFrame(step); else ctx.clearRect(0, 0, Wd, Hd);
    };
    step();
  }


  /* ---------------- visor tipo historias ---------------- */
  // Ajusta la tarjeta de 1080×1920 a la pantalla. Con zoom el navegador dibuja al tamaño real
  // (con transform: scale, Safari dibujaba capas enormes y en iPhone se podía quedar sin memoria).
  const ZOOM = (() => { try { return CSS.supports("zoom", "0.5") && !/Firefox\/(\d+)/.test(navigator.userAgent); } catch (e) { return false; } })();
  // "Atrás" del celular (gesto de la orilla en iPhone, botón en Android) cierra el Wrapped en lugar de sacarte del sitio
  function guardBack(onBack) {
    let done = false;
    try { history.pushState({ lbwr: 1 }, ""); } catch (e) {}
    const pop = () => { if (done) return; done = true; window.removeEventListener("popstate", pop); onBack(); };
    window.addEventListener("popstate", pop);
    return () => { if (done) return; done = true; window.removeEventListener("popstate", pop); try { if (history.state && history.state.lbwr) history.back(); } catch (e) {} };
  }
  function fitStage(stage, scale) {
    const s = Math.min(stage.clientWidth / 1080, stage.clientHeight / 1920);
    if (!s || !isFinite(s)) return;
    scale.style.width = "1080px"; scale.style.height = "1920px";
    if (ZOOM) { scale.style.transform = "none"; scale.style.zoom = s; scale.style.marginLeft = (stage.clientWidth - 1080 * s) / 2 / s + "px"; }
    else { scale.style.zoom = ""; scale.style.transform = `scale(${s})`; scale.style.marginLeft = (stage.clientWidth - 1080 * s) / 2 + "px"; }
  }
  W.open = function (D, cards, title) {
    cards = cards.map((c) => (typeof c === "string" ? { h: c } : c));
    let i = 0;
    const ov = document.createElement("div");
    ov.className = "wr-ov";
    ov.innerHTML = `<div class="wr-bars">${cards.map(() => "<i><b></b></i>").join("")}</div>
      <div class="wr-stage"><div class="wr-scale"></div><canvas class="wr-conf"></canvas></div>
      <div class="wr-dock">
        <div class="wr-yt"><div class="wr-ytbox"></div></div>
        <div class="wr-dinfo">
          <div class="wr-np"><div class="wr-eq"><i></i><i></i><i></i><i></i></div><div><b>Música</b><span>Toca la tarjeta para arrancar</span></div></div>
          <div class="wr-ythint">Si no suena, dale play al video. A veces YouTube pone un anuncio antes.</div>
          <div class="wr-btns"><button data-a="mus">Música: sí</button><button data-a="img">Guardar</button><button data-a="close">Cerrar</button></div>
        </div>
      </div>`;
    document.body.appendChild(ov);
    document.body.style.overflow = "hidden";
    const scale = ov.querySelector(".wr-scale"), stage = ov.querySelector(".wr-stage"), cv = ov.querySelector(".wr-conf");
    const M = Music(ov); W._M = M;
    let alive = true;
    const fit = () => fitStage(stage, scale);
    const boom = () => confetti(cv, ["#CCEC74", "#F4948C", "#A0A0F4", "#3DDC97", "#4C7DFF", "#FF6FB5"]);
    // El aura pulsa con la música y sigue al dedo
    let mx = 0, my = 0, tmx = 0, tmy = 0, lv = 0;
    const loop = () => {
      if (!alive) return;
      const l = M.level ? M.level() : 0; lv = lv * 0.8 + l * 0.2;
      mx += (tmx - mx) * 0.08; my += (tmy - my) * 0.08;
      const au = scale.querySelector(".wr-aura");
      if (au) au.style.transform = `translate3d(${(mx * 40).toFixed(1)}px,${(my * 40).toFixed(1)}px,0) scale(${(1 + lv * 0.18).toFixed(3)})`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    stage.addEventListener("pointermove", (e) => { const r = stage.getBoundingClientRect(); tmx = ((e.clientX - r.left) / r.width - 0.5) * 2; tmy = ((e.clientY - r.top) / r.height - 0.5) * 2; });
    const show = () => {
      const c = cards[i];
      scale.innerHTML = c.h;
      ov.querySelectorAll(".wr-bars i").forEach((b, k) => { b.classList.toggle("done", k < i); b.classList.toggle("on", k === i); });
      ov.querySelector('[data-a="img"]').textContent = c.kind === "summary" ? "Compartir resumen" : "Guardar";
      scale.querySelectorAll("[data-count]").forEach((el) => { const n = Number(el.dataset.count); if (!n) return; const t0 = performance.now(); const step = (t) => { const p = Math.min(1, (t - t0) / 1100); el.textContent = fmt(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); });
      // preguntas: adivina antes de ver
      const g = scale.querySelector(".wr-guess");
      if (g) {
        const rv = scale.querySelector(".wr-reveal"); rv.classList.add("hid");
        g.onclick = (e) => { const b = e.target.closest("button"); if (!b || g.dataset.done) return; e.stopPropagation(); g.dataset.done = 1; g.querySelectorAll("button").forEach((x) => x.classList.add(x.dataset.w === g.dataset.ans ? "ok" : x === b ? "no" : "off")); rv.classList.remove("hid"); if (b.dataset.w === g.dataset.ans) { M.sfx("ding"); boom(); } else M.sfx("buzz"); };
      }
      // sobre de cromos
      const pk = scale.querySelector("[data-pack]");
      if (pk) pk.onclick = (e) => {
        if (!pk.classList.contains("open")) { if (!e.target.closest(".wr-pk-foil")) return; e.stopPropagation(); pk.classList.add("open"); M.sfx("pop"); setTimeout(boom, 350); return; }
        const ch = e.target.closest(".wr-chromo"); if (!ch) return;
        e.stopPropagation();
        const was = ch.classList.contains("focus"); pk.querySelectorAll(".wr-chromo").forEach((x) => x.classList.remove("focus")); if (!was) ch.classList.add("focus");
      };
      // caja de discos
      const cr = scale.querySelector("[data-crate]");
      if (cr) cr.onclick = (e) => { if (!e.target.closest(".wr-vy")) return; e.stopPropagation(); const items = [...cr.querySelectorAll(".wr-vy")]; const n = items.length; items.forEach((x) => { const k = (Number(x.style.getPropertyValue("--i")) + n - 1) % n; x.style.setProperty("--i", k); }); M.sfx("whoosh"); };
      if (c.conf) setTimeout(() => { M.sfx("pop"); boom(); }, 700);
      if (c.song) M.play(c.song);
      fit();
    };
    const close = () => { if (!alive) return; alive = false; unguard(); M.destroy(); cancelAnimationFrame(cv._raf); ov.remove(); document.body.style.overflow = ""; window.removeEventListener("resize", fit); document.removeEventListener("keydown", key); };
    const unguard = guardBack(() => close());
    const key = (e) => { if (e.key === "ArrowRight") next(); if (e.key === "ArrowLeft") prev(); if (e.key === "Escape") close(); };
    // El primer toque solo prende la música; se avisa en pantalla para que no parezca atorado
    const started = () => { const t = scale.querySelector(".wr-tap"); if (t) t.innerHTML = "<i></i>Toca a la derecha para seguir<span>o desliza hacia la izquierda</span>"; };
    const next = () => { if (M.start()) { started(); return; } if (i < cards.length - 1) { i++; M.sfx("whoosh"); show(); } };
    const prev = () => { if (M.start()) { started(); return; } if (i > 0) { i--; M.sfx("whoosh"); show(); } };
    // toque o deslizamiento (como en Spotify)
    let sx = null, sy = null, swiped = false;
    stage.addEventListener("pointerdown", (e) => { sx = e.clientX; sy = e.clientY; swiped = false; });
    stage.addEventListener("pointercancel", () => { sx = null; });
    stage.addEventListener("pointerup", (e) => {
      if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { swiped = true; if (dx < 0) next(); else prev(); }
      else if (dy < -60 && Math.abs(dy) > Math.abs(dx)) { swiped = true; next(); }
    });
    stage.onclick = (e) => { if (swiped) { swiped = false; return; } const x = e.clientX - stage.getBoundingClientRect().left; if (x < stage.clientWidth / 3) prev(); else next(); };
    ov.querySelector('[data-a="close"]').onclick = close;
    ov.querySelector('[data-a="mus"]').onclick = (e) => { const on = M.toggle(); e.target.textContent = "Música: " + (on ? "sí" : "no"); setTimeout(fit, 50); };
    ov.querySelector('[data-a="img"]').onclick = () => { const html = cards[i].h; UI.makeImage(`<div class="wr-export">${html}</div>`, `wrapped-${(title || "liga").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${cards[i].kind === "summary" ? "resumen" : i + 1}`); };
    window.addEventListener("resize", fit);
    try { new ResizeObserver(fit).observe(stage); } catch (e) {}
    document.addEventListener("keydown", key);
    show();
  };
  // Abre un Wrapped de equipo después de preparar las edades de los jugadores
  W.openTeam = async function (D, r) { UI.toast("Preparando tu Wrapped…"); await W.prep(D); W.open(D, W.teamCards(D, r), UI.tName(D, r)); };

  /* =================================================================
     WRAPPED PARTY · quiz de la liga (24 horas, un intento por persona)
     Se guarda en la misma hoja que la encuesta (semana 9000 + temporada)
     ================================================================= */
  const PQ = (W.party = {});
  PQ.week = (D) => 9000 + (Number(D.season) % 1000);
  PQ.window = () => { const a = new Date(CFG.partyOpen || CFG.wrappedUnlock || "2027-01-06T00:00:00-06:00"); return { a, b: new Date(a.getTime() + (CFG.partyHours || 24) * 3600e3) }; };
  PQ.questions = function (D) {
    if (D._quiz) return D._quiz;
    // Si el comisionado ya congeló el quiz en config.js, se usa tal cual (así una corrección de Sleeper no cambia las respuestas a media Party)
    const FZ = CFG.quizFrozen;
    if (FZ && String(FZ.season) === String(D.season) && Array.isArray(FZ.items) && FZ.items.length) {
      return (D._quiz = FZ.items.map((q, k) => ({ id: "q" + (k + 1), q: q.q, ans: String(q.ans), opts: q.opts.map((o, j) => ({ v: String(o.v), t: o.t, o: o.o || "", n: j + 1 })) })));
    }
    const F = features(D), R = rngS(Number(D.season) * 31 + D.rids.length);
    const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    const teamQ = (q, f, hi = true) => { const s = D.rids.slice().sort((a, b) => (hi ? f(b) - f(a) : f(a) - f(b))); const ans = s[0]; return { q, ans: String(ans), opts: shuffle([ans, s[1], s[2], s[Math.floor(s.length / 2)]]).map((r) => ({ v: String(r), t: UI.tName(D, r), o: UI.oName(D, r) })) }; };
    const out = [];
    out.push(teamQ("¿Quién dejó más puntos en la banca?", (r) => F[r].bench));
    out.push(teamQ("¿Quién hizo más movidas en el waiver?", (r) => F[r].moves));
    const hiW = D.records.games.map((g) => [{ r: g.a, v: g.pa }, { r: g.b, v: g.pb }]).flat().sort((a, b) => b.v - a.v);
    if (hiW.length) { const best = {}; hiW.forEach((x) => { if (best[x.r] == null) best[x.r] = x.v; }); out.push(teamQ("¿Quién anotó más puntos en una sola semana?", (r) => best[r] || 0)); }
    out.push(teamQ("¿Quién fue el más suertudo (ganó más de lo que merecía)?", (r) => F[r].luck));
    out.push(teamQ("¿Quién recibió más puntos en contra?", (r) => F[r].pa));
    const by = {}; D.playedWeeks.forEach((w) => D.rids.forEach((r) => { const e = D.weeks[w][r]; if (!e) return; e.starters.forEach((p, i) => (by[p] = (by[p] || 0) + (e.sp[i] || 0))); }));
    const tp = Object.entries(by).sort((a, b) => b[1] - a[1]);
    if (tp.length > 6) out.push({ q: "¿Qué jugador sumó más puntos como titular en la liga?", ans: tp[0][0], opts: shuffle([tp[0][0], tp[1][0], tp[2][0], tp[5][0]]).map((p) => ({ v: p, t: D.players[p] ? D.players[p].name : p, o: D.players[p] ? D.players[p].pos + " · " + D.players[p].team : "" })) });
    const nt = D.trades.length; out.push({ q: "¿Cuántos trades hubo en toda la temporada?", ans: String(nt), opts: shuffle([nt, nt + 2, Math.max(0, nt - 2) === nt ? nt + 4 : Math.max(0, nt - 2), nt + 5]).map((x) => ({ v: String(x), t: String(x) + " trades" })) });
    const lw = D.playedWeeks.map((w) => ({ w, v: LB.util.avg(D.rids.map((x) => D.tw[x][w] && D.tw[x][w].pf).filter((x) => x != null)) })).sort((a, b) => b.v - a.v);
    if (lw.length > 4) out.push({ q: "¿En qué semana se anotaron más puntos en la liga?", ans: String(lw[0].w), opts: shuffle([lw[0], lw[1], lw[Math.floor(lw.length / 2)], lw[lw.length - 1]]).map((x) => ({ v: String(x.w), t: "Semana " + x.w })) });
    out.forEach((q, k) => { q.id = "q" + (k + 1); q.opts.forEach((o, j) => (o.n = j + 1)); });
    return (D._quiz = out);
  };
  const API = () => CFG.accessLogUrl;
  const me = () => (LB.polls ? LB.polls.me() : null);
  async function answers(D) { if (!API()) return []; try { const j = await fetch(`${API()}?type=votes&week=${PQ.week(D)}&t=${Date.now()}`).then((r) => r.json()); return j.rows || []; } catch (e) { return []; } }
  function send(D, qid, n) { const m = me(); if (!m || !API()) return; fetch(API(), { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ type: "vote", week: PQ.week(D), match: qid, pick: n, user: m.user, name: m.name, id: m.id, ts: new Date().toISOString() }) }).catch(() => {}); }
  // Marcador: solo cuentan las respuestas dentro de las 24 horas (la primera de cada pregunta)
  // Para congelar: copia el resultado en config.js como quizFrozen
  PQ.snapshot = (D) => { delete D._quiz; const save = CFG.quizFrozen; CFG.quizFrozen = null; const items = PQ.questions(D).map((q) => ({ q: q.q, ans: q.ans, opts: q.opts.map((o) => ({ v: o.v, t: o.t, o: o.o || "" })) })); CFG.quizFrozen = save; delete D._quiz; return { season: D.season, frozenAt: new Date().toISOString(), lastWeek: D.lastScored, items }; };
  PQ.board = function (D, rows) {
    const { a, b } = PQ.window(), Q = PQ.questions(D);
    const first = {};
    rows.slice().sort((x, y) => new Date(x.ts) - new Date(y.ts)).forEach((v) => { const t = new Date(v.ts); if (t < a || t > b) return; const k = v.voter + "|" + v.match; if (!first[k]) first[k] = v; });
    const P = {}, perQ = {};
    Object.values(first).forEach((v) => {
      const q = Q.find((x) => x.id === v.match); if (!q) return;
      const opt = q.opts.find((o) => o.n === v.pick), ok = opt && opt.v === q.ans;
      const p = (P[v.voter] = P[v.voter] || { name: v.name, ok: 0, n: 0, last: 0 }); p.n++; if (ok) p.ok++; p.last = Math.max(p.last, new Date(v.ts).getTime()); p.name = v.name || p.name;
      const s = (perQ[q.id] = perQ[q.id] || { ok: 0, n: 0, by: {} }); s.n++; if (ok) s.ok++; s.by[v.pick] = (s.by[v.pick] || 0) + 1;
    });
    const list = Object.entries(P).map(([k, v]) => ({ key: k, ...v })).sort((x, y) => y.ok - x.ok || x.last - y.last);
    return { list, perQ, first };
  };
  PQ.play = async function (D, preview) {
    const Q = PQ.questions(D), m = me();
    const ov = document.createElement("div"); ov.className = "wr-ov pq-ov";
    ov.innerHTML = `<div class="wr-stage"><div class="wr-scale"></div><canvas class="wr-conf"></canvas></div><div class="wr-dock pq-dock"><div class="wr-btns"><button data-a="close">Cerrar</button></div></div>`;
    document.body.appendChild(ov); document.body.style.overflow = "hidden";
    const scale = ov.querySelector(".wr-scale"), stage = ov.querySelector(".wr-stage");
    const fit = () => fitStage(stage, scale);
    let shut = false;
    const close = () => { if (shut) return; shut = true; unguard(); ov.remove(); document.body.style.overflow = ""; window.removeEventListener("resize", fit); };
    const unguard = guardBack(() => close());
    ov.querySelector('[data-a="close"]').onclick = close; window.addEventListener("resize", fit);
    // Mientras responde la hoja de Google (1–2 s) se ve una tarjeta de "cargando" y no una pantalla vacía
    scale.innerHTML = card({ ac: "lav", seed: 880 }, `${kick("Wrapped Party")}${title("Cargando preguntas…", 120)}`, D, "Un momento").h; fit();
    let rows = await answers(D), k = 0, score = 0;
    const done = PQ.board(D, rows).first;
    const mine = (qid) => m && done[m.key + "|" + qid];
    const paint = (html) => { scale.innerHTML = html; fit(); };
    const ask = () => {
      if (k >= Q.length) return end();
      const q = Q[k], prev = mine(q.id);
      paint(card({ ac: ["lime", "coral", "lav"][k % 3], seed: 900 + k }, `${kick(`Wrapped Party · pregunta ${k + 1} de ${Q.length}`)}${title(esc(q.q), 108)}<div class="pq-opts">${q.opts.map((o) => `<button data-n="${o.n}"><b>${esc(o.t)}</b>${o.o ? `<span>${esc(o.o)}</span>` : ""}</button>`).join("")}</div>${prev ? line("Ya contestaste esta pregunta.", "dim") : ""}`, D, preview ? "Vista previa · no cuenta" : "Un solo intento").h);
      const box = scale.querySelector(".pq-opts");
      const reveal = async (n, already) => {
        const opt = q.opts.find((o) => o.n === n), ok = opt && opt.v === q.ans;
        if (!already) { if (ok) score++; if (!preview) send(D, q.id, n); }
        box.querySelectorAll("button").forEach((b) => { const o = q.opts.find((x) => x.n === Number(b.dataset.n)); b.classList.add(o.v === q.ans ? "ok" : Number(b.dataset.n) === n ? "no" : "off"); b.disabled = true; });
        rows = await answers(D);
        const st = PQ.board(D, rows).perQ[q.id];
        if (st) box.querySelectorAll("button").forEach((b) => { const c = st.by[b.dataset.n] || 0; b.insertAdjacentHTML("beforeend", `<em>${Math.round((c / st.n) * 100)}%</em>`); });
        box.insertAdjacentHTML("afterend", `<div class="pq-next">${line(`${ok ? "¡Correcto!" : "No."} ${st ? `Le atinó el ${Math.round((st.ok / st.n) * 100)}% de la liga.` : ""}`, "lg")}<button class="pq-go">${k < Q.length - 1 ? "Siguiente" : "Ver resultados"}</button></div>`);
        scale.querySelector(".pq-go").onclick = () => { k++; ask(); };
      };
      if (prev) { reveal(prev.pick, true); return; }
      box.onclick = (e) => { const b = e.target.closest("button[data-n]"); if (!b || box.dataset.done) return; box.dataset.done = 1; reveal(Number(b.dataset.n), false); };
    };
    const end = async () => {
      rows = await answers(D);
      const B = PQ.board(D, rows);
      const mineRow = m ? B.list.findIndex((x) => x.key === m.key) : -1;
      const total = mineRow >= 0 ? B.list[mineRow].ok : score;
      paint(card({ ac: "lime", seed: 990, conf: true }, `${kick("Wrapped Party")}${big(total, `<small>de ${Q.length}</small>`)}${line(mineRow >= 0 ? `Vas en el lugar <b>${mineRow + 1}</b> de ${B.list.length}.` : preview ? "Vista previa: no se guardó." : "", "lg")}
        <div class="wr-list">${B.list.slice(0, 10).map((p, i) => `<div style="--i:${i}"><span>${i + 1}. ${esc(p.name)}</span><b>${p.ok}/${p.n}</b></div>`).join("") || '<div><span>Todavía nadie juega</span><b></b></div>'}</div>`, D, "Wrapped Party").h);
      confetti(ov.querySelector(".wr-conf") || document.createElement("canvas"), ["#CCEC74", "#F4948C", "#A0A0F4"]);
    };
    ask();
  };
  PQ.renderBlock = async function (D, el, preview) {
    if (!el) return;
    const { a, b } = PQ.window(), now = Date.now();
    const fmtD = (d) => d.toLocaleString("es-MX", { timeZone: "America/Mexico_City", weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }).replace(/\.$/, "");
    const openNow = now >= a && now <= b;
    const over = now > b;
    let html = `<div class="pq-blk"><div class="pq-k">Wrapped Party</div><div class="pq-t">¿Quién conoce mejor la liga?</div>`;
    if (!API()) { el.innerHTML = ""; return; }
    if (over) {
      const B = PQ.board(D, await answers(D)), Q = PQ.questions(D);
      const hard = Object.entries(B.perQ).sort((x, y) => x[1].ok / x[1].n - y[1].ok / y[1].n)[0];
      const fast = B.list.slice().sort((x, y) => x.last - y.last)[0];
      html += `<p>Terminó el ${esc(fmtD(b))}. Jugaron ${B.list.length}.</p>
        ${B.list.length ? `<div class="pq-aw"><div><span>El que más sabe</span><b>${esc(B.list[0].name)}</b><em>${B.list[0].ok}/${B.list[0].n}</em></div>${fast ? `<div><span>El más rápido</span><b>${esc(fast.name)}</b></div>` : ""}<div><span>¿Seguro está en la liga?</span><b>${esc(B.list[B.list.length - 1].name)}</b><em>${B.list[B.list.length - 1].ok}/${B.list[B.list.length - 1].n}</em></div>${hard ? `<div><span>La pregunta imposible</span><b>${esc((Q.find((q) => q.id === hard[0]) || {}).q || "")}</b><em>${Math.round((hard[1].ok / hard[1].n) * 100)}% acertó</em></div>` : ""}</div>
        <div class="pq-board">${B.list.map((p, i) => `<div><span>${i + 1}. ${esc(p.name)}</span><b>${p.ok}/${p.n}</b></div>`).join("")}</div>` : ""}`;
    } else if (openNow || preview) {
      html += `<p>${openNow ? `Abierto hasta el <b>${esc(fmtD(b))}</b>. ${PQ.questions(D).length} preguntas sobre la temporada, un solo intento.` : `Se abre el <b>${esc(fmtD(a))}</b> por 24 horas. Vista previa del comisionado: no cuenta.`}</p><button class="btn pri" id="pqPlay">${openNow ? "Jugar" : "Probar (vista previa)"}</button>`;
    } else {
      html += `<p>Se abre el <b>${esc(fmtD(a))}</b> y dura 24 horas. ${PQ.questions(D).length} preguntas sobre la temporada.</p>`;
    }
    el.innerHTML = html + "</div>";
    const bt = el.querySelector("#pqPlay"); if (bt) bt.onclick = () => PQ.play(D, !openNow);
  };
  /* ---------------- sección en el sitio ---------------- */
  W.render = function (D, el, opts = {}) {
    const unlock = W.unlockAt();
    const open = opts.preview || W.isOpen();
    const m = (location.hash || "").match(/^#wrapped-([A-Za-z0-9]+)$/);
    const code = m ? m[1] : null;
    const rid = code ? W.ridForCode(D, code) : null;
    const fecha = unlock.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const PIN_HASH = "6aaf1778";
    const pinHash = (v) => (LB.util.hashStr("lb-" + v) >>> 0).toString(16).padStart(8, "0").slice(0, 8);
    let commish = false; try { commish = sessionStorage.getItem("lb-pin") === PIN_HASH; } catch (e) {}
    if (!open && commish && !rid) {
      el.innerHTML = `<div class="h2">Wrapped ${esc(D.season)} · vista del comisionado</div><p class="sub">Solo tú lo ves. Para la liga se abre el <b>${esc(fecha)}</b>. Datos hasta la semana ${D.lastScored}. Súbele al volumen.</p>
        <div class="wr-entry"><button class="btn pri" id="wrLeague">Wrapped de la liga</button><button class="btn" id="wrLock">Salir de la vista previa</button></div><div id="pqBlk"></div>
        <div class="card" style="margin-top:16px"><div class="h3">Wrapped de cada equipo</div><div class="wr-entry" style="margin-top:8px">${D.standings.map((x) => `<button class="btn" data-wr="${x.rid}">${T(D, x.rid)}</button>`).join("")}</div></div>`;
      el.querySelector("#wrLeague").onclick = () => W.open(D, W.leagueCards(D), "liga");
      el.querySelectorAll("[data-wr]").forEach((b) => (b.onclick = () => W.openTeam(D, Number(b.dataset.wr))));
      PQ.renderBlock(D, el.querySelector("#pqBlk"), true);
      el.querySelector("#wrLock").onclick = () => { try { sessionStorage.removeItem("lb-pin"); } catch (e) {} W.render(D, el, opts); };
      return;
    }
    if (!open) {
      el.innerHTML = `<div class="wr-lock"><img src="${esc(CFG.logo || "")}" alt=""><div class="h2">Wrapped ${esc(D.season)}</div><p class="sub">Tu temporada, contada como nunca. Con música. Se abre el <b>${esc(fecha)}</b>, dos días después de la final.</p><div class="wr-count" id="wrCount"></div><p class="small muted">Cada manager recibe su link privado. El Wrapped de la liga se abre para todos el mismo día.</p>
        <details class="wr-pin"><summary class="small muted">Acceso del comisionado</summary><div class="wr-entry" style="justify-content:center;margin-top:10px"><input id="wrPin" type="password" inputmode="numeric" autocomplete="off" placeholder="Contraseña" style="padding:9px 12px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--tx);font:inherit;width:140px"><button class="btn pri" id="wrPinBtn">Entrar</button></div><p class="small" id="wrPinErr" style="display:none;color:var(--coral)">Contraseña incorrecta.</p></details></div>`;
      const tick = () => { const ms = unlock - Date.now(); if (ms <= 0) return W.render(D, el); const d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5), mi = Math.floor((ms % 36e5) / 6e4); const c = document.getElementById("wrCount"); if (c) c.innerHTML = `<div><b>${d}</b><span>días</span></div><div><b>${h}</b><span>horas</span></div><div><b>${mi}</b><span>min</span></div>`; };
      tick(); clearInterval(W._t); W._t = setInterval(tick, 30000);
      const go = () => { if (pinHash(el.querySelector("#wrPin").value.trim()) === PIN_HASH) { try { sessionStorage.setItem("lb-pin", PIN_HASH); } catch (e) {} W.render(D, el, opts); } else el.querySelector("#wrPinErr").style.display = "block"; };
      el.querySelector("#wrPinBtn").onclick = go;
      el.querySelector("#wrPin").onkeydown = (e) => { if (e.key === "Enter") go(); };
      return;
    }
    el.innerHTML = `<div class="h2">Wrapped ${esc(D.season)}</div><p class="sub">${opts.preview ? "Vista previa privada con los datos hasta la semana " + D.lastScored + "." : "La temporada se acabó. Así nos fue."} Súbele al volumen.</p>
      <div class="wr-entry"><button class="btn pri" id="wrLeague">Ver el Wrapped de la liga</button>
      ${rid ? `<button class="btn pri" id="wrMine">Ver el Wrapped de ${T(D, rid)}</button>` : `<p class="small muted" style="margin:10px 0 0">Tu Wrapped personal se abre con el link que te mandó el comisionado.</p>`}</div><div id="pqBlk"></div>`;
    el.querySelector("#wrLeague").onclick = () => W.open(D, W.leagueCards(D), "liga");
    const b = el.querySelector("#wrMine"); if (b) b.onclick = () => W.openTeam(D, rid);
    PQ.renderBlock(D, el.querySelector("#pqBlk"), !!opts.preview);
    if (rid && opts.autoOpen !== false && !W._opened) { W._opened = true; W.openTeam(D, rid); }
  };
})();
