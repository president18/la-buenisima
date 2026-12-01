/**
 * LA BUENÍSIMA · Registro de accesos, encuestas y quiniela  (versión 2)
 * Pega este código en Extensiones → Apps Script de tu hoja de Google
 * (encima del anterior) y en Deploy → Manage deployments → editar (lápiz)
 * → Version: New version → Deploy. La URL no cambia.
 *
 * - Accesos:  el sitio manda cada visita; tu página privada lo lee con la clave
 * - Votos:    encuesta de cada partido (un voto por persona, se puede cambiar)
 * - Quiniela: llave de playoffs de cada persona (oculta hasta el cierre)
 */
const CLAVE = "6e9f37aa77693efca5619ea9";               // la misma que accessLogKey en config.js
const QUINIELA_CIERRE = "2026-12-17T19:15:00-06:00";     // kickoff del primer partido de la semana 15 (CDMX)
const TZ = "America/Mexico_City";

const HOJAS = {
  Accesos: ["Fecha (CDMX)", "Nombre", "Usuario Sleeper", "Evento", "Aparato", "Navegador", "Modo", "Sección", "ID aparato", "Fecha ISO"],
  Votos: ["Fecha (CDMX)", "Semana", "Partido", "Voto (roster)", "Votante", "Nombre", "ID aparato", "Fecha ISO"],
  Quiniela: ["Fecha (CDMX)", "Votante", "Nombre", "Picks", "Desempate", "ID aparato", "Fecha ISO"],
};

function hoja_(nombre) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(nombre);
  if (!sh) {
    sh = ss.insertSheet(nombre);
    sh.appendRow(HOJAS[nombre]);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HOJAS[nombre].length).setFontWeight("bold");
  }
  return sh;
}
const t_ = function (v, n) { return String(v == null ? "" : v).slice(0, n || 60); };
const local_ = function (d) { return Utilities.formatDate(d, TZ, "yyyy-MM-dd HH:mm"); };
const json_ = function (o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); };
const votante_ = function (r) { return (r.user ? String(r.user) : "n:" + String(r.name || "")).toLowerCase().slice(0, 60); };

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const body = JSON.parse(e.postData.contents || "{}");
    const now = new Date();

    if (body.type === "vote") {
      const week = Number(body.week), match = t_(body.match, 20), pick = Number(body.pick);
      if (!week || !match || !pick) return json_({ error: "datos" });
      const who = votante_(body), sh = hoja_("Votos");
      const n = sh.getLastRow() - 1;
      const row = [local_(now), week, match, pick, who, t_(body.name), t_(body.id), now.toISOString()];
      if (n > 0) {
        const vals = sh.getRange(2, 2, n, 4).getValues(); // Semana, Partido, Voto, Votante
        for (let i = 0; i < vals.length; i++) {
          if (Number(vals[i][0]) === week && String(vals[i][1]) === match && String(vals[i][3]) === who) {
            sh.getRange(i + 2, 1, 1, row.length).setValues([row]);
            return json_({ ok: true, updated: true });
          }
        }
      }
      sh.appendRow(row);
      return json_({ ok: true });
    }

    if (body.type === "bracket") {
      if (now >= new Date(QUINIELA_CIERRE)) return json_({ error: "cerrada" });
      const who = votante_(body), sh = hoja_("Quiniela");
      const row = [local_(now), who, t_(body.name), t_(JSON.stringify(body.picks || {}), 500), Number(body.tiebreak) || "", t_(body.id), now.toISOString()];
      const n = sh.getLastRow() - 1;
      if (n > 0) {
        const vals = sh.getRange(2, 2, n, 1).getValues();
        for (let i = 0; i < vals.length; i++) {
          if (String(vals[i][0]) === who) { sh.getRange(i + 2, 1, 1, row.length).setValues([row]); return json_({ ok: true, updated: true }); }
        }
      }
      sh.appendRow(row);
      return json_({ ok: true });
    }

    // Accesos (formato original)
    const rows = (body.rows || []).slice(0, 60).map(function (r) {
      const d = new Date(r.ts || Date.now());
      return [local_(d), t_(r.name), t_(r.user), t_(r.event), t_(r.device), t_(r.browser), t_(r.mode), t_(r.section), t_(r.id), d.toISOString()];
    });
    if (rows.length) {
      const sh = hoja_("Accesos");
      sh.getRange(sh.getLastRow() + 1, 1, rows.length, HOJAS.Accesos.length).setValues(rows);
    }
    return ContentService.createTextOutput("ok");
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  const p = (e && e.parameter) || {};

  if (p.type === "votes") {
    const sh = hoja_("Votos"), n = sh.getLastRow() - 1;
    if (n <= 0) return json_({ rows: [] });
    const week = Number(p.week) || 0;
    const vals = sh.getRange(2, 1, n, HOJAS.Votos.length).getValues();
    return json_({
      rows: vals.filter(function (v) { return !week || Number(v[1]) === week; }).map(function (v) {
        return { week: Number(v[1]), match: String(v[2]), pick: Number(v[3]), voter: String(v[4]), name: String(v[5]), ts: v[7] instanceof Date ? v[7].toISOString() : String(v[7]) };
      }),
    });
  }

  if (p.type === "bracket") {
    const sh = hoja_("Quiniela"), n = sh.getLastRow() - 1;
    const open = new Date() >= new Date(QUINIELA_CIERRE);
    if (n <= 0) return json_({ revealed: open, lock: QUINIELA_CIERRE, rows: [] });
    const vals = sh.getRange(2, 1, n, HOJAS.Quiniela.length).getValues();
    return json_({
      revealed: open, lock: QUINIELA_CIERRE,
      rows: vals.map(function (v) {
        const base = { voter: String(v[1]), name: String(v[2]), ts: v[6] instanceof Date ? v[6].toISOString() : String(v[6]) };
        if (open || (p.voter && String(p.voter).toLowerCase() === base.voter)) { base.picks = String(v[3]); base.tiebreak = v[4]; }
        return base;
      }),
    });
  }

  // Accesos: requiere la clave
  if (p.key !== CLAVE) return json_({ error: "clave" });
  const sh = hoja_("Accesos");
  const n = sh.getLastRow() - 1;
  if (n <= 0) return json_({ rows: [] });
  const start = Math.max(2, sh.getLastRow() - 1999);
  const vals = sh.getRange(start, 1, sh.getLastRow() - start + 1, HOJAS.Accesos.length).getValues();
  return json_({
    rows: vals.map(function (v) {
      return { ts: v[9] instanceof Date ? v[9].toISOString() : String(v[9]), name: v[1], user: v[2], event: v[3], device: v[4], browser: v[5], mode: v[6], section: v[7], id: v[8] };
    }),
  });
}
