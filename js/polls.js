/* =================================================================
   ENCUESTA POR PARTIDO · ¿Quién gana?
   - Un voto por persona (se puede cambiar hasta el cierre)
   - Resultados visibles después de votar; públicos (se ve quién votó)
   - Cierra con el primer partido NFL de la semana
   - Se actualiza en vivo cada 20 segundos
   Guarda en la hoja de Google (tools/registro-accesos.gs)
   ================================================================= */
(function () {
  const LB = window.LB, UI = LB.ui, CFG = window.LB_CONFIG;
  const { esc } = UI;
  const P = (LB.polls = {});
  const API = () => CFG.accessLogUrl;
  const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

  P.key = (g) => (g.a < g.b ? `r${g.a}v${g.b}` : `r${g.b}v${g.a}`);
  const me = () => { const m = window.LBGate && window.LBGate.me(); return m ? { user: m.user || "", name: m.name, id: m.id, key: (m.user ? m.user : "n:" + m.name).toLowerCase() } : null; };
  P.me = me;

  /* --- cierre: kickoff del primer partido NFL de la semana --- */
  let sched = null;
  async function schedule(season) {
    if (sched) return sched;
    const c = LS.get("lb-sched-" + season);
    if (c && Date.now() - c.at < 3 * 3600e3) return (sched = c.data);
    try {
      const data = JSON.parse(await LB.fetchSleeper(`https://api.sleeper.app/schedule/nfl/regular/${season}`));
      LS.set("lb-sched-" + season, { at: Date.now(), data });
      return (sched = data);
    } catch (e) { return (sched = c ? c.data : []); }
  }
  // Jueves/miércoles: partido nocturno (7:15 pm CDMX). Otro día: 11:00 am CDMX (lo más temprano posible).
  P.lockAt = async function (D, week) {
    const s = await schedule(D.season);
    const g = s.filter((x) => Number(x.week) === Number(week));
    if (!g.length) return null;
    const first = g.map((x) => x.date).sort()[0];
    const dow = new Date(first + "T12:00:00-06:00").getUTCDay();
    const lock = new Date(`${first}T${dow === 4 || dow === 3 ? "19:15" : "11:00"}:00-06:00`);
    const started = g.some((x) => x.status && x.status !== "pre_game");
    return { at: lock, started, closed: started || Date.now() >= lock.getTime() };
  };
  P.fmtLock = (d) => d.toLocaleString("es-MX", { timeZone: "America/Mexico_City", weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

  /* --- votos --- */
  const cache = {};
  // La hoja necesita la versión 2 del script; si no la tiene, la encuesta no se muestra
  let readyP = null;
  P.ready = function () {
    if (!API()) return Promise.resolve(false);
    if (!readyP) readyP = fetch(`${API()}?type=votes&week=-1&t=${Date.now()}`).then((r) => r.json()).then((j) => !j.error && Array.isArray(j.rows)).catch(() => false);
    return readyP;
  };
  P.fetch = async function (week) {
    if (!API()) return [];
    try {
      const j = await fetch(`${API()}?type=votes&week=${week || ""}&t=${Date.now()}`).then((r) => r.json());
      cache[week || "all"] = j.rows || [];
    } catch (e) {}
    return cache[week || "all"] || [];
  };
  // Último voto de cada persona por partido, solo los hechos antes del cierre
  P.tally = function (rows, lockAt) {
    const last = {};
    rows.forEach((v) => {
      const t = new Date(v.ts).getTime();
      if (lockAt && t > lockAt.getTime()) return;
      const k = v.match + "|" + v.voter;
      if (!last[k] || new Date(last[k].ts) < new Date(v.ts)) last[k] = v;
    });
    const by = {};
    Object.values(last).forEach((v) => { (by[v.match] = by[v.match] || []).push(v); });
    return by;
  };
  const pending = {}; // votos propios aún no confirmados por la hoja
  async function vote(week, match, pick) {
    const m = me(); if (!m || !API()) return;
    const ts = new Date().toISOString();
    pending[week + "|" + match] = { week, match, pick, voter: m.key, name: m.name, ts };
    const mine = LS.get("lb-votes") || {}; mine[week + "|" + match] = pick; LS.set("lb-votes", mine);
    try { await fetch(API(), { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ type: "vote", week, match, pick, user: m.user, name: m.name, id: m.id, ts }) }); }
    catch (e) { UI.toast("No se pudo mandar tu voto. Revisa tu conexión."); }
  }

  /* --- dibujo --- */
  const nick = (v) => esc(v.name || v.voter);
  function block(D, w, g, votes, L, played, winner, force) {
    const k = P.key(g), m = me();
    const list = (votes[k] || []).slice();
    const pend = pending[w + "|" + k];
    if (pend && m) { const i = list.findIndex((v) => v.voter === m.key); if (i >= 0) list[i] = { ...list[i], pick: pend.pick }; else list.push(pend); }
    const mine = m ? list.find((v) => v.voter === m.key) : null;
    const closed = L ? L.closed : played;
    const A = list.filter((v) => v.pick === g.a), B = list.filter((v) => v.pick === g.b), n = list.length;
    const pa = n ? A.length / n : 0.5;
    const showRes = (!!mine || closed) && !force;
    const ca = UI.color(g.a), cb = UI.color(g.b);
    const head = `<div class="pl-h"><b>¿Quién gana?</b><span>${n} voto${n === 1 ? "" : "s"}${L ? closed ? " · votación cerrada" : " · cierra " + esc(P.fmtLock(L.at)) : ""}</span></div>`;
    if (!showRes) {
      return `${head}<div class="pl-btns"><button data-pv="${g.a}" style="--c:${ca}">${UI.avatar(D.teams[g.a], "sm")}<span>${esc(UI.tName(D, g.a))}</span></button><button data-pv="${g.b}" style="--c:${cb}">${UI.avatar(D.teams[g.b], "sm")}<span>${esc(UI.tName(D, g.b))}</span></button></div>
        <p class="pl-note">${force ? "Escoge de nuevo." : m ? "Vota para ver qué opina la liga." : "Entra con tu nombre para votar."}</p>`;
    }
    const chips = (arr, side) => arr.map((v) => `<span class="pl-chip ${m && v.voter === m.key ? "me" : ""} ${played && winner != null ? (v.pick === winner ? "ok" : "no") : ""}">${nick(v)}</span>`).join("") || `<span class="pl-none">Nadie</span>`;
    return `${head}
      <div class="pl-res">
        <div class="pl-pct"><b style="color:${ca}">${n ? Math.round(pa * 100) : 0}%</b><span>${esc(UI.tName(D, g.a))}</span></div>
        <div class="pl-pct r"><b style="color:${cb}">${n ? 100 - Math.round(pa * 100) : 0}%</b><span>${esc(UI.tName(D, g.b))}</span></div>
      </div>
      <div class="pl-bar"><i style="width:${n ? pa * 100 : 50}%;background:${ca}"></i><i style="width:${n ? (1 - pa) * 100 : 50}%;background:${cb}"></i>${n ? `<em style="left:${pa * 100}%"></em>` : ""}</div>
      <div class="pl-who"><div>${chips(A)}</div><div class="r">${chips(B)}</div></div>
      ${played && winner != null && n ? `<p class="pl-note"><b>Ganó ${esc(UI.tName(D, winner))}.</b> Acertaron ${(winner === g.a ? A : B).length} de ${n}.</p>` : ""}
      ${mine && !closed ? `<p class="pl-note">Votaste por <b>${esc(UI.tName(D, mine.pick))}</b>. <button class="pl-chg" data-pchg="1">Cambiar voto</button></p>` : ""}`;
  }

  /* --- imagen de todos los votos de la semana --- */
  function imageHTML(D, w, games, votes0, L, played) {
    const m = me(), votes = {};
    Object.keys(votes0).forEach((k) => (votes[k] = votes0[k].slice()));
    Object.values(pending).forEach((p) => { if (p.week !== w || !m) return; const arr = (votes[p.match] = votes[p.match] || []); const i = arr.findIndex((v) => v.voter === m.key); if (i >= 0) arr[i] = { ...arr[i], pick: p.pick }; else arr.push(p); });
    const rows = games.map((g) => {
      const list = votes[P.key(g)] || [], n = list.length;
      const A = list.filter((v) => v.pick === g.a), B = list.filter((v) => v.pick === g.b);
      const pa = n ? A.length / n : 0.5, ca = UI.color(g.a), cb = UI.color(g.b);
      const tw = D.tw[g.a] && D.tw[g.a][w];
      const win = played && tw && tw.res ? (tw.res === "W" ? g.a : tw.res === "L" ? g.b : null) : null;
      const names = (arr) => arr.map((v) => `<span style="display:inline-block;font-size:19px;padding:3px 12px;border-radius:999px;margin:3px 3px 0 0;background:${win == null ? "#DDD6C6" : v.pick === win ? "#CFE0D6" : "#E3DDD0"};color:#22201C;${win != null && v.pick !== win ? "text-decoration:line-through;opacity:.6;" : ""}">${nick(v)}</span>`).join("") || '<span style="font-size:19px;color:#8A857C">Nadie</span>';
      const side = (r, p, c, right) => `<div style="min-width:0;text-align:${right ? "right" : "left"}"><div style="font-family:var(--fh);font-weight:700;font-size:64px;line-height:1;color:${c}">${n ? Math.round(p * 100) : 0}%</div><div style="font-size:24px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${win === r ? "✓ " : ""}${esc(UI.tName(D, r))}</div></div>`;
      return `<div style="padding:18px 0 20px;border-bottom:1.5px solid #CFC6B5">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">${side(g.a, pa, ca, false)}${side(g.b, 1 - pa, cb, true)}</div>
        <div style="display:flex;height:22px;border-radius:11px;overflow:hidden;margin:12px 0 10px;background:#D3CAB8"><div style="width:${n ? pa * 100 : 50}%;background:${ca}"></div><div style="width:${n ? (1 - pa) * 100 : 50}%;background:${cb}"></div></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px"><div>${names(A)}</div><div style="text-align:right">${names(B)}</div></div></div>`;
    }).join("");
    const people = new Set(); Object.values(votes).forEach((a) => a.forEach((v) => people.add(v.voter)));
    const sub = `<div style="font-size:24px;color:#5F5B54;margin:-6px 0 6px">${people.size} ${people.size === 1 ? "persona votó" : "personas votaron"}${L ? (L.closed ? " · votación cerrada" : " · cierra " + esc(P.fmtLock(L.at))) : ""}</div>`;
    return UI.icFrame(D, `Semana ${w} · Encuesta`, "¿Quién gana?", sub + rows);
  }

  P.imageHTML = imageHTML;

  /* --- montaje en Semana --- */
  let timer = null, current = null;
  P.mount = async function (D, w, root) {
    clearInterval(timer);
    const boxes = [...root.querySelectorAll(".poll[data-pm]")];
    const head = root.querySelector("#pollHead");
    if (!boxes.length || !API() || !(await P.ready())) { boxes.forEach((b) => b.remove()); if (head) head.remove(); return; }
    current = { D, w, root };
    const L = await P.lockAt(D, w);
    const played = w <= D.lastScored;
    const games = D.games[w];
    let votes = {};
    const changing = new Set();
    const paint = () => {
      if (!current || current.root !== root || !document.body.contains(root)) { clearInterval(timer); return; }
      const people = new Set(); Object.values(votes).forEach((arr) => arr.forEach((v) => people.add(v.voter)));
      const m = me();
      const votedAll = m && games.every((g) => (votes[P.key(g)] || []).some((v) => v.voter === m.key) || pending[w + "|" + P.key(g)]);
      const canImg = (L && L.closed) || played || votedAll;
      if (head) {
        head.innerHTML = `<div class="pl-top"><div><b>Encuesta de la semana ${w}</b><span>${people.size} ${people.size === 1 ? "persona ha" : "personas han"} votado${L ? L.closed ? " · cerrada" : " · cierra " + esc(P.fmtLock(L.at)) : ""}</span></div>${!L || !L.closed ? '<i class="pl-live">En vivo</i>' : ""}<button class="btn pl-img" id="pollImg" ${canImg ? "" : "disabled"} title="${canImg ? "Imagen con todos los votos" : "Vota en todos los partidos para ver la imagen"}">${IC("image", 15)} Imagen</button></div>${canImg ? "" : '<p class="pl-note" style="margin:6px 0 0">Vota en todos los partidos para sacar la imagen con todos los votos.</p>'}`;
        const ib = head.querySelector("#pollImg");
        if (ib && canImg) ib.onclick = () => UI.makeImage(imageHTML(D, w, games, votes, L, played), `encuesta-semana-${w}`);
      }
      boxes.forEach((box) => {
        const g = games.find((x) => P.key(x) === box.dataset.pm); if (!g) return;
        const tw = D.tw[g.a] && D.tw[g.a][w];
        const winner = played && tw && tw.res ? (tw.res === "W" ? g.a : tw.res === "L" ? g.b : null) : null;
        box.innerHTML = block(D, w, g, votes, L, played, winner, changing.has(box.dataset.pm));
        box.querySelectorAll("[data-pv]").forEach((b) => (b.onclick = async (e) => {
          e.stopPropagation();
          if (L && L.closed) return UI.toast("La votación ya cerró.");
          changing.delete(box.dataset.pm);
          vote(w, box.dataset.pm, Number(b.dataset.pv));
          paint();
          setTimeout(refresh, 2500); setTimeout(refresh, 7000);
        }));
        const ch = box.querySelector("[data-pchg]");
        if (ch) ch.onclick = (e) => { e.stopPropagation(); changing.add(box.dataset.pm); paint(); };
      });
    };
    const refresh = async () => {
      const rows = await P.fetch(w);
      votes = P.tally(rows, L ? L.at : null);
      const m = me();
      // los votos pendientes se limpian cuando la hoja ya los tiene
      Object.keys(pending).forEach((k) => { const p = pending[k]; if (p.week === w && m && (votes[p.match] || []).some((v) => v.voter === m.key && v.pick === p.pick)) delete pending[k]; });
      paint();
    };
    paint();
    await refresh();
    if (!L || !L.closed) timer = setInterval(() => { if (location.hash.replace("#", "") === "semana" || location.hash === "") refresh(); }, 20000);
    P.mountProphets(D, root.querySelector("#prophets"));
  };

  /* --- profetas: quién adivina más --- */
  P.mountProphets = async function (D, el) {
    if (!el || !API()) return;
    const rows = await P.fetch(0);
    if (!rows.length) { el.innerHTML = ""; return; }
    const score = {};
    for (const w of [...new Set(rows.map((r) => r.week))]) {
      if (w > D.lastScored || !D.games[w]) continue;
      const L = await P.lockAt(D, w);
      const t = P.tally(rows.filter((r) => r.week === w), L ? L.at : null);
      D.games[w].forEach((g) => {
        const tw = D.tw[g.a] && D.tw[g.a][w]; if (!tw || !tw.res || tw.res === "T") return;
        const win = tw.res === "W" ? g.a : g.b;
        (t[P.key(g)] || []).forEach((v) => { const s = (score[v.voter] = score[v.voter] || { name: v.name, ok: 0, n: 0 }); s.n++; if (v.pick === win) s.ok++; s.name = v.name || s.name; });
      });
    }
    const list = Object.values(score).sort((a, b) => b.ok - a.ok || b.ok / b.n - a.ok / a.n);
    if (!list.length) { el.innerHTML = ""; return; }
    el.innerHTML = `<div class="h3">Los profetas</div><p class="sub">Quién le atina más en la encuesta, con las semanas ya jugadas.</p>
      <div class="card" style="padding:6px 14px">${list.map((s, i) => `<div class="list-row"><span class="faint num" style="width:22px">${i + 1}</span><b>${esc(s.name)}</b><span class="sp"></span><span class="small muted">${s.ok} de ${s.n}</span><b class="num" style="min-width:52px;text-align:right">${Math.round((s.ok / s.n) * 100)}%</b></div>`).join("")}</div>`;
  };
})();
