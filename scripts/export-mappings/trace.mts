// Traces where each field of the internal data model ends up in the exports.
// Every leaf of a fully populated Dataset gets a unique marker value (S~n~ for strings, distinct
// numbers for numbers); the four formatters are run and every marker found in the output is
// reported with its XPath (XML) or class/property path (JSON).
// The trace and the sentinel outputs are written to <outDir> (default: <tmp>/nectar-export-trace).
// usage: node scripts/export-mappings/trace.mts [outDir]   (run from the repository root)
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { createRequire } from 'node:module';
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const outDir = process.argv[2] ?? path.join(os.tmpdir(), 'nectar-export-trace');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'trace.json');
const require = createRequire(path.join(repo, 'package.json'));
const { DOMImplementation, XMLSerializer, DOMParser } = require('@xmldom/xmldom');
Object.assign(globalThis, { window: { crypto: globalThis.crypto }, document: { implementation: new DOMImplementation() }, XMLSerializer });
const imp = (p: string) => import(pathToFileURL(path.join(repo, p)).href);

const { Dataset } = await imp('src/models/Dataset.ts');
const { DatasetColumn } = await imp('src/models/DatasetColumn.ts');
const { CodeValue } = await imp('src/models/CodeValue.ts');
const { Questionnaire, Question, CodeList, Instruction } = await imp('src/models/Questionnaire.ts');
const SI = await imp('src/models/StudyInformation.ts');

// ---------- sentinel dataset ----------
const markers: Record<string, string> = {};   // marker -> model path (indices replaced by [])
let n = 0;
const S = (p: string) => { const m = `S~${++n}~`; markers[m] = p; return m; };
let num = 700000;
const N = (p: string, isInt = true) => { const v = isInt ? ++num : (++num) + 0.25; markers[String(v)] = p; return v; };

const ds = new Dataset(undefined, 'x', 'x');
ds.fileName = S('fileName'); ds.studyName = S('studyName'); ds.studyDescription = S('studyDescription');
ds.studyGroupName = S('studyGroupName'); ds.studyGroupDescription = S('studyGroupDescription');
ds.fileSize = N('fileSize'); ds.mimeType = S('mimeType'); ds.sha256 = S('sha256'); ds.delimiter = S('delimiter');
ds.linebreak = S('linebreak'); ds.lastModified = new Date(Date.UTC(2031, 6, 9, 8, 7, 6)); markers['2031-07-09'] = 'lastModified';
ds.encoding = S('encoding'); ds.errors = [S('errors[]')]; ds.uuid = S('uuid'); ds.dataCollectionUuid = S('dataCollectionUuid');

// columns: one per branch the formatters distinguish (coded, numeric, decimal, string, date/time)
const colKinds: [string, boolean, string][] = [['coded', true, 'numeric'], ['numeric', false, 'numeric'], ['decimal', false, 'decimal'], ['string', false, 'string'], ['datetime', false, 'datetime']];
ds.columns = colKinds.map(([kind, coded, type], i) => {
  const c = new DatasetColumn('x');
  const P = (f: string) => `columns[].${f}`;
  c.position = N(P('position')); c.id = S(P('id')); c.name = S(P('name')); c.label = S(P('label')); c.description = S(P('description'));
  c.role = S(P('role')); c.responseUnit = S(P('responseUnit')); c.dataType = S(P('dataType'));
  c.varFormat.type = S(P('varFormat.type')); c.varFormat.schema = S(P('varFormat.schema')); c.varFormat.otherCategory = S(P('varFormat.otherCategory'));
  c.hasIntendedDataType = { id: S(P('hasIntendedDataType.id')), label: S(P('hasIntendedDataType.label')), type };
  c.minValue = N(P('minValue'), false); c.maxValue = N(P('maxValue'), false);
  c.uuid = S(P('uuid')); c.codeListUuid = S(P('codeListUuid')); c.categorySchemeUuid = S(P('categorySchemeUuid'));
  c.questionReference = S(P('questionReference')); c.agency = S(P('agency')); c.version = S(P('version'));
  c.coded = coded;
  const v1 = S(P('values[] / valuesUnique[]')), v2 = S(P('values[] / valuesUnique[]'));
  c.values = [v1, v2, v1]; c.valuesUnique = [v1, v2];
  if (coded) {
    c.codeValues = [false, true].map(isMissing => new CodeValue({ value: S('columns[].codeValues[].value'), label: S('columns[].codeValues[].label'),
      frequency: N('columns[].codeValues[].frequency'), isMissingValue: isMissing, uuid: S('columns[].codeValues[].uuid'), categoryUuid: S('columns[].codeValues[].categoryUuid') }));
  }
  return c;
});
ds.data = [ds.columns.map((c: any) => c.name), ds.columns.map((c: any) => c.values[0])];

// questionnaire: one question per answer type, one of them a grid with items
const CL = (p: string) => new CodeList({ uuid: S(`${p}.uuid`), categorySchemeUuid: S(`${p}.categorySchemeUuid`), name: S(`${p}.name`), description: S(`${p}.description`),
  codeValues: [{ value: S(`${p}.codeValues[].value`), label: S(`${p}.codeValues[].label`), frequency: N(`${p}.codeValues[].frequency`), uuid: S(`${p}.codeValues[].uuid`), categoryUuid: S(`${p}.codeValues[].categoryUuid`) }] });
const INS = (p: string) => new Instruction({ uuid: S(`${p}.uuid`), instructionText: S(`${p}.instructionText`) });
const q = new Questionnaire({ uuid: 'x', sequenceUuid: 'x', questions: [], items: [], answers: [], interviewerInstructions: [], respondentInstructions: [], programmingInstructions: [] });
const A = 'associatedQuestionnaire';
q.uuid = S(`${A}.uuid`); q.sequenceUuid = S(`${A}.sequenceUuid`); q.intervInstrSchemeUuid = S(`${A}.intervInstrSchemeUuid`);
q.respInstrSchemeUuid = S(`${A}.respInstrSchemeUuid`); q.progInstrSchemeUuid = S(`${A}.progInstrSchemeUuid`); q.questionSchemeUuid = S(`${A}.questionSchemeUuid`);
q.interviewerInstructions = [INS(`${A}.interviewerInstructions[]`)]; q.respondentInstructions = [INS(`${A}.respondentInstructions[]`)]; q.programmingInstructions = [INS(`${A}.programmingInstructions[]`)];
q.items = [CL(`${A}.items[]`)]; q.answers = [CL(`${A}.answers[]`)];
const QP = (f: string) => `${A}.questions[].${f}`;
q.questions = (['coded', 'numeric', 'text', 'date/time', 'coded'] as const).map((answerType, i) => new Question({
  uuid: S(QP('uuid')), constructUuid: S(QP('constructUuid')), answerType, multipleItems: i === 4, multipleAnswers: i === 4,
  basedOnReference: S(QP('basedOnReference')), questionNr: S(QP('questionNr')), questionName: S(QP('questionName')), concept: S(QP('concept')),
  introText: S(QP('introText')), questionText: S(QP('questionText')), outroText: S(QP('outroText')),
  interviewerInstructionReference: S(QP('interviewerInstructionReference')), respondentInstructionReference: S(QP('respondentInstructionReference')),
  programmingInstructionReference: S(QP('programmingInstructionReference')), answerLabel: S(QP('answerLabel')),
  itemCodesReference: S(QP('itemCodesReference')), answerCodesReference: S(QP('answerCodesReference')) }));
ds.associatedQuestionnaire = q;

// study information: every repeatable with one entry, titles once per type, two collection periods
const si = ds.studyInformation; const I = (f: string) => `studyInformation.${f}`;
si.alternativeTitles = SI.TitleTypes.map((type: string) => Object.assign(new SI.AlternativeTitle(), { title: S(I(`alternativeTitles[].title (type ${type})`)), type }));
si.principalInvestigators = [Object.assign(new SI.Agent(), { name: S(I('principalInvestigators[].name')), institution: S(I('principalInvestigators[].institution')) })];
si.publishers = [S(I('publishers[]'))]; si.publicationYear = 2077; markers['2077'] = I('publicationYear');
si.availability = S(I('availability'));
si.contributors = [Object.assign(new SI.Contributor(), { name: S(I('contributors[].name')), institution: S(I('contributors[].institution')), role: S(I('contributors[].role')) })];
for (const f of ['funders', 'subjects', 'topicKeywords', 'thesozKeywords', 'countries', 'regions', 'timeMethods', 'samplingProcedures', 'collectionModes']) (si as any)[f] = [S(I(`${f}[]`))];
si.universe = S(I('universe')); si.collectionDateFormat = S(I('collectionDateFormat'));
si.collectionPeriods = [Object.assign(new SI.CollectionPeriod(), { start: S(I('collectionPeriods[].start')), end: S(I('collectionPeriods[].end')) }),
  Object.assign(new SI.CollectionPeriod(), { start: S(I('collectionPeriods[].start (single date)')), end: '' })];
si.publications = [Object.assign(new SI.Publication(), { citation: S(I('publications[].citation')), identifier: S(I('publications[].identifier')) })];
si.notes = S(I('notes'));

// ---------- model inventory (all leaf paths of the populated object) ----------
const inventory = new Set<string>();
(function walk(o: any, p: string) {
  if (o instanceof Date || o === null || typeof o !== 'object') { inventory.add(p); return; }
  if (Array.isArray(o)) { if (o.length === 0) inventory.add(p + '[]'); o.forEach(e => walk(e, p + '[]')); return; }
  for (const k of Object.keys(o)) walk(o[k], p ? `${p}.${k}` : k);
})(ds, '');

// ---------- run formatters ----------
const formats: Record<string, () => string> = {
  'ddi-c-xml': () => (globalThis as any).fmt.c(ds), 'ddi-l-xml': () => (globalThis as any).fmt.l(ds),
  'ddi-40-l-json': () => (globalThis as any).fmt.l4(ds), 'ddi-cdi-json-ld': () => (globalThis as any).fmt.cdi(ds),
};
(globalThis as any).fmt = {
  c: (await imp('src/modules/formatters/ddi-c-xml.ts')).toDdiCXml, l: (await imp('src/modules/formatters/ddi-l-xml.ts')).toDdiLXml,
  l4: (await imp('src/modules/formatters/ddi-40-l-json.ts')).toDdi40LJson, cdi: (await imp('src/modules/formatters/ddi-cdi-json-ld.ts')).toDdiCdiJsonLd,
};
const markerRe = /[Ss]~\d+~|\b7\d{5}(?:\.25)?\b|\b2077\b|2031-07-09/g;
const result: any = { inventory: [...inventory].sort(), markers, formats: {} };

for (const [name, run] of Object.entries(formats)) {
  const out = run();
  fs.writeFileSync(path.join(path.dirname(outFile), `sentinel.${name}.${name.includes('xml') ? 'xml' : 'json'}`), out);
  const hits: Record<string, Set<string>> = {};
  const add = (value: string, where: string) => {
    for (const m of value.match(markerRe) ?? []) {
      const field = markers[m.toUpperCase()] ?? markers[m]; if (!field) continue;
      const exact = value.trim().toUpperCase() === m.toUpperCase();
      (hits[field] ??= new Set()).add(where + (exact ? '' : '  (part of value)'));
    }
  };
  if (name.includes('xml')) {
    const doc = new DOMParser().parseFromString(out, 'text/xml');
    const walk = (el: any, p: string) => {
      const here = `${p}/${el.nodeName}`;
      for (const a of Array.from(el.attributes ?? []) as any[]) if (!a.name.startsWith('xmlns')) add(a.value, `${here}/@${a.name}`);
      for (const c of Array.from(el.childNodes) as any[]) {
        if (c.nodeType === 1) walk(c, here);
        else if (c.nodeType === 3 || c.nodeType === 4) add(c.data, here);
      }
    };
    walk(doc.documentElement, '');
  } else {
    const typeKey = name === 'ddi-cdi-json-ld' ? '@type' : '$type';
    const walk = (o: any, p: string) => {
      if (Array.isArray(o)) { o.forEach(e => walk(e, p)); return; }
      if (o && typeof o === 'object') {
        const t = o[typeKey];
        const base = t ? (p ? `${p} › ${t}` : t) : p;
        for (const [k, v] of Object.entries(o)) { if (k === typeKey) continue; walk(v, base ? `${base}.${k}` : k); }
        return;
      }
      if (typeof o === 'string' || typeof o === 'number') add(String(o), p);
    };
    const parsed = JSON.parse(out);
    walk(name === 'ddi-cdi-json-ld' ? parsed.DDICDIModels : parsed.items, '');
  }
  result.formats[name] = Object.fromEntries(Object.entries(hits).map(([k, v]) => [k, [...v].sort()]));
}
fs.writeFileSync(outFile, JSON.stringify(result, null, 1));
console.log('inventory', inventory.size, 'markers', Object.keys(markers).length);
for (const [f, h] of Object.entries(result.formats)) console.log(f, 'fields found:', Object.keys(h as any).length);
