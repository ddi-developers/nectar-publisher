import { CodeValue } from './CodeValue.ts';

export type AnswerType = 'coded' | 'numeric' | 'date/time' | 'text';

export class Instruction {
  public uuid: string;
  public instructionText: string | undefined;

  constructor({ uuid = window.crypto.randomUUID(), instructionText }: Partial<Instruction>) {
    this.uuid = uuid;
    this.instructionText = instructionText;
  }
}

export class Question {
  public uuid: string;
  public constructUuid: string;
  public answerType: AnswerType | undefined;
  public multipleItems: boolean | undefined;
  public multipleAnswers: boolean | undefined;
  public basedOnReference: string | undefined;
  public questionNr: string | undefined;
  public questionName: string | undefined;
  public concept: string | undefined;
  public introText: string | undefined;
  public questionText: string | undefined;
  public outroText: string | undefined;
  public interviewerInstructionReference: string | null | undefined;
  public respondentInstructionReference: string | null | undefined;
  public programmingInstructionReference: string | null | undefined;
  public answerLabel: string | undefined;
  public itemCodesReference: string | undefined;
  public answerCodesReference: string | undefined;
  public showDetails: boolean = false;

  constructor({
    uuid = window.crypto.randomUUID(),
    constructUuid = window.crypto.randomUUID(),
    answerType,
    multipleItems,
    multipleAnswers,
    basedOnReference,
    questionNr,
    questionName,
    concept,
    introText,
    questionText,
    outroText,
    interviewerInstructionReference,
    respondentInstructionReference,
    programmingInstructionReference,
    answerLabel,
    itemCodesReference,
    answerCodesReference,
  }: Partial<Question>) {
    this.uuid = uuid;
    this.constructUuid = constructUuid;
    this.answerType = answerType;
    this.multipleItems = multipleItems;
    this.multipleAnswers = multipleAnswers;
    this.basedOnReference = basedOnReference;
    this.questionNr = questionNr;
    this.questionName = questionName;
    this.concept = concept;
    this.introText = introText;
    this.questionText = questionText;
    this.outroText = outroText;
    this.interviewerInstructionReference = interviewerInstructionReference;
    this.respondentInstructionReference = respondentInstructionReference;
    this.programmingInstructionReference = programmingInstructionReference;
    this.answerLabel = answerLabel;
    this.itemCodesReference = itemCodesReference;
    this.answerCodesReference = answerCodesReference;
  }

  createItemList(questionnaire: Questionnaire): void {
    if (!this.multipleItems) {
      questionnaire.items = questionnaire.items.filter((e) => e.uuid !== this.itemCodesReference);
      this.itemCodesReference = "";
    } else {
      const codeList = new CodeList({ name: "Items", codeValues: [new CodeValue({ value: "A", label: "" })] });
      questionnaire.items.push(codeList);
      this.itemCodesReference = codeList.uuid;
    }
  }
}

export class CodeList {
  public uuid: string;
  public categorySchemeUuid: string;
  public name: string | undefined;
  public description: string | undefined;
  public codeValues: CodeValue[];

  constructor({
    uuid = window.crypto.randomUUID(),
    categorySchemeUuid = window.crypto.randomUUID(),
    name,
    description,
    codeValues = [],
  }: Partial<CodeList>) {
    this.uuid = uuid;
    this.categorySchemeUuid = categorySchemeUuid;
    this.name = name;
    this.description = description;
    this.codeValues = codeValues.map((cv) => new CodeValue(cv));
  }

  addCode(value: any = "", label: string = ""): void {
    this.codeValues.push(new CodeValue({ value, label }));
  }
}

export class Questionnaire {
  public uuid: string;
  public sequenceUuid: string;
  public intervInstrSchemeUuid: string | undefined;
  public respInstrSchemeUuid: string | undefined;
  public progInstrSchemeUuid: string | undefined;
  public questionSchemeUuid: string | undefined;
  public interviewerInstructions: Instruction[];
  public respondentInstructions: Instruction[];
  public programmingInstructions: Instruction[];
  public questions: Question[];
  public items: CodeList[];
  public answers: CodeList[];

  constructor({
    uuid = window.crypto.randomUUID(),
    sequenceUuid = window.crypto.randomUUID(),
    intervInstrSchemeUuid,
    respInstrSchemeUuid,
    progInstrSchemeUuid,
    questionSchemeUuid,
    interviewerInstructions = [],
    respondentInstructions = [],
    programmingInstructions = [],
    questions = [],
    items = [],
    answers = [],
  }: Partial<Questionnaire>) {
    this.uuid = uuid;
    this.sequenceUuid = sequenceUuid;
    this.intervInstrSchemeUuid = intervInstrSchemeUuid;
    this.respInstrSchemeUuid = respInstrSchemeUuid;
    this.progInstrSchemeUuid = progInstrSchemeUuid;
    this.questionSchemeUuid = questionSchemeUuid;
    this.interviewerInstructions = interviewerInstructions;
    this.respondentInstructions = respondentInstructions;
    this.programmingInstructions = programmingInstructions;
    this.questions = questions;
    this.items = items;
    this.answers = answers;
  }

  addQuestion(): void {
    this.questions.push(
      new Question({
        questionNr: String(this.questions.length + 1),
        questionName: "",
        answerType: "text",
        multipleItems: false,
        multipleAnswers: false,
      })
    );
  }

  addAnswerSet(): CodeList {
    const codeList = new CodeList({ name: `Answer set ${this.answers.length + 1}` });
    this.answers.push(codeList);
    return codeList;
  }
}
