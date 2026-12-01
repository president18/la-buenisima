/* =================================================================
   THE FALLEN · los caídos de la temporada
   Homenaje (original) a los anuncios nocturnos de los caídos:
   el rostro de cada equipo eliminado se proyecta en el cielo de la arena.
   - Temporada regular: eliminado matemáticamente de playoffs
   - Playoffs: cada derrota en la llave del campeonato
   ================================================================= */
(function () {
  const LB = window.LB, UI = LB.ui, CFG = window.LB_CONFIG;
  const { esc } = UI;
  const F = (LB.fallen = {});
  const fmt = (n) => Math.round(n).toLocaleString("es-MX");

  /* ---------------- datos ---------------- */
  F.district = (D, r) => {
    const p = D.draft.find((x) => x.round === 1 && x.rid === r);
    return p ? ((p.pick - 1) % D.numTeams) + 1 : D.rids.indexOf(r) + 1;
  };
  F.list = function (D) {
    if (D._fallen) return D._fallen;
    const out = [], seen = new Set(), P = D.playoffTeams;
    const lastReg = Math.min(D.lastScored, D.regEnd);
    for (let w = 1; w <= lastReg; w++) {
      const st = D.standingsAt(w), left = D.regEnd - w;
      const wins = (s) => s.W + (s.T || 0) / 2;
      st.forEach((s) => {
        if (seen.has(s.rid)) return;
        const maxW = wins(s) + left;
        const above = st.filter((x) => x.rid !== s.rid && wins(x) > maxW).length;
        const outAtEnd = w === D.regEnd && s.rank > P;
        if (above >= P || outAtEnd) { seen.add(s.rid); out.push({ rid: s.rid, week: w, stage: "reg" }); }
      });
    }
    // playoffs: derrotas en la llave del campeonato (no los juegos por 3° o 5° lugar)
    const br = (D.bracket || []).filter((m) => m.l != null && (m.p == null || m.p === 1));
    const maxR = br.length ? Math.max(...(D.bracket || []).map((m) => m.r)) : 0;
    br.sort((a, b) => a.r - b.r).forEach((m) => {
      if (seen.has(m.l)) return;
      const week = D.regEnd + m.r;
      if (week > D.lastScored) return;
      seen.add(m.l);
      out.push({ rid: m.l, week, stage: m.p === 1 || m.r === maxR ? "final" : "po", round: m.r, by: m.w });
    });
    const finalM = (D.bracket || []).find((m) => m.p === 1 && m.w != null && D.regEnd + m.r <= D.lastScored);
    D._victor = finalM ? finalM.w : null;
    out.forEach((f) => {
      const s = D.standings.find((x) => x.rid === f.rid) || {};
      f.district = F.district(D, f.rid);
      f.rec = UI.rec(s); f.pf = s.pf || 0; f.rank = s.rank;
      f.when = f.stage === "reg" ? `Cayó en la semana ${f.week}` : f.stage === "final" ? "Cayó en la final" : `Cayó en los playoffs · semana ${f.week}`;
      f.why = f.stage === "reg" ? "Fuera de la pelea por los playoffs" : f.stage === "final" ? `Derrotado por ${UI.tName(D, f.by)}` : `Eliminado por ${UI.tName(D, f.by)}`;
    });
    out.sort((a, b) => a.week - b.week || a.district - b.district);
    D._fallen = out;
    return out;
  };
  F.victor = (D) => { F.list(D); return D._victor; };
  F.alive = (D) => { const f = new Set(F.list(D).map((x) => x.rid)); return D.standings.map((s) => s.rid).filter((r) => !f.has(r)); };

  /* ---------------- dibujo en canvas ---------------- */
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const SERIF = '"Playfair Display", Georgia, serif', COND = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif', SANS = 'Barlow, Arial, sans-serif';
  async function fonts() {
    if (!document.fonts) return;
    try { await Promise.all(["900 80px 'Playfair Display'", "700 60px 'Playfair Display'", "700 40px 'Barlow Condensed'", "600 40px 'Barlow Condensed'", "500 30px Barlow"].map((f) => document.fonts.load(f))); } catch (e) {}
  }
  function spaced(ctx, txt, x, y, sp) { // texto centrado con espaciado entre letras
    const chars = [...txt]; const ws = chars.map((c) => ctx.measureText(c).width);
    const total = ws.reduce((a, b) => a + b, 0) + sp * (chars.length - 1);
    let cx = x - total / 2; const al = ctx.textAlign; ctx.textAlign = "left";
    chars.forEach((c, i) => { ctx.fillText(c, cx, y); cx += ws[i] + sp; });
    ctx.textAlign = al;
  }
  function fitFont(ctx, txt, weight, family, max, maxW) {
    let s = max; ctx.font = `${weight} ${s}px ${family}`;
    while (ctx.measureText(txt).width > maxW && s > 18) { s -= 2; ctx.font = `${weight} ${s}px ${family}`; }
    return s;
  }
  function sky(ctx, W, H, seed) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#02040A"); g.addColorStop(0.55, "#07122A"); g.addColorStop(1, "#0D1E3C");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    [[0.25, 0.35, 0.55, "rgba(60,110,190,.16)"], [0.8, 0.22, 0.45, "rgba(90,140,220,.10)"], [0.55, 0.7, 0.6, "rgba(40,80,150,.14)"]].forEach(([x, y, r, c]) => {
      const n = ctx.createRadialGradient(W * x, H * y, 0, W * x, H * y, W * r); n.addColorStop(0, c); n.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = n; ctx.fillRect(0, 0, W, H);
    });
    const R = rng(seed || 7);
    for (let i = 0; i < 420; i++) {
      const x = R() * W, y = R() * H * 0.9, s = R() < 0.92 ? R() * 1.4 + 0.4 : R() * 2.2 + 1.4;
      ctx.fillStyle = `rgba(${210 + R() * 45},${220 + R() * 35},255,${0.25 + R() * 0.7})`;
      ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill();
    }
    // horizonte: bosque de la arena
    const base = H - 30, R2 = rng(99);
    const mist = ctx.createLinearGradient(0, H - 260, 0, H); mist.addColorStop(0, "rgba(120,160,220,0)"); mist.addColorStop(1, "rgba(120,160,220,.10)");
    ctx.fillStyle = mist; ctx.fillRect(0, H - 260, W, 260);
    [[0.75, "#050A16", 150], [1, "#02050C", 110]].forEach(([k, col, hmax]) => {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = -20; x <= W + 40; x += 18 + R2() * 22) { const h = hmax * (0.45 + R2() * 0.55) * k; ctx.lineTo(x, base - h * 0.35); ctx.lineTo(x + 12, base - h); ctx.lineTo(x + 24, base - h * 0.35); }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = "#02050C"; ctx.fillRect(0, base, W, H - base);
  }
  function loadImg(src) {
    return new Promise((res) => { if (!src) return res(null); const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  }
  const initials = (s) => String(s || "?").replace(/[^A-Za-zÀ-ÿ0-9 ]/g, " ").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";
  // Rostro proyectado: escala de grises → azul pálido, bordes difuminados y líneas de proyección
  async function portrait(D, r, size, tint) {
    const t = D.teams[r], c = document.createElement("canvas"); c.width = c.height = size;
    const x = c.getContext("2d");
    const im = await loadImg(t.avatar);
    let ok = false;
    if (im) { try { x.drawImage(im, 0, 0, size, size); x.getImageData(0, 0, 1, 1); ok = true; } catch (e) { x.clearRect(0, 0, size, size); } }
    if (!ok) {
      const g = x.createRadialGradient(size / 2, size * 0.42, 0, size / 2, size / 2, size * 0.6); g.addColorStop(0, "#9a9a9a"); g.addColorStop(1, "#2a2a2a");
      x.fillStyle = g; x.fillRect(0, 0, size, size);
      x.fillStyle = "#f2f2f2"; x.textAlign = "center"; x.textBaseline = "middle";
      x.font = `700 ${size * 0.36}px ${SERIF}`; x.fillText(initials(t.name), size / 2, size * 0.52);
    }
    const d = x.getImageData(0, 0, size, size), p = d.data;
    const [lr, lg, lb] = tint === "gold" ? [255, 226, 160] : [196, 226, 255], [dr, dg, db] = tint === "gold" ? [40, 24, 6] : [6, 16, 38];
    for (let y = 0; y < size; y++) for (let xx = 0; xx < size; xx++) {
      const i = (y * size + xx) * 4;
      let l = (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) / 255; l = Math.min(1, Math.max(0, (l - 0.5) * 1.25 + 0.55));
      p[i] = dr + (lr - dr) * l; p[i + 1] = dg + (lg - dg) * l; p[i + 2] = db + (lb - db) * l;
      const dx = (xx - size / 2) / (size / 2), dy = (y - size / 2) / (size / 2), dist = Math.sqrt(dx * dx + dy * dy);
      let a = dist < 0.62 ? 1 : dist > 1 ? 0 : 1 - (dist - 0.62) / 0.38; a = a * a * (3 - 2 * a);
      if (y % 4 === 0) a *= 0.78;
      p[i + 3] = 255 * a * 0.92;
    }
    x.putImageData(d, 0, 0);
    return c;
  }
  function drawPortrait(ctx, pc, cx, cy, size, tint) {
    ctx.save();
    const halo = ctx.createRadialGradient(cx, cy, size * 0.2, cx, cy, size * 0.75);
    halo.addColorStop(0, tint === "gold" ? "rgba(255,210,120,.22)" : "rgba(120,180,255,.22)"); halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo; ctx.fillRect(cx - size, cy - size, size * 2, size * 2);
    ctx.globalCompositeOperation = "screen";
    ctx.drawImage(pc, cx - size / 2, cy - size / 2, size, size);
    ctx.restore();
  }
  function header(ctx, W, D, y0, small) {
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "rgba(200,220,255,.62)"; ctx.font = `600 ${small ? 24 : 26}px ${COND}`;
    spaced(ctx, `LA BUENÍSIMA · TEMPORADA ${D.season}`, W / 2, y0, 7);
    ctx.save(); ctx.shadowColor = "rgba(140,190,255,.75)"; ctx.shadowBlur = 28; ctx.fillStyle = "#F2F6FF";
    ctx.font = `900 ${small ? 84 : 100}px ${SERIF}`; spaced(ctx, "THE FALLEN", W / 2, y0 + (small ? 92 : 108), small ? 12 : 16);
    ctx.restore();
    const ly = y0 + (small ? 128 : 148);
    ctx.strokeStyle = "rgba(200,220,255,.35)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W / 2 - 230, ly); ctx.lineTo(W / 2 - 22, ly); ctx.moveTo(W / 2 + 22, ly); ctx.lineTo(W / 2 + 230, ly); ctx.stroke();
    ctx.fillStyle = "rgba(220,235,255,.8)"; ctx.beginPath(); ctx.moveTo(W / 2, ly - 9); ctx.lineTo(W / 2 + 9, ly); ctx.lineTo(W / 2, ly + 9); ctx.lineTo(W / 2 - 9, ly); ctx.closePath(); ctx.fill();
    return ly;
  }
  function textBlock(ctx, W, y, lines) {
    ctx.textAlign = "center";
    lines.forEach(([txt, font, color, sp, gap]) => {
      ctx.font = font; ctx.fillStyle = color;
      if (sp) spaced(ctx, txt, W / 2, y, sp); else ctx.fillText(txt, W / 2, y);
      y += gap;
    });
  }
  const canvasOf = (W, H) => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; };

  // Imagen individual de un caído
  F.drawOne = async function (D, f, H = 1350) {
    await fonts();
    const W = 1080, c = canvasOf(W, H), ctx = c.getContext("2d"), tall = H > 1500;
    sky(ctx, W, H, f.rid * 31 + 3);
    const ly = header(ctx, W, D, tall ? 170 : 78);
    const size = tall ? 720 : 600, cy = ly + (tall ? 120 : 60) + size / 2;
    drawPortrait(ctx, await portrait(D, f.rid, size), W / 2, cy, size);
    let y = cy + size / 2 + (tall ? 70 : 40);
    const name = UI.tName(D, f.rid);
    ctx.textAlign = "center";
    ctx.fillStyle = "#9CC3FF"; ctx.font = `700 ${tall ? 50 : 44}px ${COND}`; spaced(ctx, `DISTRITO ${f.district}`, W / 2, y, 12);
    y += tall ? 110 : 92;
    const fs = fitFont(ctx, name, 700, SERIF, tall ? 92 : 80, 960);
    ctx.save(); ctx.shadowColor = "rgba(140,190,255,.5)"; ctx.shadowBlur = 18; ctx.fillStyle = "#F2F6FF"; ctx.font = `700 ${fs}px ${SERIF}`; ctx.fillText(name, W / 2, y); ctx.restore();
    y += tall ? 70 : 58;
    textBlock(ctx, W, y, [
      [UI.oName(D, f.rid), `500 ${tall ? 38 : 34}px ${SANS}`, "rgba(220,232,255,.72)", 0, tall ? 100 : 78],
      [f.when.toUpperCase(), `600 ${tall ? 40 : 36}px ${COND}`, "#E6EEFF", 6, tall ? 56 : 48],
      [f.stage === "reg" ? `Récord ${f.rec} · ${fmt(f.pf)} puntos` : `${f.why} · Récord ${f.rec}`, `500 ${tall ? 32 : 29}px ${SANS}`, "rgba(220,232,255,.62)", 0, 0],
    ]);
    return c;
  };
  // Imagen de grupo
  F.drawGroup = async function (D, list, H = 1350) {
    await fonts();
    const W = 1080, c = canvasOf(W, H), ctx = c.getContext("2d"), tall = H > 1500;
    sky(ctx, W, H, 4242);
    const ly = header(ctx, W, D, tall ? 150 : 78);
    const alive = F.alive(D).length;
    textBlock(ctx, W, ly + 62, [[list.length === 1 ? "Ha caído 1 tributo" : `Han caído ${list.length} tributos`, `600 34px ${COND}`, "#E6EEFF", 5, 0]]);
    const n = list.length, cols = n <= 2 ? n : n === 4 ? 2 : 3, rows = Math.ceil(n / cols);
    const top0 = ly + 110, bottom = H - (tall ? 250 : 190), cellH = Math.min(n <= 2 ? (tall ? 720 : 620) : tall ? 440 : 400, (bottom - top0) / rows), cellW = W / cols - 20;
    const top = top0 + Math.max(0, (bottom - top0 - rows * cellH) / 2);
    const ps = Math.min(cellH - 150, cellW - 40, n <= 2 ? 440 : 300);
    for (let i = 0; i < n; i++) {
      const f = list[i], row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols), col = i % cols;
      const cx = W / 2 + (col - (inRow - 1) / 2) * (W / cols), cy = top + row * cellH + ps / 2 + 10;
      drawPortrait(ctx, await portrait(D, f.rid, Math.round(ps)), cx, cy, ps);
      ctx.textAlign = "center";
      const k = n <= 2 ? 1.45 : 1;
      ctx.fillStyle = "#9CC3FF"; ctx.font = `700 ${26 * k}px ${COND}`; spaced(ctx, `DISTRITO ${f.district}`, cx, cy + ps / 2 + 26 * k, 6 * k);
      const nm = UI.tName(D, f.rid), fs = fitFont(ctx, nm, 700, SERIF, 36 * k, cellW - 10);
      ctx.fillStyle = "#F2F6FF"; ctx.font = `700 ${fs}px ${SERIF}`; ctx.fillText(nm, cx, cy + ps / 2 + 70 * k);
      ctx.fillStyle = "rgba(220,232,255,.62)"; ctx.font = `500 ${24 * k}px ${SANS}`;
      ctx.fillText(f.stage === "reg" ? `Semana ${f.week} · ${f.rec}` : f.stage === "final" ? "La final" : `Playoffs · semana ${f.week}`, cx, cy + ps / 2 + 106 * k);
    }
    const v = F.victor(D);
    textBlock(ctx, W, H - (tall ? 170 : 120), [[v ? `EL VENCEDOR: ${UI.tName(D, v).toUpperCase()}` : alive === 1 ? "QUEDA 1 TRIBUTO EN PIE" : `QUEDAN ${alive} TRIBUTOS EN PIE`, `700 34px ${COND}`, v ? "#FFE2A0" : "#E6EEFF", 6, 0]]);
    return c;
  };
  F.drawIntro = async function (D, list) {
    await fonts();
    const W = 1080, H = 1920, c = canvasOf(W, H), ctx = c.getContext("2d");
    sky(ctx, W, H, 2026);
    const ly = header(ctx, W, D, 720);
    textBlock(ctx, W, ly + 110, [["Esta noche, el cielo de la arena", `500 54px ${SERIF}`, "rgba(225,236,255,.88)", 0, 76], ["honra a los caídos de la temporada.", `500 54px ${SERIF}`, "rgba(225,236,255,.88)", 0, 150], [list.length === 1 ? "1 TRIBUTO HA CAÍDO" : `${list.length} TRIBUTOS HAN CAÍDO`, `700 46px ${COND}`, "#9CC3FF", 9, 0]]);
    return c;
  };
  F.drawOutro = async function (D) {
    await fonts();
    const W = 1080, H = 1920, c = canvasOf(W, H), ctx = c.getContext("2d");
    sky(ctx, W, H, 777);
    const v = F.victor(D);
    const ly = header(ctx, W, D, 190);
    if (v) {
      drawPortrait(ctx, await portrait(D, v, 680, "gold"), W / 2, ly + 470, 680, "gold");
      textBlock(ctx, W, ly + 900, [["EL VENCEDOR", `700 50px ${COND}`, "#FFE2A0", 12, 100]]);
      const nm = UI.tName(D, v), fs = fitFont(ctx, nm, 700, SERIF, 92, 960);
      ctx.save(); ctx.shadowColor = "rgba(255,210,120,.5)"; ctx.shadowBlur = 20; ctx.fillStyle = "#FFF6E2"; ctx.font = `700 ${fs}px ${SERIF}`; ctx.fillText(nm, W / 2, ly + 1000); ctx.restore();
      textBlock(ctx, W, ly + 1070, [[UI.oName(D, v), `500 38px ${SANS}`, "rgba(255,240,215,.75)", 0, 0]]);
      return c;
    }
    const alive = F.alive(D);
    textBlock(ctx, W, ly + 110, [[alive.length === 1 ? "QUEDA 1 TRIBUTO EN PIE" : `QUEDAN ${alive.length} TRIBUTOS EN PIE`, `700 44px ${COND}`, "#E6EEFF", 8, 0]]);
    const cols = alive.length > 6 ? 3 : 2, ps = 230, rowH = 330, top = ly + 200;
    for (let i = 0; i < alive.length; i++) {
      const row = Math.floor(i / cols), inRow = Math.min(cols, alive.length - row * cols), col = i % cols;
      const cx = W / 2 + (col - (inRow - 1) / 2) * (W / cols), cy = top + row * rowH + ps / 2;
      drawPortrait(ctx, await portrait(D, alive[i], ps), cx, cy, ps);
      const nm = UI.tName(D, alive[i]), fs = fitFont(ctx, nm, 700, SERIF, 34, W / cols - 30);
      ctx.textAlign = "center"; ctx.fillStyle = "#F2F6FF"; ctx.font = `700 ${fs}px ${SERIF}`; ctx.fillText(nm, cx, cy + ps / 2 + 44);
      ctx.fillStyle = "#9CC3FF"; ctx.font = `700 24px ${COND}`; spaced(ctx, `DISTRITO ${F.district(D, alive[i])}`, cx, cy + ps / 2 + 80, 5);
    }
    return c;
  };

  async function share(canvasP, name) {
    UI.toast("Generando imagen…");
    try { const c = await canvasP; const blob = await new Promise((r) => c.toBlob(r, "image/png")); UI.showImage(blob, name); }
    catch (e) { UI.toast("Error: " + e.message); }
  }
  const slug = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  /* ---------------- cañonazo (Web Audio) ---------------- */
  let AC = null;
  function cannon(muted) {
    if (muted) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state !== "running") AC.resume();
      const t = AC.currentTime + 0.02, out = AC.createGain(); out.gain.value = 0.9; out.connect(AC.destination);
      const dl = AC.createDelay(1); dl.delayTime.value = 0.38; const fb = AC.createGain(); fb.gain.value = 0.32; const lp2 = AC.createBiquadFilter(); lp2.type = "lowpass"; lp2.frequency.value = 500;
      out.connect(dl); dl.connect(lp2); lp2.connect(fb); fb.connect(dl); lp2.connect(AC.destination);
      const len = AC.sampleRate * 2.5, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const n = AC.createBufferSource(); n.buffer = buf; const lp = AC.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(1800, t); lp.frequency.exponentialRampToValueAtTime(70, t + 1.2);
      const ng = AC.createGain(); ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(1, t + 0.006); ng.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      n.connect(lp); lp.connect(ng); ng.connect(out); n.start(t); n.stop(t + 2.4);
      const o = AC.createOscillator(), og = AC.createGain(); o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(32, t + 0.5);
      og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(1, t + 0.01); og.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      o.connect(og); og.connect(out); o.start(t); o.stop(t + 1.5);
    } catch (e) {}
  }

  /* ---------------- ceremonia (pantalla completa) ---------------- */
  F.ceremony = async function (D) {
    const list = F.list(D);
    if (!list.length) return;
    const ov = document.createElement("div");
    ov.className = "fl-ov";
    ov.innerHTML = `<div class="fl-stage"><div class="fl-load">Preparando el cielo…</div></div>
      <div class="fl-ctl"><button data-a="mute">Sonido: sí</button><button data-a="img">Guardar</button><button data-a="close">Cerrar</button></div>`;
    document.body.appendChild(ov); document.body.style.overflow = "hidden";
    const stage = ov.querySelector(".fl-stage");
    let muted = false, i = -1, timer = null, frames = [], closed = false;
    const items = [{ k: "intro" }, ...list.map((f) => ({ k: "one", f })), { k: "outro" }];
    const make = (it) => (it.k === "intro" ? F.drawIntro(D, list) : it.k === "outro" ? F.drawOutro(D) : F.drawOne(D, it.f, 1920));
    const get = async (k) => { if (!frames[k]) frames[k] = make(items[k]); return frames[k]; };
    const close = () => { closed = true; clearTimeout(timer); ov.remove(); document.body.style.overflow = ""; document.removeEventListener("keydown", key); };
    const key = (e) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight" || e.key === " ") next(); };
    async function show(k) {
      if (closed) return;
      i = k; clearTimeout(timer);
      const c = await get(k); if (closed || i !== k) return;
      get(k + 1 < items.length ? k + 1 : k);
      const img = document.createElement("img"); img.className = "fl-frame"; img.src = c.toDataURL("image/jpeg", 0.9);
      stage.querySelectorAll(".fl-frame, .fl-load").forEach((x) => { x.classList.add("out"); setTimeout(() => x.remove(), 1200); });
      stage.appendChild(img);
      requestAnimationFrame(() => img.classList.add("in"));
      if (items[k].k === "one") setTimeout(() => cannon(muted), 350);
      if (k < items.length - 1) timer = setTimeout(() => show(k + 1), items[k].k === "intro" ? 4500 : 6000);
    }
    function next() { if (i < items.length - 1) show(i + 1); }
    stage.onclick = next;
    ov.querySelector('[data-a="close"]').onclick = close;
    ov.querySelector('[data-a="mute"]').onclick = (e) => { muted = !muted; e.target.textContent = "Sonido: " + (muted ? "no" : "sí"); };
    ov.querySelector('[data-a="img"]').onclick = async () => { const c = await get(Math.max(0, i)); const b = await new Promise((r) => c.toBlob(r, "image/png")); UI.showImage(b, "the-fallen-" + (Math.max(0, i) + 1)); };
    document.addEventListener("keydown", key);
    cannon(true);
    show(0);
  };

  /* ---------------- sección en el sitio ---------------- */
  F.render = function (D, el) {
    const list = F.list(D), alive = F.alive(D), v = F.victor(D);
    const card = (f) => {
      const t = D.teams[f.rid];
      const img = t.avatar ? `<img src="${esc(t.avatar)}" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('b'),{textContent:'${esc(initials(t.name))}'}))">` : `<b>${esc(initials(t.name))}</b>`;
      return `<div class="fl-card"><div class="fl-face">${img}</div><div class="fl-info"><div class="fl-dist">Distrito ${f.district}</div><div class="fl-name">${esc(UI.tName(D, f.rid))}</div><div class="fl-own">${esc(UI.oName(D, f.rid))}</div><div class="fl-when">${esc(f.when)}</div><div class="fl-rec">${esc(f.stage === "reg" ? `Récord ${f.rec} · ${fmt(f.pf)} puntos` : `${f.why} · Récord ${f.rec}`)}</div>
        <div class="fl-btns"><button class="btn" data-fi="${f.rid}" data-h="1350">${IC("image", 15)} Imagen</button><button class="btn" data-fi="${f.rid}" data-h="1920">Estado</button></div></div></div>`;
    };
    el.innerHTML = `<div class="fl-hero">
        <div class="fl-k">La Buenísima · Temporada ${esc(D.season)}</div>
        <div class="fl-t">The Fallen</div>
        <p>${list.length ? `${list.length === 1 ? "Ha caído 1 tributo" : `Han caído ${list.length} tributos`}. ${v ? `El vencedor: <b>${esc(UI.tName(D, v))}</b>.` : alive.length === 1 ? "Queda 1 en pie." : `Quedan ${alive.length} en pie.`}` : `Todavía no cae nadie. Los ${alive.length} tributos siguen en pie.`}</p>
        <p class="fl-sub">Un equipo cae cuando ya no puede llegar a playoffs, aunque gane todos sus partidos restantes. En playoffs, cae cada equipo eliminado de la llave del campeonato.</p>
        ${list.length ? `<div class="fl-hbtn"><button class="btn pri" id="flCer">Ver la ceremonia</button><button class="btn" id="flG1">${IC("image", 15)} Imagen de los caídos</button><button class="btn" id="flG2">Estado de los caídos</button></div>` : ""}
      </div>
      ${list.length ? `<div class="h3">Los caídos</div><div class="fl-list">${list.map(card).join("")}</div>` : ""}
      <div class="h3">Siguen en pie</div>
      <div class="fl-alive">${alive.map((r) => `<div class="list-row">${UI.teamCell(D, r)}<span class="sp"></span><span class="small muted">Distrito ${F.district(D, r)}</span>${!v && D.sim && D.sim.remaining.length ? `<b class="num" style="min-width:64px;text-align:right">${UI.pct(D.sim.out[r].playoff)}</b>` : ""}</div>`).join("")}</div>
      ${!v && D.sim && D.sim.remaining.length ? `<p class="small faint">Porcentaje: probabilidad de llegar a playoffs según ${D.sim.N.toLocaleString("es-MX")} simulaciones.</p>` : ""}`;
    const c = el.querySelector("#flCer"); if (c) c.onclick = () => F.ceremony(D);
    const g1 = el.querySelector("#flG1"); if (g1) g1.onclick = () => share(F.drawGroup(D, list, 1350), "the-fallen-" + D.season);
    const g2 = el.querySelector("#flG2"); if (g2) g2.onclick = () => share(F.drawGroup(D, list, 1920), "the-fallen-estado-" + D.season);
    el.querySelectorAll("[data-fi]").forEach((b) => (b.onclick = () => { const f = list.find((x) => x.rid === Number(b.dataset.fi)); share(F.drawOne(D, f, Number(b.dataset.h)), "the-fallen-" + slug(UI.tName(D, f.rid)) + (b.dataset.h === "1920" ? "-estado" : "")); }));
  };

  /* ---------------- notas para Inicio ---------------- */
  F.events = function (D) {
    return F.list(D).map((f) => ({
      week: f.week, type: "fallen", imp: 70, rids: [f.rid], link: "fallen",
      kicker: "THE FALLEN", headline: `Cae ${UI.tName(D, f.rid)}`,
      sub: f.stage === "reg" ? `Distrito ${f.district} queda fuera de la pelea por los playoffs.` : f.stage === "final" ? `Distrito ${f.district} cae en la final.` : `Distrito ${f.district} cae en los playoffs.`,
      body: `${UI.oName(D, f.rid)} · ${f.when}. ${f.stage === "reg" ? `Récord ${f.rec}, ${fmt(f.pf)} puntos.` : f.why + "."}`,
      stat: { v: `D${f.district}`, l: f.when },
    }));
  };
})();
