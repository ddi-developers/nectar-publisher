import { describe, expect, test } from 'vitest';
import lss from '../../data_samples/questionnaire/limesurvey-example.lss?raw';
import { DOMParser as XmlDomParser } from '@xmldom/xmldom';
import { parseLss as parse, htmlToText, type LssImportOptions } from '../modules/importers/limesurvey-lss-importer.ts';

// happy-dom cannot parse CDATA sections in XML (browsers can), so use xmldom here
const xmlParser = new XmlDomParser() as unknown as LssImportOptions['xmlParser'];
const parseLss = (xml: string, language?: string) => parse(xml, { language, xmlParser });

describe('LimeSurvey .lss importer', () => {
  const { questionnaire, language, languages, warnings } = parseLss(lss);
  const byName = (n: string) => questionnaire.questions.find((q) => q.questionName === n)!;
  const answers = (uuid?: string) => questionnaire.answers.find((a) => a.uuid === uuid)?.codeValues.map((c) => [c.value, c.label]);
  const items = (uuid?: string) => questionnaire.items.find((a) => a.uuid === uuid)?.codeValues.map((c) => [c.value, c.label]);

  test('uses the base language', () => {
    expect(language).toBe('en');
    expect(languages).toEqual(['en', 'de']);
    expect(warnings).toEqual([]);
  });

  test('orders questions by group and question order, skipping text displays', () => {
    expect(questionnaire.questions.map((q) => q.questionName)).toEqual(['Qage', 'Qcar', 'Qcarcolor', 'Qopinion', 'Qbrands', 'Qlicense']);
    expect(questionnaire.questions.map((q) => q.questionNr)).toEqual(['1', '2', '3', '4', '5', '6']);
  });

  test('maps texts, intros and instructions', () => {
    expect(byName('Qcar').questionText).toBe('Do you own a car?');
    expect(byName('Qage').introText).toBe('Some questions about your car.');
    expect(byName('Qopinion').introText).toBe('Now some opinions.');
    expect(byName('Qage').concept).toBe('Cars');
    const help = questionnaire.respondentInstructions.find((i) => i.uuid === byName('Qcarcolor').respondentInstructionReference);
    expect(help?.instructionText).toBe('Choose one.');
    expect(byName('Qbrands').respondentInstructionReference).toBe(byName('Qcarcolor').respondentInstructionReference);
    const prog = questionnaire.programmingInstructions.find((i) => i.uuid === byName('Qcarcolor').programmingInstructionReference);
    expect(prog?.instructionText).toBe('Show only if: Qcar == "Y"');
  });

  test('maps question types and answer sets', () => {
    expect(byName('Qage').answerType).toBe('numeric');
    expect(byName('Qcar').answerType).toBe('coded');
    expect(answers(byName('Qcar').answerCodesReference)).toEqual([['Y', 'Yes'], ['N', 'No']]);
    expect(byName('Qlicense').answerCodesReference).toBe(byName('Qcar').answerCodesReference);
    expect(answers(byName('Qcarcolor').answerCodesReference)).toEqual([['R', 'Red'], ['B', 'Blue'], ['-oth-', 'Other']]);

    const opinion = byName('Qopinion');
    expect(opinion.multipleItems).toBe(true);
    expect(items(opinion.itemCodesReference)).toEqual([['SQ001', 'Cars are useful'], ['SQ002', 'Cars are fun']]);
    expect(answers(opinion.answerCodesReference)).toEqual([['1', 'Disagree'], ['2', 'Neutral'], ['3', 'Agree']]);

    const brands = byName('Qbrands');
    expect(brands.multipleAnswers).toBe(true);
    expect(answers(brands.answerCodesReference)).toEqual([['VW', 'Volkswagen'], ['BMW', 'BMW']]);
  });

  test('can import another language', () => {
    expect(parseLss(lss, 'de').questionnaire.questions.find((q) => q.questionName === 'Qcar')?.questionText).toBe('Besitzen Sie ein Auto?');
  });

  test('rejects non-survey files', () => {
    expect(() => parseLss('<document><LimeSurveyDocType>Group</LimeSurveyDocType></document>')).toThrow(/survey structure/);
  });

  test('strips html', () => {
    expect(htmlToText('<p>a&nbsp;<b>b</b></p><p>c<br/>d</p>')).toBe('a b\nc\nd');
  });
});
