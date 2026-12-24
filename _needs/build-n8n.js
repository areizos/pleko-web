#!/usr/bin/env node
/* Builds the n8n "Check and build" step from the question list.
   Run: node _needs/build-n8n.js > /tmp/check-and-build.js
   Then paste the result into the Code step of the flow "pleko needs check – save and summarise". */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'en/needs-check/questions.js'), 'utf8'), sandbox);
const D = sandbox.window.PLEKO_NEEDS;
const q = (x) => ({ id: x.id, q: x.q, type: x.type, key: !!x.key, options: x.options ? Object.fromEntries(x.options) : undefined });
const catalog = {
  scale: Object.fromEntries(D.scale.map((s) => [s.id, s.label])),
  areas: D.areas.map((a) => ({ id: a.id, short: a.short, questions: a.questions.map(q) })),
  extra: [D.about.byhand, D.about.what, D.about.team, D.about.tools].concat(D.notSure, D.pioneer.filter((p) => !p.ref), D.close).map(q)
};
const tpl = fs.readFileSync(path.join(__dirname, 'check-and-build.template.js'), 'utf8');
process.stdout.write(tpl.replace('/*CATALOG*/', JSON.stringify(catalog)));
