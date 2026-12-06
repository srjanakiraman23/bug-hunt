#!/usr/bin/env node
// Turns runs/<run>/findings.json into runs/<run>/report.html (one file, screenshots embedded).
// Usage: node scripts/build-report.mjs runs/<run>
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

const runDir = resolve(process.argv[2] || '');
if (!process.argv[2] || !existsSync(join(runDir, 'findings.json'))) {
  console.error('Usage: node scripts/build-report.mjs runs/<run>   (the folder must hold findings.json)');
  process.exit(1);
}

let f;
try {
  f = JSON.parse(readFileSync(join(runDir, 'findings.json'), 'utf8'));
} catch (err) {
  console.error('findings.json is not valid JSON: ' + err.message);
  process.exit(1);
}

// ---------- validate ----------
const problems = [];
const need = (cond, msg) => { if (!cond) problems.push(msg); };
const STATUSES = ['pass', 'fail', 'blocked'];
const SEVERITIES = ['critical', 'major', 'minor'];
const list = (v) => (Array.isArray(v) ? v : []);

for (const key of ['title', 'url']) need(typeof f[key] === 'string' && f[key], `"${key}" is missing`);
need(list(f.acceptanceCriteria).length > 0, '"acceptanceCriteria" is empty');
need(list(f.cases).length > 0, '"cases" is empty');

const acIds = new Set(list(f.acceptanceCriteria).map((a) => a.id));
const caseIds = new Set();
for (const c of list(f.cases)) {
  const at = `case ${c.id || '(no id)'}`;
  need(c.id && !caseIds.has(c.id), `${at}: id missing or repeated`);
  caseIds.add(c.id);
  need(STATUSES.includes(c.status), `${at}: status must be one of ${STATUSES.join(', ')}`);
  need(list(c.ac).length > 0 && list(c.ac).every((a) => acIds.has(a)), `${at}: "ac" must list known criteria`);
  need(list(c.steps).length > 0, `${at}: steps are missing`);
  need(c.expected && c.actual, `${at}: expected and actual are both required`);
  if (c.screenshot) need(existsSync(join(runDir, c.screenshot)), `${at}: screenshot not found: ${c.screenshot}`);
}
for (const b of list(f.bugs)) {
  const at = `bug ${b.id || '(no id)'}`;
  need(SEVERITIES.includes(b.severity), `${at}: severity must be one of ${SEVERITIES.join(', ')}`);
  need(acIds.has(b.ac), `${at}: "ac" must be a known criterion`);
  need(list(b.cases).length > 0, `${at}: must link at least one case`);
  for (const id of list(b.cases)) {
    const c = list(f.cases).find((x) => x.id === id);
    need(c, `${at}: links unknown case ${id}`);
    need(!c || c.status === 'fail', `${at}: linked case ${id} did not fail`);
  }
  need(list(b.steps).length > 0 && b.expected && b.actual, `${at}: steps, expected and actual are required`);
  need(b.screenshot && existsSync(join(runDir, b.screenshot)), `${at}: screenshot is required and must exist`);
}
const bugCases = new Set(list(f.bugs).flatMap((b) => list(b.cases)));
for (const c of list(f.cases)) {
  need(c.status !== 'fail' || bugCases.has(c.id), `case ${c.id}: failed but no bug links to it`);
}
for (const a of list(f.acceptanceCriteria)) {
  need(list(f.cases).some((c) => list(c.ac).includes(a.id)), `${a.id}: no test case covers it`);
}
if (problems.length) {
  console.error('findings.json has problems:\n- ' + problems.join('\n- '));
  process.exit(1);
}

// ---------- render ----------
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const img = (rel, alt) => {
  if (!rel) return '';
  const mime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' }[
    extname(rel).toLowerCase()
  ] || 'image/png';
  const data = readFileSync(join(runDir, rel)).toString('base64');
  return `<a href="data:${mime};base64,${data}" target="_blank" rel="noopener"><img alt="${esc(alt)}" src="data:${mime};base64,${data}"></a>`;
};
const steps = (arr) => `<ol>${list(arr).map((s) => `<li>${esc(String(s).replace(/^\s*\d+[.)]\s+/, ''))}</li>`).join('')}</ol>`;
const count = (arr, fn) => arr.filter(fn).length;

const cases = f.cases;
const bugs = list(f.bugs).slice().sort((a, b) => SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity));
const passed = count(cases, (c) => c.status === 'pass');
const failed = count(cases, (c) => c.status === 'fail');
const blocked = count(cases, (c) => c.status === 'blocked');

const acRows = f.acceptanceCriteria
  .map((a) => {
    const mine = cases.filter((c) => c.ac.includes(a.id));
    const acBugs = bugs.filter((b) => b.ac === a.id);
    const verdict = mine.some((c) => c.status === 'fail') ? 'fail' : mine.some((c) => c.status === 'blocked') ? 'blocked' : 'pass';
    return `<tr>
      <td><strong>${esc(a.id)}</strong></td>
      <td>${esc(a.text)}</td>
      <td class="chips">${mine.map((c) => `<a class="chip ${c.status}" href="#${esc(c.id)}">${esc(c.id)}</a>`).join(' ')}</td>
      <td>${acBugs.map((b) => `<a href="#${esc(b.id)}">${esc(b.id)}</a>`).join(', ') || '—'}</td>
      <td><span class="pill ${verdict}">${verdict === 'pass' ? 'Met' : verdict === 'fail' ? 'Not met' : 'Blocked'}</span></td>
    </tr>`;
  })
  .join('');

const bugCards = bugs
  .map(
    (b) => `<article class="bug ${b.severity}" id="${esc(b.id)}">
    <header>
      <span class="pill ${b.severity}">${esc(b.severity)}</span>
      <h3>${esc(b.id)} · ${esc(b.title)}</h3>
      <span class="meta">${esc(b.ac)} · cases ${list(b.cases).map((c) => `<a href="#${esc(c)}">${esc(c)}</a>`).join(', ')}${b.reproduced ? ` · reproduced ${esc(b.reproduced)}` : ''}</span>
    </header>
    <div class="cols">
      <div>
        <h4>Steps to reproduce</h4>${steps(b.steps)}
        <h4>Expected</h4><p>${esc(b.expected)}</p>
        <h4>Actual</h4><p class="actual">${esc(b.actual)}</p>
        ${b.impact ? `<h4>Impact</h4><p>${esc(b.impact)}</p>` : ''}
      </div>
      <figure>${img(b.screenshot, b.title)}<figcaption>Click to open full size</figcaption></figure>
    </div>
  </article>`
  )
  .join('');

const caseRows = cases
  .map(
    (c) => `<tr id="${esc(c.id)}">
    <td><strong>${esc(c.id)}</strong></td>
    <td>${c.ac.map(esc).join(', ')}</td>
    <td>${esc(c.type || '')}</td>
    <td><strong>${esc(c.title || '')}</strong>${steps(c.steps)}</td>
    <td>${esc(c.expected)}</td>
    <td>${esc(c.actual)}</td>
    <td><span class="pill ${c.status}">${esc(c.status)}</span></td>
  </tr>`
  )
  .join('');

const proof = cases.find((c) => c.status === 'pass' && c.screenshot);
const sevCount = (s) => count(bugs, (b) => b.severity === s);
const metCount = count(f.acceptanceCriteria, (a) => cases.filter((c) => c.ac.includes(a.id)).every((c) => c.status === 'pass'));

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(f.title)}</title>
<style>
:root{--ink:#1f2933;--muted:#637381;--line:#e3e8ee;--bg:#f6f8fa;--card:#fff;--pass:#15803d;--fail:#b91c1c;--blocked:#a16207;--critical:#b91c1c;--major:#c2410c;--minor:#a16207}
*{box-sizing:border-box}body{margin:0;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:var(--bg)}
.wrap{max-width:1100px;margin:0 auto;padding:32px 24px}
h1{margin:0 0 4px;font-size:28px}h2{margin:40px 0 12px;font-size:20px}h3{margin:0;font-size:17px}h4{margin:14px 0 4px;font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}
p{margin:0}a{color:#1d4ed8}.sub{color:var(--muted)}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-top:24px}
.tile{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px}
.tile b{display:block;font-size:30px;line-height:1.1}.tile span{color:var(--muted);font-size:13px}
.tile.bad b{color:var(--fail)}.tile.good b{color:var(--pass)}
table{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden}
th,td{text-align:left;vertical-align:top;padding:10px 12px;border-bottom:1px solid var(--line)}
th{background:#eef2f6;font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}
tr:last-child td{border-bottom:0}td ol{margin:4px 0 0;padding-left:18px;color:var(--muted)}tr:target,article:target{outline:3px solid #93c5fd}
.pill{display:inline-block;padding:2px 10px;border-radius:999px;font-size:12px;font-weight:700;color:#fff;text-transform:capitalize;white-space:nowrap}
.pill.pass{background:var(--pass)}.pill.fail{background:var(--fail)}.pill.blocked{background:var(--blocked)}
.pill.critical{background:var(--critical)}.pill.major{background:var(--major)}.pill.minor{background:var(--minor)}
.chip{display:inline-block;padding:1px 8px;margin:1px 0;border-radius:6px;font-size:12px;font-weight:600;text-decoration:none;border:1px solid}
.chip.pass{color:var(--pass);background:#f0fdf4}.chip.fail{color:var(--fail);background:#fef2f2}.chip.blocked{color:var(--blocked);background:#fefce8}
.bug{background:var(--card);border:1px solid var(--line);border-left:6px solid;border-radius:12px;padding:18px 20px;margin-bottom:16px}
.bug.critical{border-left-color:var(--critical)}.bug.major{border-left-color:var(--major)}.bug.minor{border-left-color:var(--minor)}
.bug header{display:flex;flex-wrap:wrap;align-items:center;gap:10px}.bug .meta{color:var(--muted);font-size:13px;width:100%}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:6px}@media(max-width:800px){.cols{grid-template-columns:1fr}}
.bug ol{margin:0;padding-left:20px}.actual{color:var(--fail);font-weight:600}
figure{margin:14px 0 0}figure img,.proof img{max-width:100%;border:1px solid var(--line);border-radius:8px;display:block}
figcaption{color:var(--muted);font-size:12px;margin-top:4px}
.questions{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 20px 14px 36px;margin:0}
.proof{max-width:560px}
</style></head><body><div class="wrap">
<h1>🐞 ${esc(f.title)}</h1>
<p class="sub">App: <a href="${esc(f.url)}">${esc(f.url)}</a> · Story: ${esc(f.story || '—')} · Browser: ${esc(f.browser || '—')}<br>
Run: ${esc(f.startedAt || '')}${f.finishedAt ? ' → ' + esc(f.finishedAt) : ''} · Black-box: the agent never saw the app's code.</p>

<div class="tiles">
  <div class="tile ${bugs.length ? 'bad' : 'good'}"><b>${bugs.length}</b><span>bugs found</span></div>
  <div class="tile"><b>${sevCount('critical')} / ${sevCount('major')} / ${sevCount('minor')}</b><span>critical / major / minor</span></div>
  <div class="tile"><b>${metCount} of ${f.acceptanceCriteria.length}</b><span>story rules met</span></div>
  <div class="tile"><b>${cases.length}</b><span>test cases run</span></div>
  <div class="tile good"><b>${passed}</b><span>passed</span></div>
  <div class="tile ${failed ? 'bad' : ''}"><b>${failed}</b><span>failed${blocked ? ` · ${blocked} blocked` : ''}</span></div>
</div>

<h2>Acceptance criteria coverage</h2>
<table><thead><tr><th>ID</th><th>Criterion</th><th>Cases</th><th>Bugs</th><th>Verdict</th></tr></thead><tbody>${acRows}</tbody></table>

<h2>Bugs (${bugs.length})</h2>
${bugCards || '<p class="sub">No bugs found.</p>'}

${list(f.questions).length ? `<h2>Questions for the product owner</h2><ol class="questions">${f.questions.map((q) => `<li>${esc(q)}</li>`).join('')}</ol>` : ''}

${proof ? `<h2>The app working</h2><p class="sub">${esc(proof.id)} · ${esc(proof.title || '')}</p><div class="proof">${img(proof.screenshot, proof.title)}</div>` : ''}

<h2>All test cases (${cases.length})</h2>
<table><thead><tr><th>ID</th><th>AC</th><th>Type</th><th>Case</th><th>Expected</th><th>Actual</th><th>Status</th></tr></thead><tbody>${caseRows}</tbody></table>
</div></body></html>`;

const out = join(runDir, 'report.html');
writeFileSync(out, html);
console.log(`Report written: ${out}`);
console.log(`${bugs.length} bugs (${sevCount('critical')} critical, ${sevCount('major')} major, ${sevCount('minor')} minor) · ${cases.length} cases: ${passed} passed, ${failed} failed, ${blocked} blocked`);
