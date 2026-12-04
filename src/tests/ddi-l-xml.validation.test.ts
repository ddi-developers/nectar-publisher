/// <reference types="vite/client" />
// Validates the DDI Lifecycle 3.3 export against the official XML Schema
// (src/tests/schemas/ddi-lifecycle-3.3) and checks that all references resolve.
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { validateXML } from 'xmllint-wasm';
import { DOMImplementation as XmlDomImplementation, DOMParser as XmlDomParser, XMLSerializer as XmlDomSerializer } from '@xmldom/xmldom';
// @ts-expect-error utils.js has no type declarations
import { Parser } from '../modules/utils.js';
import { toDdiLXml } from '../modules/formatters/ddi-l-xml.ts';
import { Dataset } from '../models/Dataset.ts';
import { Questionnaire } from '../models/Questionnaire.ts';
import { questionnaireExample } from '../models/questionnaireExample.ts';
import { AlternativeTitle, Agent, CollectionPeriod, Contributor, Publication } from '../models/StudyInformation.ts';
import csvText from './data/parsecsv-1.test.csv?raw';

// utils.js starts a WebR worker on import, which is not needed for CSV files and fails under Node
vi.mock('webr', () => ({ WebR: class {} }));

// happy-dom's createDocument returns an HTML document, so build the export with a real XML DOM
beforeEach(() => {
  vi.spyOn(document, 'implementation', 'get').mockReturnValue(new XmlDomImplementation() as unknown as DOMImplementation);
  vi.stubGlobal('XMLSerializer', XmlDomSerializer);
  return () => { vi.restoreAllMocks(); vi.unstubAllGlobals(); };
});

const schemaDir = './schemas/ddi-lifecycle-3.3/';
// .ent files are XHTML character entities included by xhtml-charent-1.xsd
const schemaFiles = import.meta.glob(['./schemas/ddi-lifecycle-3.3/**/*.xsd', './schemas/ddi-lifecycle-3.3/**/*.ent'],{ query: '?raw', import: 'default', eager: true }) as Record<string, string>;
// file names relative to the schema folder, so that relative schemaLocation imports resolve
const schemas = Object.entries(schemaFiles).map(([path, contents]) => ({ fileName: path.slice(schemaDir.length), contents }));
const instanceSchema = schemas.find(s => s.fileName === 'instance.xsd')!;
const preload = schemas.filter(s => s !== instanceSchema);

async function validationErrors(xml: string): Promise<string[]> {
  const result = await validateXML({ xml: [{ fileName: 'ddi-l.xml', contents: xml }], schema: [instanceSchema], preload });
  return result.errors.map(e => e.rawMessage);
}

// IDs referenced by *Reference elements that are not defined by an identified element in the document
function unresolvedReferences(xml: string): string[] {
  const doc = new XmlDomParser().parseFromString(xml, 'application/xml');
  const ids = Array.from(doc.getElementsByTagNameNS('ddi:reusable:3_3', 'ID')) as unknown as Element[];
  const isReference = (el: Element) => el.localName.endsWith('Reference');
  const defined = new Set(ids.filter(id => !isReference(id.parentElement!)).map(id => id.textContent));
  return ids
    .filter(id => isReference(id.parentElement!) && !defined.has(id.textContent))
    .map(id => `${id.parentElement!.localName} -> ${id.textContent}`);
}

async function datasetFromCsv(): Promise<Dataset> {
  let dataset: Dataset | undefined;
  await Parser.parseFile(new File([csvText], 'parsecsv-1.test.csv', { type: 'text/csv' }), (d: Dataset) => { dataset = d; });
  return dataset!;
}

function codeColumn(dataset: Dataset, name: string, labels: Record<string, string>, missing: string[] = []) {
  const column = dataset.columns.find(c => c.name === name)!;
  column.coded = true;
  column.createCodeList();
  for (const code of column.codeValues) {
    code.label = labels[code.value];
    code.isMissingValue = missing.includes(code.value);
  }
}

describe('DDI Lifecycle 3.3 export', () => {
  test('of a plain CSV dataset is schema-valid', async () => {
    const xml = toDdiLXml(await datasetFromCsv());
    expect(await validationErrors(xml)).toEqual([]);
    expect(unresolvedReferences(xml)).toEqual([]);
  }, 30000);

  test('with coded variables, labels and the example questionnaire is schema-valid', async () => {
    const dataset = await datasetFromCsv();
    for (const column of dataset.columns) {
      column.label = `Label of ${column.name}`;
      column.description = `Description of ${column.name}`;
    }
    codeColumn(dataset, 'health', { '1': 'very good', '3': 'fair', '5': 'very bad' });
    codeColumn(dataset, 'religion', { '1': 'yes', '2': 'no', '-9': 'no answer' }, ['-9']);
    dataset.associatedQuestionnaire = new Questionnaire(questionnaireExample);

    const xml = toDdiLXml(dataset);
    expect(xml).toContain('d:QuestionGrid');
    expect(xml).toContain('l:CodeList');
    expect(await validationErrors(xml)).toEqual([]);
    expect(unresolvedReferences(xml)).toEqual([]);
  }, 30000);

  test('with all study information filled in is schema-valid', async () => {
    const dataset = await datasetFromCsv();
    dataset.studyName = 'European Health Study';
    dataset.studyDescription = 'A survey on health & well-being <2024>.';
    const si = dataset.studyInformation;
    si.alternativeTitles = ['AlternativeTitle', 'Subtitle', 'TranslatedTitle', 'Other']
      .map(type => Object.assign(new AlternativeTitle(), { title: `${type} title`, type }));
    si.principalInvestigators = [Object.assign(new Agent(), { name: 'Jane Doe', institution: 'Example University' })];
    si.publishers = ['Example Data Archive'];
    si.publicationYear = 2026;
    si.availability = 'Open access';
    si.contributors = [
      Object.assign(new Contributor(), { name: 'John Roe', institution: 'Example Institute', role: 'DataCollection' }),
      Object.assign(new Contributor(), { name: 'Ann Poe', institution: '', role: 'a free-text role' }),
    ];
    si.funders = ['Example Foundation'];
    si.subjects = ['Health'];
    si.topicKeywords = ['well-being'];
    si.thesozKeywords = ['health'];
    si.countries = ['DE', 'FR'];
    si.regions = ['Europe'];
    si.timeMethods = ['CrossSection', 'a free-text time method'];
    si.universe = 'Adults living in private households';
    si.samplingProcedures = ['Probability.SimpleRandom'];
    si.collectionModes = ['Interview.FaceToFace.CAPIorCAMI', 'a free-text mode'];
    si.collectionPeriods = [
      Object.assign(new CollectionPeriod(), { start: '2023-04-01', end: '2023-06-30' }),
      Object.assign(new CollectionPeriod(), { start: '2024-01-15', end: '' }),
    ];
    si.publications = [Object.assign(new Publication(), { citation: 'Doe, J. (2026). Health in Europe.', identifier: '10.1234/example' })];
    si.notes = 'Some notes.';

    const xml = toDdiLXml(dataset);
    expect(await validationErrors(xml)).toEqual([]);
    expect(unresolvedReferences(xml)).toEqual([]);
  }, 30000);
});
