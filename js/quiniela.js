/* =================================================================
   QUINIELA DE PLAYOFFS (estilo March Madness)
   - Cada persona llena su llave antes de que empiecen los playoffs
   - Ronda 1 = 1 pt, semifinal = 2 pts, campeón = 4 pts (máx. 10)
   - Desempate: puntos totales de la final
   - Picks ocultos hasta el cierre; después, tabla en vivo
   La semifinal se re-siembra como en Sleeper: el 1 juega contra
   el sembrado más bajo que siga vivo.
   ================================================================= */
(function () {
  const LB = window.LB, UI = LB.ui, CFG = window.LB_CONFIG;
  const { esc } = UI;
  const Q = (LB.quiniela = {});
  const API = () => CFG.accessLogUrl;
  const LKEY = "lb-quiniela";
  const PTS = { r1: 1, r2: 2, ch: 4 };

  function structure(D) {
    const seeds = D.standings.slice(0, D.playoffTeams).map((s) => s.rid);
    const seedOf = (r) => seeds.indexOf(r) + 1;
    const b1 = (D.bracket || []).filter((m) => m.r === 1 && !m.p && m.t1 != null && m.t2 != null);
    const r1 = b1.length === 2 && D.lastScored >= D.regEnd ? b1.map((m) => [m.t1, m.t2]) : [[seeds[2], seeds[5]], [seeds[3], seeds[4]]];
    r1.forEach((m) => m.sort((a, b) => seedOf(a) - seedOf(b)));
    return { seeds, seedOf, r1, byes: [seeds[0], seeds[1]] };
  }
  function r2Pairs(S, w1) { // w1: [ganador m1, ganador m2]
    if (w1.some((x) => x == null)) return [[S.byes[0], null], [S.byes[1], null]];
    const [lo, hi] = w1.slice().sort((a, b) => S.seedOf(b) - S.seedOf(a)); // lo = sembrado más bajo
    return [[S.byes[0], lo], [S.byes[1], hi]];
  }
  function actual(D) {
    const B = (D.bracket || []).filter((m) => !m.p || m.p === 1);
    const done = (m) => m.w != null && D.regEnd + m.r <= D.lastScored;
    const r1 = B.filter((m) => m.r === 1 && done(m)).map((m) => m.w);
    const r2 = B.filter((m) => m.r === 2 && done(m)).map((m) => m.w);
    const f = B.find((m) => m.p === 1);
    const ch = f && done(f) ? f.w : null;
    const fw = f ? D.regEnd + f.r : null;
    const total = f && ch && D.weeks[fw] ? ((D.weeks[fw][f.t1] || {}).pts || 0) + ((D.weeks[fw][f.t2] || {}).pts || 0) : null;
    const lost = new Set(B.filter(done).map((m) => m.l));
    return { r1, r2, ch, total, lost, r1done: B.filter((m) => m.r === 1).every(done) && B.some((m) => m.r === 1), r2done: B.filter((m) => m.r === 2).every(done) && B.some((m) => m.r === 2) };
  }
  Q.score = function (D, p) {
    const A = actual(D);
    let pts = 0, max = 0;
    (p.r1 || []).forEach((r) => { if (A.r1.includes(r)) pts += PTS.r1; else if (!A.r1done && !A.lost.has(r)) max += PTS.r1; });
    (p.r2 || []).forEach((r) => { if (A.r2.includes(r)) pts += PTS.r2; else if (!A.r2done && !A.lost.has(r)) max += PTS.r2; });
    if (p.ch != null) { if (A.ch === p.ch) pts += PTS.ch; else if (A.ch == null && !A.lost.has(p.ch)) max += PTS.ch; }
    return { pts, max: pts + max, A };
  };

  const me = () => (LB.polls ? LB.polls.me() : null);
  async function fetchAll(voter) {
    if (!API()) return { rows: [] };
    try { return await fetch(`${API()}?type=bracket${voter ? "&voter=" + encodeURIComponent(voter) : ""}&t=${Date.now()}`).then((r) => r.json()); } catch (e) { return { rows: [], error: 1 }; }
  }
  async function save(picks, tiebreak) {
    const m = me(); if (!m) return false;
    try { await fetch(API(), { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ type: "bracket", picks, tiebreak, user: m.user, name: m.name, id: m.id }) }); return true; } catch (e) { return false; }
  }
  const commish = () => { try { return sessionStorage.getItem("lb-pin") === "6aaf1778"; } catch (e) { return false; } };

  /* --- piezas --- */
  const teamBtn = (D, S, r, on, off, attrs, mark) => r == null
    ? `<div class="qn-t empty"><span>Por definirse</span></div>`
    : `<button class="qn-t ${on ? "on" : ""} ${off ? "off" : ""} ${mark || ""}" ${attrs || ""}><span class="qn-s">${S.seedOf(r) || ""}</span>${UI.avatar(D.teams[r], "sm")}<span class="qn-n">${esc(UI.tName(D, r))}</span>${on ? `<i class="qn-ck">${IC("check", 14)}</i>` : ""}</button>`;

  function editor(D, S, p, locked, preview) {
    const r2 = r2Pairs(S, p.r1);
    const fin = [p.r2[0], p.r2[1]];
    const m1 = S.r1.map((m, i) => `<div class="qn-m"><div class="qn-mh">Partido ${i + 1}</div>${m.map((r) => teamBtn(D, S, r, p.r1[i] === r, p.r1[i] != null && p.r1[i] !== r, locked ? "disabled" : `data-r="r1" data-i="${i}" data-t="${r}"`)).join("")}</div>`).join("");
    const m2 = r2.map((m, i) => `<div class="qn-m"><div class="qn-mh">Semifinal ${i + 1}</div>${m.map((r) => teamBtn(D, S, r, r != null && p.r2[i] === r, p.r2[i] != null && p.r2[i] !== r, locked || r == null || m.includes(null) ? "disabled" : `data-r="r2" data-i="${i}" data-t="${r}"`)).join("")}</div>`).join("");
    const mf = `<div class="qn-m"><div class="qn-mh">Final</div>${fin.map((r) => teamBtn(D, S, r, r != null && p.ch === r, p.ch != null && p.ch !== r, locked || fin.includes(null) ? "disabled" : `data-r="ch" data-t="${r}"`)).join("")}</div>`;
    const champ = p.ch != null ? `<div class="qn-champ">${UI.avatar(D.teams[p.ch])}<div><span>Tu campeón</span><b>${esc(UI.tName(D, p.ch))}</b></div></div>` : `<div class="qn-champ empty"><div><span>Tu campeón</span><b>Escoge la final</b></div></div>`;
    return `<div class="qn-br">
        <div class="qn-col"><div class="qn-rh">Ronda 1 · Semana ${D.regEnd + 1} <em>1 pt</em></div>${m1}<p class="qn-bye">Descansan: ${S.byes.map((r) => `<b>${S.seedOf(r)}</b> ${esc(UI.tName(D, r))}`).join(" y ")}</p></div>
        <div class="qn-col"><div class="qn-rh">Semifinales · Semana ${D.regEnd + 2} <em>2 pts</em></div>${m2}<p class="qn-bye">El 1 juega contra el sembrado más bajo que gane.</p></div>
        <div class="qn-col"><div class="qn-rh">Final · Semana ${D.regEnd + 3} <em>4 pts</em></div>${mf}${champ}</div>
      </div>
      <div class="qn-tb"><label>Desempate: puntos totales de la final (los dos equipos juntos)<input id="qnTb" type="number" inputmode="numeric" min="0" max="600" placeholder="Ej. 245" value="${p.tb || ""}" ${locked ? "disabled" : ""}></label></div>
      ${locked ? "" : `<div class="row" style="margin-top:12px"><button class="btn pri" id="qnSave" ${preview ? "disabled" : ""}>${preview ? "Vista previa (no se guarda)" : "Guardar mi quiniela"}</button><span class="small muted" id="qnMsg"></span></div>`}`;
  }

  function pickedView(D, S, p, A) {
    const mark = (r, list, done) => (list.includes(r) ? "ok" : done || A.lost.has(r) ? "no" : "");
    const row = (label, arr, list, done) => `<div class="qn-pv"><span>${label}</span>${arr.filter((r) => r != null).map((r) => `<span class="qn-pk ${mark(r, list, done)}">${UI.avatar(D.teams[r], "sm")}${esc(UI.tName(D, r))}</span>`).join("")}</div>`;
    return row("Ronda 1", p.r1 || [], A.r1, A.r1done) + row("Semifinales", p.r2 || [], A.r2, A.r2done) + row("Campeón", [p.ch], A.ch != null ? [A.ch] : [], A.ch != null);
  }

  /* --- sección --- */
  Q.render = async function (D, el) {
    const S = structure(D);
    const L = LB.polls ? await LB.polls.lockAt(D, D.regEnd + 1) : null;
    const lockTxt = L ? LB.polls.fmtLock(L.at) : "el inicio de la semana " + (D.regEnd + 1);
    const dot = (t) => (/\.$/.test(t) ? "" : "."); // "p.m." ya trae punto
    const seedsFinal = D.lastScored >= D.regEnd;
    const locked = L ? L.closed : D.lastScored > D.regEnd;
    const preview = !seedsFinal && commish();
    const m = me();
    const head = `<div class="h2">Quiniela de playoffs</div><p class="sub">Llena tu llave antes de que empiecen los playoffs. Ronda 1 vale 1 punto, cada semifinal 2 y el campeón 4. Desempate: los puntos totales de la final.</p>`;
    if (!API() || (LB.polls && !(await LB.polls.ready()))) { el.innerHTML = head + `<div class="qn-info">La quiniela se activa en cuanto el comisionado actualice la hoja de Google.</div>`; return; }

    // Antes de que termine la temporada regular
    if (!seedsFinal && !preview) {
      const p = { r1: [null, null], r2: [null, null], ch: null };
      el.innerHTML = head + `<div class="qn-info"><b>Se abre al terminar la semana ${D.regEnd}</b>, cuando queden definidos los ${D.playoffTeams} sembrados. Cierra el <b>${esc(lockTxt)}</b>${dot(lockTxt)}</div>
        <div class="h3">Así se vería con la tabla de hoy</div><div class="qn-ro">${editor(D, S, p, true, false)}</div>`;
      return;
    }

    // Después del cierre: tabla y picks de todos
    if (locked) {
      el.innerHTML = head + `<p class="muted">Cargando quinielas…</p>`;
      const j = await fetchAll();
      const rows = (j.rows || []).map((r) => { let p = {}; try { p = JSON.parse(r.picks || "{}"); } catch (e) {} return { ...r, p, sc: Q.score(D, p) }; });
      const A = actual(D);
      rows.sort((a, b) => b.sc.pts - a.sc.pts || (A.total != null ? Math.abs((a.tiebreak || 0) - A.total) - Math.abs((b.tiebreak || 0) - A.total) : b.sc.max - a.sc.max));
      el.innerHTML = head + `<div class="qn-info">Cerró el ${esc(lockTxt)}${dot(lockTxt)} ${rows.length} quiniela${rows.length === 1 ? "" : "s"}.${A.ch != null ? ` Campeón: <b>${esc(UI.tName(D, A.ch))}</b>${A.total != null ? ` · la final sumó ${Math.round(A.total)} puntos` : ""}.` : ""}</div>
        ${rows.length ? `<div class="qn-lb">${rows.map((r, i) => `<details class="qn-row ${m && r.voter === m.key ? "me" : ""}"><summary><span class="qn-rk">${i + 1}</span><b>${esc(r.name || r.voter)}</b><span class="sp"></span>${r.p.ch != null ? `<span class="qn-cp">${UI.avatar(D.teams[r.p.ch], "sm")}</span>` : ""}<span class="qn-pt"><b>${r.sc.pts}</b><small>máx ${r.sc.max}</small></span></summary>
          <div class="qn-det">${pickedView(D, S, r.p, A)}<p class="small muted" style="margin:6px 0 0">Desempate: ${r.tiebreak || "—"} puntos en la final</p></div></details>`).join("")}</div>` : '<p class="muted">Nadie llenó la quiniela.</p>'}`;
      return;
    }

    // Abierta: editor
    let p = { r1: [null, null], r2: [null, null], ch: null, tb: "" };
    try { const sv = JSON.parse(localStorage.getItem(LKEY) || "null"); if (sv && sv.season === D.season && !preview) p = sv.p; } catch (e) {}
    const paint = (others) => {
      el.innerHTML = head + `<div class="qn-info">${preview ? "<b>Vista previa del comisionado</b> con la tabla de hoy; no se guarda. " : ""}Cierra el <b>${esc(lockTxt)}</b>${dot(lockTxt)} Puedes cambiarla hasta entonces; nadie ve tus picks antes del cierre.</div>
        ${editor(D, S, p, false, preview)}
        ${others && others.length ? `<p class="small muted" style="margin-top:16px">Ya la llenaron (${others.length}): ${others.map((r) => esc(r.name || r.voter)).join(", ")}</p>` : ""}`;
      el.querySelectorAll(".qn-t[data-r]").forEach((b) => (b.onclick = () => {
        const r = Number(b.dataset.t), k = b.dataset.r, i = Number(b.dataset.i);
        if (k === "r1") { if (p.r1[i] !== r) { p.r1[i] = r; p.r2 = [null, null]; p.ch = null; } }
        else if (k === "r2") { if (p.r2[i] !== r) { p.r2[i] = r; p.ch = null; } }
        else p.ch = r;
        paint(others);
      }));
      const tb = el.querySelector("#qnTb"); if (tb) tb.oninput = () => { p.tb = tb.value; };
      const sv = el.querySelector("#qnSave");
      if (sv && !preview) sv.onclick = async () => {
        const msg = el.querySelector("#qnMsg");
        if (!m) { msg.textContent = "Entra con tu nombre para guardar."; return; }
        if (p.r1.includes(null) || p.r2.includes(null) || p.ch == null) { msg.textContent = "Te faltan partidos por escoger."; return; }
        if (!p.tb) { msg.textContent = "Pon tu desempate (puntos de la final)."; return; }
        sv.disabled = true; msg.textContent = "Guardando…";
        const ok = await save({ r1: p.r1, r2: p.r2, ch: p.ch }, Number(p.tb));
        try { localStorage.setItem(LKEY, JSON.stringify({ season: D.season, p })); } catch (e) {}
        setTimeout(async () => {
          const j = await fetchAll(m.key);
          const mine = (j.rows || []).find((r) => r.voter === m.key);
          msg.textContent = mine ? `Guardada · ${new Date(mine.ts).toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" })}` : ok ? "Enviada. Si no aparece, intenta de nuevo." : "No se pudo guardar. Revisa tu conexión.";
          sv.disabled = false;
          others = (j.rows || []);
          const keep = msg.textContent; paint(others); const mm = el.querySelector("#qnMsg"); if (mm) mm.textContent = keep;
        }, 2500);
      };
    };
    paint([]);
    if (!preview && m) {
      const j = await fetchAll(m.key);
      const mine = (j.rows || []).find((r) => r.voter === m.key);
      if (mine && mine.picks && !(localStorage.getItem(LKEY))) { try { const pk = JSON.parse(mine.picks); p = { ...pk, tb: mine.tiebreak || "" }; } catch (e) {} }
      paint(j.rows || []);
    }
  };
})();
