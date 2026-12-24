#!/usr/bin/env node
/* Checks that the Spanish needs check matches the English one: same ids, types and
   rules, every fixed text of needs.js translated, no leftovers. Run: node _needs/check-es.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const load = (f) => { const s = { window: {} }; vm.runInNewContext(read(f), s); return s.window.PLEKO_NEEDS; };
const en = load('en/needs-check/questions.js'), es = load('cuentame/questions.js'), js = read('en/needs-check/needs.js');
const bad = [];
const shape = (D) => {
  const q = (x) => [x.id || x.ref, x.type, !!x.key, !!x.sensitive, !!x.leadOnly, JSON.stringify(x.showIf || 0), (x.options || []).map((o) => o[0]).join(), !!x.note, (x.suggest || []).length].join('|');
  return [D.scale.map((s) => s.id).join()].concat(...D.areas.map((a) => [a.id + '|' + !!a.note].concat(a.questions.map(q))), D.notSure.map(q), Object.values(D.about).map(q), D.pioneer.map(q), D.close.map(q));
};
const a = shape(en), b = shape(es);
for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) bad.push('Out of step: EN ' + a[i] + ' / ES ' + b[i]);
for (const k of Object.keys(es.ui)) if (!js.includes("'" + k + "'")) bad.push('Not used in needs.js: ' + k);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('OK: ' + a.length + ' questions and areas in step, ' + Object.keys(es.ui).length + ' fixed texts found.');
