// Writes docs/<format>-mapped-fields.md and docs/<format>-unmapped-fields.md from trace.json
// (paths found by the sentinel trace) plus the annotations below (derived/conditional mappings
// that cannot be traced by value, found by reading the formatters).
// Run trace.mts first. The commit named in the files is the last one that changed the models or formatters.
// usage: node scripts/export-mappings/gen-docs.cjs [traceDir]   (default: <tmp>/nectar-export-trace)
const fs = require('fs'); const os = require('os'); const path = require('path'); const { execSync } = require('child_process');
const repo = path.resolve(__dirname, '../..');
const traceFile = path.join(process.argv[2] ?? path.join(os.tmpdir(), 'nectar-export-trace'), 'trace.json');
const docsDir = path.join(repo, 'docs');
const commit = execSync('git log -1 --format=%h -- src/models src/modules/formatters', { cwd: repo, encoding: 'utf8' }).trim();
const trace = JSON.parse(fs.readFileSync(traceFile, 'utf8'));

const FORMATS = [
  { key: 'ddi-c-xml', file: 'ddi-codebook-2.5', title: 'DDI Codebook 2.5 (XML)', src: 'ddi-c-xml.ts', kind: 'xml' },
  { key: 'ddi-l-xml', file: 'ddi-lifecycle-3.3', title: 'DDI Lifecycle 3.3 (XML)', src: 'ddi-l-xml.ts', kind: 'xml' },
  { key: 'ddi-40-l-json', file: 'ddi-lifecycle-4.0', title: 'DDI Lifecycle 4.0 (JSON)', src: 'ddi-40-l-json.ts', kind: 'json' },
  { key: 'ddi-cdi-json-ld', file: 'ddi-cdi-1.0', title: 'DDI-CDI 1.0 (JSON-LD)', src: 'ddi-cdi-json-ld.ts', kind: 'json' },
];

const SECTIONS = [
  ['Study information', f => /^(studyName|studyDescription|studyGroup|studyInformation)/.test(f)],
  ['Variables', f => f.startsWith('columns') && !f.includes('codeValues')],
  ['Code values of variables', f => f.startsWith('columns') && f.includes('codeValues')],
  ['Questionnaire', f => f.startsWith('associatedQuestionnaire')],
  ['Data file', () => true],
];

// ---- annotations: extra (untraceable) paths and notes per field, per format ----
const DDI_C_VAR = '/codeBook/dataDscr/var';
const L = '/ddi:FragmentInstance/ddi:Fragment';
const A = {
  'ddi-c-xml': {
    'data[][]': { paths: ['/codeBook/fileDscr/fileTxt/dimensns/caseQnty'], note: 'Derived: number of rows (`data.length`), not the values themselves.' },
    'columns[] (number of variables)': { paths: ['/codeBook/fileDscr/fileTxt/dimensns/varQnty'], note: 'Derived: `columns.length`.' },
    'columns[].coded': { paths: [`${DDI_C_VAR}/@representationType`], note: '`true` → `"code"`.' },
    'columns[].hasIntendedDataType.type': { paths: [`${DDI_C_VAR}/@representationType`, `${DDI_C_VAR}/@otherRepresentationType`], note: 'For uncoded variables: `datetime` → `datetime`, `string` → `text`, `numeric`/`decimal` → `numeric`, anything else → `other` plus `@otherRepresentationType` with the type (or `hasIntendedDataType.id` if no type is set).' },
    'columns[].hasIntendedDataType.id': { paths: [`${DDI_C_VAR}/@otherRepresentationType`], note: 'Only if `hasIntendedDataType.type` is not a string.' },
    'columns[].valuesUnique[]': { paths: [`${DDI_C_VAR}/sumStat[@type='min']`, `${DDI_C_VAR}/sumStat[@type='max']`], note: 'Derived: minimum and maximum of the unique values, only if `hasIntendedDataType.type` is `numeric`. An empty list yields `Infinity`/`-Infinity`.' },
    'columns[].codeValues[]': { paths: [`${DDI_C_VAR}/catgry`], note: 'One `catgry` per code value.' },
    'columns[].codeValues[].frequency': { note: 'Written with `@type="freq"`, only if the frequency is not empty or 0.' },
    'columns[].varFormat.type': { paths: [`${DDI_C_VAR}/varFormat/@type`], note: '`character` or `numeric` (case-insensitive); any other value is written as `numeric`. `varFormat` is only written if one of type, schema or otherCategory is set.' },
    'columns[].varFormat.schema': { paths: [`${DDI_C_VAR}/varFormat/@schema`], note: '`SAS`, `SPSS`, `IBM`, `ANSI`, `ISO`, `XML-Data` (case-insensitive); any other value is written as `other`.' },
    'columns[].varFormat.otherCategory': { paths: [`${DDI_C_VAR}/varFormat/@category`], note: 'Lower-cased; `date`, `time`, `currency`, `other` → `@category`, any other value → `@otherCategory`.' },
    'fileName': { note: 'Also used as the ID of the file description, referenced by each `var/@files`.' },
    'studyName': { note: '`stdyDscr` is always written; `titl` is empty if no study name is set.' },
    'studyInformation.alternativeTitles[].type': { paths: ['/codeBook/stdyDscr/citation/titlStmt/subTitl', '/codeBook/stdyDscr/citation/titlStmt/altTitl', '/codeBook/stdyDscr/citation/titlStmt/parTitl'], note: 'Selects the element for the title: `Subtitle` → `subTitl`, `AlternativeTitle` → `altTitl`, `TranslatedTitle` → `parTitl`; titles of type `Other` are not written.' },
    'studyInformation.thesozKeywords[]': { note: 'Written with `@vocab="TheSoz"`.' },
    'studyInformation.collectionPeriods[].start': { note: '`@event="start"`, or `"single"` if the period has no end date; the date is written as text and in `@date`.' },
    'studyInformation.collectionPeriods[].end': { note: '`@event="end"`, or `"single"` if the period has no start date.' },
    'studyInformation.countries[]': { note: 'The ISO code is written as text and as `@abbr`; no country name is captured.' },
    'studyInformation.timeMethods[]': { paths: ['/codeBook/stdyDscr/method/dataColl/timeMeth/concept'], note: 'A term of the DDI CV TimeMethod is wrapped in `concept` with `@vocab` and `@vocabURI`; other values are written as plain text.' },
    'studyInformation.samplingProcedures[]': { paths: ['/codeBook/stdyDscr/method/dataColl/sampProc/concept'], note: 'A term of the DDI CV SamplingProcedure is wrapped in `concept` with `@vocab` and `@vocabURI`; other values as plain text.' },
    'studyInformation.collectionModes[]': { paths: ['/codeBook/stdyDscr/method/dataColl/collMode/concept'], note: 'A term of the DDI CV ModeOfCollection is wrapped in `concept` with `@vocab` and `@vocabURI`; other values as plain text.' },
    'studyInformation.contributors[].role': { note: 'Written as entered (DDI ContributorRole term).' },
    'studyInformation.publications[].citation': { note: 'Full citation as plain text of `relPubl`.' },
  },
  'ddi-l-xml': {
    'columns[].coded': { paths: [`${L}/l:Variable/l:VariableRepresentation/r:CodeRepresentation`, `${L}/l:CodeList`, `${L}/l:CategoryScheme`, `${L}/l:Category`], note: '`true` → code representation referencing a code list; a `l:CodeList`, `l:CategoryScheme` and one `l:Category` per code value are written.' },
    'columns[].hasIntendedDataType.type': { paths: [`${L}/l:Variable/l:VariableRepresentation/r:NumericRepresentation`, `${L}/l:Variable/l:VariableRepresentation/r:TextRepresentation`, `${L}/l:Variable/l:VariableRepresentation/r:DateTimeRepresentation`], note: 'For uncoded variables: `numeric`/`decimal`/`boolean` → `r:NumericRepresentation`, `string` → `r:TextRepresentation`, `datetime` → `r:DateTimeRepresentation`; other types get no representation.' },
    'columns[].hasIntendedDataType.id': { note: 'Path depends on the representation chosen by `coded` and `hasIntendedDataType.type`.' },
    'columns[].codeValues[]': { paths: [`${L}/l:CodeList/l:Code`, `${L}/l:Category`], note: 'One `l:Code` and one `l:Category` per code value.' },
    'columns[].codeValues[].label': { note: '`r:Label` is only written if a label is set.' },
    'studyInformation.alternativeTitles[].type': { paths: [`${L}/s:StudyUnit/r:Citation/r:SubTitle`, `${L}/s:StudyUnit/r:Citation/r:AlternateTitle`], note: '`Subtitle` → `r:SubTitle`, `AlternativeTitle` → `r:AlternateTitle`; `TranslatedTitle` and `Other` are not written.' },
    'studyInformation.contributors[].role': { note: 'A term of the DDI CV ContributorRole gets `@controlledVocabularyID`, `@controlledVocabularyAgencyName` and `@controlledVocabularyVersionID`.' },
    'studyInformation.thesozKeywords[]': { note: 'Written with `@controlledVocabularyName="TheSoz"`.' },
    'studyInformation.timeMethods[]': { note: 'DDI CV terms get the controlled vocabulary attributes (see contributor role).' },
    'studyInformation.samplingProcedures[]': { note: 'DDI CV terms get the controlled vocabulary attributes.' },
    'studyInformation.collectionModes[]': { note: 'Written in each collection event; DDI CV terms get the controlled vocabulary attributes.' },
    'studyInformation.collectionPeriods[].start': { note: 'One `d:CollectionEvent` per period; a period with only one date is written as `r:SimpleDate`.' },
    'associatedQuestionnaire.questions[].answerType': { paths: [`${L}/d:QuestionItem/d:NumericDomain`, `${L}/d:QuestionItem/d:DateTimeDomain`, `${L}/d:QuestionItem/d:TextDomain`, `${L}/d:QuestionItem/d:CodeDomain`], note: '`numeric` → `d:NumericDomain`, `date/time` → `d:DateTimeDomain`, `text` → `d:TextDomain`, anything else → `d:CodeDomain` (same in `d:QuestionGrid`).' },
    'associatedQuestionnaire.questions[].multipleItems': { paths: [`${L}/d:QuestionGrid`, `${L}/d:QuestionGrid/d:GridDimension`, `${L}/d:QuestionConstruct/r:QuestionReference/r:TypeOfObject`], note: '`true` → `d:QuestionGrid` with a `d:GridDimension`, otherwise `d:QuestionItem`; the question construct references the matching type.' },
    'associatedQuestionnaire.questions[].answerCodesReference': { note: 'Also used for the code list of the grid dimension, where the item code list (`itemCodesReference`) would be expected.' },
    'associatedQuestionnaire.questions[].interviewerInstructionReference': { note: 'Written on the question construct.' },
    'associatedQuestionnaire.questions[].programmingInstructionReference': { note: 'Written on the question construct as `d:InterviewerInstructionReference` (DDI 3.3 has no separate programming instruction reference).' },
    'associatedQuestionnaire.questions[].respondentInstructionReference': { note: 'Written on the question item/grid.' },
    'fileName': { note: 'Written as `file:///` + the file name.' },
    'associatedQuestionnaire.intervInstrSchemeUuid': { note: 'Interviewer, respondent and programming instructions are each written as a separate `d:InterviewerInstructionScheme`, labelled with the target audience.' },
  },
  'ddi-40-l-json': {
    'columns[].coded': { paths: ['Variable.VariableRepresentation.ValueRepresentation › CodeRepresentationBaseType'], note: '`true` → code representation with a reference to the code list (the code list itself is not written).' },
    'columns[].hasIntendedDataType.type': { paths: ['Variable.VariableRepresentation.ValueRepresentation › NumericRepresentationBaseType', 'Variable.VariableRepresentation.ValueRepresentation › TextRepresentationBaseType', 'Variable.VariableRepresentation.ValueRepresentation › DateTimeRepresentationBaseType'], note: 'For uncoded variables: `numeric`/`decimal`/`boolean` → numeric, `string` → text, `datetime` → date/time representation.' },
    'columns[].id': { note: 'Used as the variable ID (instead of `columns[].uuid`).' },
    'fileName': { note: 'Written as `file:///` + the URI-encoded file name.' },
  },
  'ddi-cdi-json-ld': {
    'columns[].hasIntendedDataType.type': { paths: ['InstanceVariable.physicalDataType › ControlledVocabularyEntry.entryValue'], note: 'Written as the internal type name (`numeric`, `string`, …).' },
    'columns[].coded': { paths: ['SubstantiveValueDomain', 'skos:ConceptScheme', 'InstanceVariable.takesSubstantiveValuesFrom_SubstantiveValueDomain'], note: '`true` → a `SubstantiveValueDomain`, a `skos:ConceptScheme` and the code values are written.' },
    'columns[].role': { paths: ['IdentifierComponent.isDefinedBy', 'AttributeComponent.isDefinedBy', 'MeasureComponent.isDefinedBy', 'WideDataStructure.has_DataStructureComponent'], note: '`Identifier`, `Attribute` or `Measure` create the matching component; other roles are not written. `IdentifierComponent.isDefinedBy` points to `#instanceVariable-<uuid>`, the other two to `#<uuid>`, which is not defined in the document.' },
    'columns[].label': { note: 'Written into `locationVariant`, which describes location variants of a label; the label text would be expected in `LabelForDisplay.languageSpecificString`.' },
    'columns[].uuid': { note: 'Part of all generated `@id`s and references; `SubstantiveValueDomain.recommendedDataType` holds `ConceptScheme-<uuid>` instead of a data type.' },
    'columns[].values[] / valuesUnique[]': { note: 'Concept IRIs `#<id>-concept-<value>` are built from the unique values of `values`.' },
    'columns[].codeValues[].isMissingValue': { paths: ['(untyped object in DDICDIModels).isMissingValue'] },
    'columns[].codeValues[].value': { note: 'The internal code value objects are written as they are, as untyped objects inside an array in `DDICDIModels` (not as CDI classes).' },
    'studyInformation.alternativeTitles[].type': { paths: ['WideDataset.catalogDetails › CatalogDetails.subTitle', 'WideDataset.catalogDetails › CatalogDetails.alternativeTitle'], note: '`Subtitle` → `subTitle`, `AlternativeTitle` → `alternativeTitle`; `TranslatedTitle` and `Other` are not written.' },
    'studyInformation.contributors[].role': { note: 'Written as entered (DDI ContributorRole term).' },
    'uuid': { note: 'Part of the `@id` of `PhysicalDataset` and `WideDataset`.' },
  },
};
// rename untyped CDI code value paths
const untyped = p => /^[a-zA-Z]+$/.test(p) ? `(untyped object in DDICDIModels).${p}` : p;

// ---- remarks for unmapped fields (shared, overridable per format) ----
const R = {
  'data[][]': 'The data values themselves; exported by the CSV export.',
  'columns[].values[]': 'Raw values of the variable; exported by the CSV export.',
  'columns[].valuesUnique[]': 'Internal list of distinct values, used to build code lists.',
  'errors[]': 'Parsing errors of the imported file; internal.',
  'delimiter': 'Setting for reading the data file.', 'linebreak': 'Setting for reading the data file.', 'encoding': 'Setting for reading the data file.', 'firstRowIsHeader': 'Setting for reading the data file.',
  'lastModified': 'Modification date of the imported file.',
  'associatedQuestionnaire.questions[].showDetails': 'UI state of the questionnaire editor; internal.',
  'columns[].position': 'Column order in the data file.',
  'columns[].codeValues[].isMissingValue': 'Missing value flag of a code.',
  'studyInformation.collectionDateFormat': 'Describes the input format of the collection dates only; dates are written as entered.',
  'studyInformation.alternativeTitles[].title (type Other)': 'No title type to map titles of type `Other` to.',
};
const SUGGEST = {
  'ddi-c-xml': {
    'studyGroupName': 'Possible target: `stdyDscr/citation/serStmt/serName`.',
    'studyGroupDescription': 'Possible target: `stdyDscr/citation/serStmt/serInfo`.',
    'studyInformation.publishers[]': 'Possible targets: `citation/distStmt/distrbtr` or `citation/prodStmt/producer`; unclear whether the publisher is the producer or the distributor.',
    'studyInformation.publicationYear': 'Possible targets: `citation/distStmt/distDate` or `citation/prodStmt/prodDate`, depending on the publisher decision.',
    'studyInformation.publications[].identifier': 'Possible target: `othrStdyMat/relPubl/citation/titlStmt/IDNo`; requires a structured citation with a title.',
    'columns[].codeValues[].isMissingValue': 'Possible target: `var/catgry/@missing="Y"`.',
    'columns[].minValue': 'Minimum and maximum are computed from `valuesUnique` instead (see mapped fields).',
    'columns[].maxValue': 'Minimum and maximum are computed from `valuesUnique` instead (see mapped fields).',
    'columns[].responseUnit': 'Possible target: `var/respUnit`.',
  },
};

const fieldOf = k => k.split(' (')[0].replace(/ \/ .*/, '');
const qualifierOf = k => (k.match(/ \((.+)\)$/) || [])[1];

for (const fmt of FORMATS) {
  const hits = trace.formats[fmt.key];
  const ann = A[fmt.key] || {};
  // collect mapped rows: field -> {paths:[{path, qualifier, within}], notes}
  const rows = {};
  const row = f => (rows[f] ??= { paths: [], notes: [] });
  for (const [key, paths] of Object.entries(hits)) {
    const isVariant = /\(type |\(single date\)/.test(key);
    const f = isVariant ? key.split(' (')[0] : key;
    const q = isVariant ? qualifierOf(key) : undefined;
    for (const p of paths) {
      const within = p.endsWith('(part of value)');
      const clean = (fmt.key === 'ddi-cdi-json-ld' ? untyped : (x => x))(p.replace(/\s+\(part of value\)$/, ''));
      row(f).paths.push({ path: clean, qualifier: q, within });
    }
  }
  for (const [f, a] of Object.entries(ann)) {
    if (!a.paths && !rows[f]) continue;   // note for a field that is not mapped: skip
    for (const p of a.paths ?? []) row(f).paths.push({ path: p, derived: true });
    if (a.note) row(f).notes.push(a.note);
  }
  // titles by type: mapped variants
  const mappedTitleTypes = new Set(Object.keys(hits).filter(k => k.startsWith('studyInformation.alternativeTitles[].title (type ')).map(qualifierOf).map(q => q.replace('type ', '')));

  // inventory with title variants expanded
  const inventory = trace.inventory.flatMap(f => f === 'studyInformation.alternativeTitles[].title'
    ? ['AlternativeTitle', 'Subtitle', 'TranslatedTitle', 'Other'].map(t => `${f} (type ${t})`) : [f])
    .filter(f => f !== 'columns[].codeValues[]');
  const isMapped = f => {
    const m = f.match(/^studyInformation\.alternativeTitles\[\]\.title \(type (.+)\)$/);
    if (m) return mappedTitleTypes.has(m[1]);
    if (f === 'columns[].values[]' || f === 'columns[].valuesUnique[]') return Boolean(rows[f] || rows['columns[].values[] / valuesUnique[]']);
    return Boolean(rows[f]);
  };

  const fmtPath = p => {
    let s = '`' + p.path + '`';
    if (p.qualifier) s = `*${p.qualifier}:* ` + s;
    if (p.within) s += ' *(within value)*';
    return s;
  };
  const esc = s => s.replace(/\|/g, '\\|');
  const header = (kind) => [
    `# ${kind} fields – ${fmt.title}`, '',
    `Export: \`src/modules/formatters/${fmt.src}\`. Generated from commit \`${commit}\`; see [README](README.md) for how this list was produced.`, '',
  ];

  // ---- mapped ----
  const out = header('Mapped');
  out.push(fmt.kind === 'xml'
    ? 'Paths are XPaths with the prefixes used in the export; positions are omitted, so a path stands for every repetition.'
    : 'Paths are `Class.property` chains, starting at the object\'s class (`' + (fmt.key === 'ddi-cdi-json-ld' ? '@type' : '$type') + '`). `›` steps into a nested object of the named class.', '');
  out.push('*(within value)*: the field is part of a longer value, e.g. an identifier inside a URN or `@id`. ' +
    'Rows without a value path are mappings that depend on the field\'s value (types, flags, counts), taken from the formatter code.', '');
  for (const [title, test] of SECTIONS) {
    const fields = Object.keys(rows).filter(f => test(f) && SECTIONS.find(([, t]) => t(f))[0] === title).sort();
    if (!fields.length) continue;
    out.push(`## ${title}`, '', '| Model field | Path in export | Notes |', '|---|---|---|');
    for (const f of fields) {
      const r = rows[f];
      // a qualified path (e.g. "single date") that equals an unqualified one adds nothing
      const plain = new Set(r.paths.filter(p => !p.qualifier).map(p => p.path + p.within));
      const paths = r.paths.filter(p => !(p.qualifier === 'single date' && plain.has(p.path + p.within)));
      const uniq = [...new Map(paths.map(p => [fmtPath(p), p])).keys()];
      out.push(`| \`${esc(f)}\` | ${uniq.map(esc).join('<br>')} | ${esc(r.notes.join(' '))} |`);
    }
    out.push('');
  }
  fs.writeFileSync(path.join(docsDir, `${fmt.file}-mapped-fields.md`), out.join('\n'));

  // ---- unmapped ----
  const un = header('Unmapped');
  un.push('Fields of the internal data model (`src/models`) that this export does not write.', '');
  const unmapped = inventory.filter(f => !isMapped(f));
  for (const [title, test] of SECTIONS) {
    const fields = unmapped.filter(f => SECTIONS.find(([, t]) => t(f))[0] === title).sort();
    if (!fields.length) continue;
    un.push(`## ${title}`, '');
    const all = inventory.filter(f => SECTIONS.find(([, t]) => t(f))[0] === title);
    if (fields.length === all.length) un.push(`None of the ${title.toLowerCase()} fields is written by this export.`, '');
    un.push('| Model field | Remark |', '|---|---|');
    const remark = f => SUGGEST[fmt.key]?.[f] ?? R[f] ?? (/(^|\.|\[\]\.)(uuid|[a-zA-Z]+Uuid)$/.test(f) ? 'Internal identifier (UUID).' : '');
    for (const f of fields) un.push(`| \`${esc(f)}\` | ${esc(remark(f))} |`);
    un.push('');
  }
  fs.writeFileSync(path.join(docsDir, `${fmt.file}-unmapped-fields.md`), un.join('\n'));
  console.log(fmt.file, 'mapped', Object.keys(rows).length, 'unmapped', unmapped.length);
}
