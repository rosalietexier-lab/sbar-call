/*
 * Data check for SBAR Call case content (no dependencies).
 *
 * Run with Node:            node tests/check-cases.js [index.html]
 * Or on macOS without Node: osascript -l JavaScript tests/check-cases.js index.html
 *
 * It loads the SCENES data from index.html and checks, for every case and both languages:
 *  - the model report ("good") contains every element required for that case
 *    (scene elements minus the case's `skip` list),
 *  - the lead (most important) element comes first among the key elements (scene lead,
 *    or the case's own `lead`; null = no order check; the request element is not ordered),
 *  - the model report has no filler words,
 *  - the required data fields exist (alert/line, chart, good; CTG: valid level and explanation),
 *  - a per-case doctor reply (`ok`), when present, has both languages,
 *  - every element has a follow-up question in both languages, and `lead` is a valid key element,
 *  - for CTG, the level stated in the model report equals the case's answer.
 * It exits non-zero (Node) or throws (JXA) when any check fails.
 */
function checkCases(html) {
  const start = html.indexOf("const SCENES=[");
  const end = html.indexOf("function ctgSvg");
  if (start < 0 || end < 0) throw new Error("Could not find SCENES data in index.html");
  const SCENES = (0, eval)("(function(){" + html.slice(start, end) + ";return SCENES})()");
  const fillM = html.match(/const FILL=(\/.*\/gi);/);
  if (!fillM) throw new Error("Could not find the FILL (filler words) pattern in index.html");
  const FILL = (0, eval)(fillM[1]);
  const rx = e => new RegExp(e.ja.source + "|" + e.en.source, "i");
  const errors = [];
  let checked = 0;

  SCENES.forEach(s => {
    s.elements.forEach(e => {
      if (!e.ask || !e.ask.ja || !e.ask.en) errors.push(s.id + ": element '" + e.id + "' has no follow-up question in both languages");
    });
    s.cases.forEach((c, i) => {
      const id = s.id + " case " + (i + 1);
      const leadId = c.lead !== undefined ? c.lead : s.lead;
      if (leadId !== null) {
        const le = s.elements.find(e => e.id === leadId);
        if (!le) errors.push(id + ": unknown lead '" + leadId + "'");
        else if (!le.key || le.id === "request") errors.push(id + ": lead '" + leadId + "' must be a key element other than request");
      }
      const skip = c.skip || [];
      skip.forEach(k => {
        if (!s.elements.some(e => e.id === k)) errors.push(id + ": skip lists unknown element '" + k + "'");
        if (k === (c.lead !== undefined ? c.lead : s.lead)) errors.push(id + ": the lead element cannot be skipped");
      });
      const els = s.elements.filter(e => !skip.includes(e.id));
      if (!(c.alert || s.alert) || !(c.line || s.line)) errors.push(id + ": missing alert/line");
      if (!c.chart || !c.chart.length) errors.push(id + ": empty chart");
      if (s.levels) {
        if (!(c.ans >= 1 && c.ans <= s.levels.length)) errors.push(id + ": invalid CTG level " + c.ans);
        if (!c.why || !c.why.ja || !c.why.en) errors.push(id + ": missing level explanation");
      }
      if (c.ok && (!c.ok.ja || !c.ok.en)) errors.push(id + ": doctor reply missing a language");
      if (c.night && !(c.night.coach && c.night.soft)) errors.push(id + ": night replies incomplete");
      ["ja", "en"].forEach(L => {
        const g = c.good && c.good[L];
        if (!g) { errors.push(id + " [" + L + "]: no model report"); return; }
        const text = g.normalize("NFKC");
        const idx = {};
        els.forEach(e => { const m = rx(e).exec(text); idx[e.id] = m ? m.index : -1; });
        const miss = els.filter(e => idx[e.id] < 0).map(e => e.id);
        if (miss.length) errors.push(id + " [" + L + "]: model report misses " + miss.join(", "));
        // same rule as evaluate(): a case may set lead:null; "request" is not part of the order check
        const lead = c.lead !== undefined ? c.lead : s.lead;
        const keys = els.filter(e => e.key && e.id !== "request" && idx[e.id] >= 0).sort((a, b) => idx[a.id] - idx[b.id]);
        if (lead && idx[lead] >= 0 && keys[0].id !== lead)
          errors.push(id + " [" + L + "]: '" + keys[0].id + "' is matched before the lead '" + lead + "'");
        const f = text.match(new RegExp(FILL.source, "gi"));
        if (f) errors.push(id + " [" + L + "]: filler words " + f.join(" "));
        if (s.levels) { // the level stated in the model report must be the case's answer
          const said = text.match(/(?:レベル|level)\s*([1-5])/i);
          if (!said || +said[1] !== c.ans) errors.push(id + " [" + L + "]: model report states level " + (said ? said[1] : "none") + ", answer is " + c.ans);
        }
        checked++;
      });
    });
  });
  const counts = SCENES.map(s => s.id + " " + s.cases.length).join(", ");
  return { ok: errors.length === 0, text: "Cases: " + counts + "\nModel reports checked: " + checked + "\n" +
    (errors.length ? "FAILED (" + errors.length + ")\n- " + errors.join("\n- ") : "All checks passed.") };
}

/* JXA entry point (osascript -l JavaScript) */
function run(argv) {
  ObjC.import("Foundation");
  const path = argv[0] || "index.html";
  const html = $.NSString.stringWithContentsOfFileEncodingError(path, $.NSUTF8StringEncoding, null).js;
  if (html === undefined) throw new Error("Cannot read " + path);
  const r = checkCases(html);
  if (!r.ok) throw new Error(r.text);
  return r.text;
}

/* Node entry point */
if (typeof require === "function" && typeof module !== "undefined" && require.main === module) {
  const fs = require("fs"), path = require("path");
  const file = process.argv[2] || path.join(__dirname, "..", "index.html");
  const r = checkCases(fs.readFileSync(file, "utf8"));
  console.log(r.text);
  process.exit(r.ok ? 0 : 1);
}
