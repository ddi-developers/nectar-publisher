import { CodeValue } from '../../models/CodeValue.ts';
import { CodeList, Instruction, Question, Questionnaire } from '../../models/Questionnaire.ts';
import type { AnswerType } from '../../models/Questionnaire.ts';

/**
 * Importer for LimeSurvey Survey Structure files (.lss).
 *
 * Supports both the newer layout (LimeSurvey 4+, texts stored in *_l10ns tables)
 * and the older one (LimeSurvey 2/3, texts stored per language in the main tables).
 * Texts are taken in the survey's base language unless another language is requested.
 */

type Row = Record<string, string>;

export interface LssImportResult {
  questionnaire: Questionnaire;
  language: string;
  languages: string[];
  warnings: string[];
}

interface LssQuestion {
  qid: string;
  parentQid: string;
  gid: string;
  type: string;
  title: string;
  other: boolean;
  order: number;
  scaleId: string;
  relevance: string;
  text: string;
  help: string;
}

interface LssAnswer {
  code: string;
  label: string;
  order: number;
  scaleId: string;
}

// Fixed answer options of LimeSurvey question types that have no answer rows in the .lss file
const FIXED_ANSWERS: Record<string, { name: string; codes: [string, string][] }> = {
  Y: { name: 'Yes/No', codes: [['Y', 'Yes'], ['N', 'No']] },
  G: { name: 'Gender', codes: [['F', 'Female'], ['M', 'Male']] },
  '5': { name: '5 point choice', codes: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']] },
  A: { name: '5 point choice', codes: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']] },
  B: { name: '10 point choice', codes: Array.from({ length: 10 }, (_, i) => [String(i + 1), String(i + 1)] as [string, string]) },
  C: { name: 'Yes/Uncertain/No', codes: [['Y', 'Yes'], ['U', 'Uncertain'], ['N', 'No']] },
  E: { name: 'Increase/Same/Decrease', codes: [['I', 'Increase'], ['S', 'Same'], ['D', 'Decrease']] },
};

const SINGLE_CHOICE_TYPES = new Set(['L', '!', 'O', '5', 'Y', 'G', 'I']);
const ARRAY_CODED_TYPES = new Set(['F', 'H', 'A', 'B', 'C', 'E', '1']);
const SKIPPED_TYPES: Record<string, string> = {
  '*': 'equation',
  '|': 'file upload',
};

function childElements(node: Node): Element[] {
  return Array.from(node.childNodes).filter((n): n is Element => n.nodeType === 1);
}

/** Reads all <row> elements of a table like <questions><rows><row>…</row></rows></questions> */
function readTable(doc: Document, tableName: string): Row[] {
  const table = childElements(doc.documentElement).find((e) => e.nodeName === tableName);
  if (!table) return [];
  const rows = table.getElementsByTagName('row');
  return Array.from(rows).map((row) => {
    const obj: Row = {};
    for (const field of childElements(row)) {
      obj[field.nodeName] = field.textContent ?? '';
    }
    return obj;
  });
}

/** Converts the HTML used in LimeSurvey texts into plain text */
export function htmlToText(html: string | undefined): string {
  if (!html) return '';
  const withBreaks = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, '\n');
  const doc = new DOMParser().parseFromString(`<body>${withBreaks}</body>`, 'text/html');
  const text = doc.body?.textContent ?? withBreaks.replace(/<[^>]*>/g, '');
  return text
    .replace(/ /g, ' ')
    .replace(/[ \t]+/g, ' ')
    .split('\n')
    .map((l) => l.trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function num(v: string | undefined): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export interface LssImportOptions {
  /** language to import texts in; defaults to the survey's base language */
  language?: string;
  /** XML parser to use; defaults to the browser's DOMParser */
  xmlParser?: { parseFromString(xml: string, type: string): Document };
}

export function parseLss(xml: string, options: LssImportOptions = {}): LssImportResult {
  const preferredLanguage = options.language;
  let doc: Document;
  try {
    doc = (options.xmlParser ?? new DOMParser()).parseFromString(xml, 'application/xml');
  } catch {
    throw new Error('The file is not valid XML.');
  }
  if (doc.getElementsByTagName('parsererror').length > 0 || !doc.documentElement) {
    throw new Error('The file is not valid XML.');
  }
  const docType = doc.getElementsByTagName('LimeSurveyDocType')[0]?.textContent?.trim();
  if (docType !== 'Survey') {
    throw new Error(`The file is not a LimeSurvey survey structure file (LimeSurveyDocType: ${docType ?? 'missing'}).`);
  }

  const warnings: string[] = [];

  // ---- languages
  const languages = Array.from(doc.getElementsByTagName('languages')[0]?.getElementsByTagName('language') ?? [])
    .map((e) => e.textContent?.trim() ?? '')
    .filter(Boolean);
  const surveyRow = readTable(doc, 'surveys')[0];
  const baseLanguage = surveyRow?.language || languages[0] || '';
  const language = preferredLanguage && languages.includes(preferredLanguage) ? preferredLanguage : baseLanguage;
  const matchesLang = (r: Row) => !r.language || !language || r.language === language;

  // ---- groups
  const groupRows = readTable(doc, 'groups');
  const groupL10n = readTable(doc, 'group_l10ns').filter(matchesLang);
  const groups = new Map<string, { order: number; name: string; description: string }>();
  for (const g of groupRows) {
    if (groups.has(g.gid) || !matchesLang(g)) continue;
    const l10n = groupL10n.find((l) => l.gid === g.gid);
    groups.set(g.gid, {
      order: num(g.group_order),
      name: l10n?.group_name ?? g.group_name ?? '',
      description: l10n?.description ?? g.description ?? '',
    });
  }

  // ---- questions and subquestions
  const questionL10n = readTable(doc, 'question_l10ns').filter(matchesLang);
  const qTexts = new Map(questionL10n.map((l) => [l.qid, l]));
  const toQuestion = (r: Row): LssQuestion => {
    const l10n = qTexts.get(r.qid);
    return {
      qid: r.qid,
      parentQid: r.parent_qid ?? '0',
      gid: r.gid,
      type: r.type,
      title: r.title,
      other: r.other === 'Y',
      order: num(r.question_order),
      scaleId: r.scale_id ?? '0',
      relevance: (r.relevance ?? '').trim(),
      text: l10n?.question ?? r.question ?? '',
      help: l10n?.help ?? r.help ?? '',
    };
  };
  const dedupe = (rows: Row[]) => {
    const seen = new Set<string>();
    return rows.filter((r) => matchesLang(r) && !seen.has(r.qid) && seen.add(r.qid));
  };
  const allQuestionRows = [...readTable(doc, 'questions'), ...readTable(doc, 'subquestions')];
  const allQuestions = dedupe(allQuestionRows).map(toQuestion);
  const mainQuestions = allQuestions
    .filter((q) => !q.parentQid || q.parentQid === '0')
    .sort((a, b) => {
      const ga = groups.get(a.gid)?.order ?? 0;
      const gb = groups.get(b.gid)?.order ?? 0;
      return ga - gb || num(a.gid) - num(b.gid) || a.order - b.order;
    });
  const subquestionsOf = (qid: string, scaleId = '0') =>
    allQuestions
      .filter((q) => q.parentQid === qid && (q.scaleId || '0') === scaleId)
      .sort((a, b) => a.order - b.order);

  // ---- answers
  const answerRows = readTable(doc, 'answers');
  const answerL10n = new Map(readTable(doc, 'answer_l10ns').filter(matchesLang).map((l) => [l.aid, l.answer]));
  const answersOf = (qid: string, scaleId = '0'): LssAnswer[] => {
    const seen = new Set<string>();
    return answerRows
      .filter((a) => a.qid === qid && (a.scale_id || '0') === scaleId && matchesLang(a))
      .filter((a) => !seen.has(a.code) && seen.add(a.code))
      .map((a) => ({
        code: a.code,
        label: htmlToText(a.aid ? answerL10n.get(a.aid) ?? a.answer : a.answer),
        order: num(a.sortorder),
        scaleId: a.scale_id || '0',
      }))
      .sort((a, b) => a.order - b.order);
  };

  // ---- build the questionnaire
  const questionnaire = new Questionnaire({});
  const answerSets = new Map<string, CodeList>();
  const respInstr = new Map<string, Instruction>();
  const progInstr = new Map<string, Instruction>();

  /** Returns a (shared) answer code list for the given codes, reusing identical sets */
  const answerSet = (name: string, codes: [string, string][]): string => {
    const key = JSON.stringify(codes);
    let list = answerSets.get(key);
    if (!list) {
      list = new CodeList({
        name,
        codeValues: codes.map(([value, label]) => new CodeValue({ value, label })),
      });
      answerSets.set(key, list);
      questionnaire.answers.push(list);
    }
    return list.uuid;
  };
  const itemSet = (name: string, codes: [string, string][]): string => {
    const list = new CodeList({
      name,
      codeValues: codes.map(([value, label]) => new CodeValue({ value, label })),
    });
    questionnaire.items.push(list);
    return list.uuid;
  };
  const instruction = (map: Map<string, Instruction>, target: Instruction[], text: string): string => {
    let instr = map.get(text);
    if (!instr) {
      instr = new Instruction({ instructionText: text });
      map.set(text, instr);
      target.push(instr);
    }
    return instr.uuid;
  };

  let pendingIntro: string[] = [];
  let lastGid: string | undefined;

  for (const q of mainQuestions) {
    // group change: group description becomes intro text of its first question
    if (q.gid !== lastGid) {
      lastGid = q.gid;
      pendingIntro = [];
      const description = htmlToText(groups.get(q.gid)?.description);
      if (description) pendingIntro.push(description);
    }

    if (q.type === 'X') {
      // text display / boilerplate: shown before the next question
      const text = htmlToText(q.text);
      if (text) pendingIntro.push(text);
      continue;
    }
    if (SKIPPED_TYPES[q.type]) {
      warnings.push(`Skipped ${SKIPPED_TYPES[q.type]} question "${q.title}".`);
      continue;
    }

    let answerType: AnswerType = 'text';
    let multipleItems = false;
    let multipleAnswers = false;
    let itemCodesReference: string | undefined;
    let answerCodesReference: string | undefined;

    const subs = subquestionsOf(q.qid);
    const subCodes = (list: LssQuestion[]): [string, string][] => list.map((s) => [s.title, htmlToText(s.text)]);
    const answerCodes = (scaleId = '0'): [string, string][] =>
      answersOf(q.qid, scaleId).map((a) => [a.code, a.label]);

    if (SINGLE_CHOICE_TYPES.has(q.type)) {
      answerType = 'coded';
      const codes = [...(FIXED_ANSWERS[q.type]?.codes ?? answerCodes())];
      if (q.type === 'I') languages.forEach((l) => codes.push([l, l]));
      if (q.other) codes.push(['-oth-', 'Other']);
      answerCodesReference = answerSet(FIXED_ANSWERS[q.type]?.name ?? `${q.title} answers`, codes);
    } else if (q.type === 'M' || q.type === 'P') {
      answerType = 'coded';
      multipleAnswers = true;
      const codes = subCodes(subs);
      if (q.other) codes.push(['other', 'Other']);
      answerCodesReference = answerSet(`${q.title} options`, codes);
    } else if (ARRAY_CODED_TYPES.has(q.type)) {
      answerType = 'coded';
      multipleItems = true;
      itemCodesReference = itemSet(`${q.title} items`, subCodes(subs));
      const codes = FIXED_ANSWERS[q.type]?.codes ?? answerCodes('0');
      answerCodesReference = answerSet(FIXED_ANSWERS[q.type]?.name ?? `${q.title} answers`, codes);
      if (q.type === '1') {
        warnings.push(`Dual scale array "${q.title}": only the first scale was imported.`);
      }
    } else if (q.type === 'R') {
      // ranking: the options are ranked, the answers are the rank positions
      answerType = 'coded';
      multipleItems = true;
      const options = answerCodes();
      itemCodesReference = itemSet(`${q.title} items`, options);
      answerCodesReference = answerSet(
        `Ranks 1-${options.length}`,
        options.map((_, i) => [String(i + 1), String(i + 1)])
      );
    } else if (q.type === 'N') {
      answerType = 'numeric';
    } else if (q.type === 'K') {
      answerType = 'numeric';
      multipleItems = true;
      itemCodesReference = itemSet(`${q.title} items`, subCodes(subs));
    } else if (q.type === ':' || q.type === ';') {
      answerType = q.type === ':' ? 'numeric' : 'text';
      multipleItems = true;
      const columns = subquestionsOf(q.qid, '1');
      const rows = subCodes(subs);
      const codes: [string, string][] = columns.length
        ? rows.flatMap(([rc, rl]) => columns.map((c) => [`${rc}_${c.title}`, `${rl} - ${htmlToText(c.text)}`] as [string, string]))
        : rows;
      itemCodesReference = itemSet(`${q.title} items`, codes);
    } else if (q.type === 'D') {
      answerType = 'date/time';
    } else if (q.type === 'Q') {
      multipleItems = true;
      itemCodesReference = itemSet(`${q.title} items`, subCodes(subs));
    } else if (q.type === 'S' || q.type === 'T' || q.type === 'U') {
      answerType = 'text';
    } else {
      warnings.push(`Unknown question type "${q.type}" of question "${q.title}", imported as text.`);
    }

    const help = htmlToText(q.help);
    const relevance = q.relevance && q.relevance !== '1' ? q.relevance : '';

    questionnaire.questions.push(
      new Question({
        questionNr: String(questionnaire.questions.length + 1),
        questionName: q.title,
        concept: groups.get(q.gid)?.name ? htmlToText(groups.get(q.gid)?.name) : undefined,
        introText: pendingIntro.length ? pendingIntro.join('\n\n') : undefined,
        questionText: htmlToText(q.text),
        answerType,
        multipleItems,
        multipleAnswers,
        itemCodesReference,
        answerCodesReference,
        respondentInstructionReference: help
          ? instruction(respInstr, questionnaire.respondentInstructions, help)
          : undefined,
        programmingInstructionReference: relevance
          ? instruction(progInstr, questionnaire.programmingInstructions, `Show only if: ${relevance}`)
          : undefined,
      })
    );
    pendingIntro = [];
  }

  if (pendingIntro.length) {
    warnings.push('Text display at the end of the survey was not imported.');
  }

  return { questionnaire, language, languages, warnings };
}

/**
 * Replaces the content of `target` with the imported questionnaire, keeping the
 * target's own identifiers (scheme uuids), so references from elsewhere stay valid.
 */
export function applyImportedQuestionnaire(target: Questionnaire, imported: Questionnaire): void {
  target.questions = imported.questions;
  target.items = imported.items;
  target.answers = imported.answers;
  target.interviewerInstructions = imported.interviewerInstructions;
  target.respondentInstructions = imported.respondentInstructions;
  target.programmingInstructions = imported.programmingInstructions;
}
