/* =================================================================
   SIMULADOR DE PLAYOFFS · "¿Y si…?"
   Escoge quién gana cada partido que falta y mira cómo cambian
   las probabilidades y qué necesita cada equipo.
   Los partidos sin escoger se simulan (5,000 veces).
   ================================================================= */
(function () {
  const LB = window.LB, UI = LB.ui;
  const { esc, pct } = UI;
  const S = (LB.oddsSim = {});
  const N = 5000;
  const KEY = "lb-oddsim";

  function run(D, picks) {
    const rem = D.sim.remaining, model = D.sim.model, P = D.playoffTeams;
    const rand = LB.util.rng("whatif-" + D.lastScored);
    const gauss = () => { let u = 0, v = 0; while (!u) u = rand(); while (!v) v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const out = {}; D.rids.forEach((r) => (out[r] = { in: 0, bye: 0, first: 0 }));
    const focusStats = {}; // rid -> {byWins:{k:[in,n]}, cond:{gi:{a:[in,n],b:[in,n]}}}
    D.rids.forEach((r) => { focusStats[r] = { byWins: {}, cond: {} }; rem.forEach((g, i) => { if (picks[i] == null) focusStats[r].cond[i] = { a: [0, 0], b: [0, 0] }; }); });
    const base = {}; D.standings.forEach((s) => (base[s.rid] = { w: s.W + (s.T || 0) / 2, pf: s.pf }));
    for (let n = 0; n < N; n++) {
      const rec = {}, won = {};
      D.rids.forEach((r) => { rec[r] = { w: base[r].w, pf: base[r].pf }; won[r] = 0; });
      const outs = new Array(rem.length);
      rem.forEach((g, i) => {
        const pa = model[g.a].mean + model[g.a].sd * gauss(), pb = model[g.b].mean + model[g.b].sd * gauss();
        rec[g.a].pf += pa; rec[g.b].pf += pb;
        const aw = picks[i] === "a" ? true : picks[i] === "b" ? false : pa > pb;
        outs[i] = aw;
        if (aw) { rec[g.a].w++; won[g.a]++; } else { rec[g.b].w++; won[g.b]++; }
      });
      const ord = D.rids.slice().sort((a, b) => rec[b].w - rec[a].w || rec[b].pf - rec[a].pf);
      const made = new Set(ord.slice(0, P));
      ord.forEach((r, i) => { if (i < P) out[r].in++; if (i < 2) out[r].bye++; if (i === 0) out[r].first++; });
      D.rids.forEach((r) => {
        const fs = focusStats[r], c = (fs.byWins[won[r]] = fs.byWins[won[r]] || [0, 0]);
        c[1]++; if (made.has(r)) c[0]++;
        for (const gi in fs.cond) { const o = fs.cond[gi][outs[gi] ? "a" : "b"]; o[1]++; if (made.has(r)) o[0]++; }
      });
    }
    D.rids.forEach((r) => { out[r].in /= N; out[r].bye /= N; out[r].first /= N; });
    return { out, focusStats };
  }

  function needs(D, r, res, picks) {
    const rem = D.sim.remaining, fs = res.focusStats[r], p = res.out[r].in;
    const mine = rem.map((g, i) => ({ g, i })).filter((x) => x.g.a === r || x.g.b === r);
    const free = mine.filter((x) => picks[x.i] == null);
    const forcedW = mine.filter((x) => picks[x.i] != null && ((picks[x.i] === "a") === (x.g.a === r))).length;
    const lines = [];
    if (p >= 0.9995) lines.push(`<b>Adentro.</b> Con estos resultados entra a playoffs pase lo que pase.`);
    else if (p <= 0.0005) lines.push(`<b>Fuera.</b> Con estos resultados no hay forma de que entre.`);
    else {
      const ks = Object.keys(fs.byWins).map(Number).sort((a, b) => b - a);
      const rows = ks.map((k) => { const c = fs.byWins[k]; return { k, p: c[0] / c[1] }; });
      const total = mine.length;
      lines.push(rows.map((x) => `<span class="chip">Gana ${x.k} de ${total}: <b>${pct(x.p)}</b></span>`).join(""));
      const helps = Object.keys(fs.cond).map(Number).filter((gi) => rem[gi].a !== r && rem[gi].b !== r).map((gi) => {
        const o = fs.cond[gi], pa = o.a[1] ? o.a[0] / o.a[1] : 0, pb = o.b[1] ? o.b[0] / o.b[1] : 0;
        return { gi, root: pa >= pb ? rem[gi].a : rem[gi].b, side: pa >= pb ? "a" : "b", d: Math.abs(pa - pb) };
      }).filter((h) => h.d >= 0.02).sort((a, b) => b.d - a.d).slice(0, 3);
      if (helps.length) lines.push(`Le conviene que ganen: ${helps.map((h) => `<b>${esc(UI.tName(D, h.root))}</b> <span class="faint">(sem ${rem[h.gi].w}, +${Math.round(h.d * 100)} pts %)</span>`).join(", ")}.`);
      if (free.length && fs.byWins[forcedW + free.length]) { const c = fs.byWins[forcedW + free.length]; const pw = c[0] / c[1]; if (pw >= 0.9995) lines.push(`Si gana sus ${free.length === 1 ? "partido" : free.length + " partidos"} que faltan, <b>entra seguro</b>.`); }
    }
    return lines.map((l) => `<p>${l}</p>`).join("");
  }

  S.mount = function (D, el) {
    if (!el) return;
    const rem = D.sim.remaining;
    if (!rem.length) { el.innerHTML = ""; return; }
    let picks = {};
    try { const sv = JSON.parse(sessionStorage.getItem(KEY) || "{}"); if (sv.w === D.lastScored) picks = sv.p || {}; } catch (e) {}
    const me = window.LBGate && window.LBGate.me();
    let focus = (me && me.user && D.rids.find((r) => D.teams[r].owners.some((o) => o.toLowerCase() === me.user.toLowerCase()))) || UI.myRid(D) || D.standings[0].rid;
    const base = D.sim.out;
    const weeks = [...new Set(rem.map((g) => g.w))];
    const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ w: D.lastScored, p: picks })); } catch (e) {} };

    const gameRow = (g, i) => {
      const wa = D.sim.model[g.a].mean, wb = D.sim.model[g.b].mean;
      const pk = picks[i];
      const t = (r, side) => `<button class="os-t ${pk === side ? "on" : ""} ${pk && pk !== side ? "off" : ""}" data-g="${i}" data-s="${side}">${UI.avatar(D.teams[r], "sm")}<span>${esc(UI.tName(D, r))}</span></button>`;
      return `<div class="os-g">${t(g.a, "a")}<button class="os-q ${pk ? "" : "on"}" data-g="${i}" data-s="" title="Sin decidir">?</button>${t(g.b, "b")}</div>`;
    };
    const paint = () => {
      const res = run(D, picks);
      const ord = D.rids.slice().sort((a, b) => res.out[b].in - res.out[a].in || res.out[b].bye - res.out[a].bye);
      const nPicked = Object.values(picks).filter(Boolean).length;
      const rows = ord.map((r, i) => {
        const p = res.out[r].in, d = p - base[r].playoff;
        const tag = p >= 0.9995 ? '<span class="pill g">Adentro</span>' : p <= 0.0005 ? '<span class="pill b">Fuera</span>' : "";
        return `<div class="os-r ${r === focus ? "focus" : ""}" data-f="${r}"><span class="faint num" style="width:18px">${i + 1}</span>${UI.teamCell(D, r, { sm: true })}<span class="sp"></span>${tag}
          <div class="os-bar"><i style="width:${(p * 100).toFixed(1)}%"></i></div><b class="num os-p">${pct(p)}</b><span class="os-d ${Math.abs(d) < 0.005 ? "" : d > 0 ? "up" : "dn"}">${Math.abs(d) < 0.005 ? "=" : (d > 0 ? "+" : "−") + Math.round(Math.abs(d) * 100)}</span></div>`;
      }).join("");
      el.innerHTML = `<div class="os">
        <div class="row" style="align-items:flex-end"><div><div class="h3" style="margin:0">Simulador: ¿y si…?</div><p class="sub" style="margin:4px 0 0">Escoge quién gana los partidos que faltan. Lo que dejes en <b>?</b> se simula ${N.toLocaleString("es-MX")} veces.</p></div></div>
        <div class="os-wrap">
          <div class="os-games">${weeks.map((w) => `<div class="os-w">Semana ${w}</div>${rem.map((g, i) => (g.w === w ? gameRow(g, i) : "")).join("")}`).join("")}
            <div class="os-act"><button class="btn" id="osReset">Reiniciar</button><button class="btn" id="osFav">Que ganen los favoritos</button></div></div>
          <div class="os-res"><div class="os-rh"><span>Probabilidad de playoffs${nPicked ? ` con tus ${nPicked} resultado${nPicked === 1 ? "" : "s"}` : ""}</span><span class="faint">vs hoy</span></div>${rows}
            <div class="os-need"><div class="row"><b>¿Qué necesita?</b><span class="sp"></span><select id="osFocus">${D.standings.map((s) => `<option value="${s.rid}" ${s.rid === focus ? "selected" : ""}>${esc(UI.tName(D, s.rid))}</option>`).join("")}</select></div>
              ${needs(D, focus, res, picks)}
              <button class="btn pri" id="osBest" style="margin-top:6px">Ponme el mejor escenario para ${esc(UI.tName(D, focus))}</button></div></div>
        </div></div>`;
      el.querySelectorAll("[data-g]").forEach((b) => (b.onclick = () => { const i = Number(b.dataset.g); if (b.dataset.s) picks[i] = picks[i] === b.dataset.s ? null : b.dataset.s; else picks[i] = null; save(); paint(); }));
      el.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => { focus = Number(b.dataset.f); paint(); }));
      el.querySelector("#osFocus").onchange = (e) => { focus = Number(e.target.value); paint(); };
      el.querySelector("#osReset").onclick = () => { picks = {}; save(); paint(); };
      el.querySelector("#osFav").onclick = () => { rem.forEach((g, i) => { picks[i] = D.sim.model[g.a].mean >= D.sim.model[g.b].mean ? "a" : "b"; }); save(); paint(); };
      el.querySelector("#osBest").onclick = () => {
        // sus partidos: los gana; los demás: el resultado que más le ayuda (dos pasadas)
        rem.forEach((g, i) => { if (g.a === focus) picks[i] = "a"; else if (g.b === focus) picks[i] = "b"; });
        for (let pass = 0; pass < 2; pass++) {
          const r = run(D, picks), cond = r.focusStats[focus].cond;
          Object.keys(cond).forEach((gi) => { const o = cond[gi], pa = o.a[1] ? o.a[0] / o.a[1] : 0, pb = o.b[1] ? o.b[0] / o.b[1] : 0; if (Math.abs(pa - pb) > 0.001) picks[gi] = pa >= pb ? "a" : "b"; });
        }
        save(); paint();
        UI.toast("Listo: el mejor escenario para " + UI.tName(D, focus));
      };
    };
    paint();
  };
})();
