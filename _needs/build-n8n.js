#!/usr/bin/env node
/* Builds the two Code steps of the n8n flow "pleko needs check – save and summarise" from the question lists.
   Run: node _needs/build-n8n.js > /tmp/check-and-build.js    paste into the step "Check and build"
        node _needs/build-n8n.js es > /tmp/spanish.js         paste into the step "Say it in Spanish" */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const load = (f) => { const s = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(root, f), 'utf8'), s); return s.window.PLEKO_NEEDS; };
const build = (tpl, catalog) => process.stdout.write(fs.readFileSync(path.join(__dirname, tpl), 'utf8').replace('/*CATALOG*/', () => JSON.stringify(catalog)));
const labels = (D) => Object.fromEntries(D.scale.map((s) => [s.id, s.label]));

if (process.argv[2] === 'es') {
  const D = load('cuentame/questions.js');
  build('spanish.template.js', {
    sign: D.sign, delight: D.delight, call: D.ui['Book a free 20-minute call'],
    next: {
      pioneer: D.ui['Alex will reply within 24 hours and will bring these answers to your first session.'],
      lead: D.ui['The next step is a free 20-minute call with Alex, to go through your answers together and agree where to start.']
    },
    scale: labels(D), areas: Object.fromEntries(D.areas.map((a) => [a.id, a.short]))
  });
} else {
  const D = load('en/needs-check/questions.js');
  const q = (x) => ({ id: x.id, q: x.q, type: x.type, key: !!x.key, options: x.options ? Object.fromEntries(x.options) : undefined });
  build('check-and-build.template.js', {
    scale: labels(D),
    areas: D.areas.map((a) => ({ id: a.id, short: a.short, questions: a.questions.map(q) })),
    extra: [D.about.byhand, D.about.what, D.about.team, D.about.tools].concat(D.notSure, D.pioneer.filter((p) => !p.ref), D.close).map(q)
  });
}
