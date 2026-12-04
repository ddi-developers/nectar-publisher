// Lists, per formatter, model properties that the formatter code reads but the trace did not find in its output.
// These are candidates for the annotations in gen-docs.cjs (flags, types, derived values).
// usage: node scripts/export-mappings/check-coverage.cjs [traceDir]   (run trace.mts first)
const fs = require('fs'); const os = require('os'); const path = require('path');
const repo = path.resolve(__dirname, '../..');
const r = JSON.parse(fs.readFileSync(path.join(process.argv[2] ?? path.join(os.tmpdir(), 'nectar-export-trace'), 'trace.json'), 'utf8'));
const leaf = p => p.replace(/\[\]/g, '').split(' ')[0].split('.').pop();
const props = [...new Set(r.inventory.map(leaf))];
for (const f of ['ddi-c-xml', 'ddi-l-xml', 'ddi-40-l-json', 'ddi-cdi-json-ld']) {
  const src = fs.readFileSync(path.join(repo, 'src/modules/formatters', f + '.ts'), 'utf8');
  const found = new Set(Object.keys(r.formats[f]).map(leaf));
  const used = props.filter(p => new RegExp('\\.' + p + '\\b').test(src));
  console.log(f, 'used:', used.length, 'found:', found.size, '-> not traced:', used.filter(p => !found.has(p)).join(', '));
}
