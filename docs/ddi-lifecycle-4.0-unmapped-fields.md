# Unmapped fields – DDI Lifecycle 4.0 (JSON)

Export: `src/modules/formatters/ddi-40-l-json.ts`. Generated from commit `e61647b`; see [README](README.md) for how this list was produced.

Fields of the internal data model (`src/models`) that this export does not write.

## Study information

None of the study information fields is written by this export.

| Model field | Remark |
|---|---|
| `studyDescription` |  |
| `studyGroupDescription` |  |
| `studyGroupName` |  |
| `studyInformation.alternativeTitles[].title (type AlternativeTitle)` |  |
| `studyInformation.alternativeTitles[].title (type Other)` | No title type to map titles of type `Other` to. |
| `studyInformation.alternativeTitles[].title (type Subtitle)` |  |
| `studyInformation.alternativeTitles[].title (type TranslatedTitle)` |  |
| `studyInformation.alternativeTitles[].type` |  |
| `studyInformation.availability` |  |
| `studyInformation.collectionDateFormat` | Describes the input format of the collection dates only; dates are written as entered. |
| `studyInformation.collectionModes[]` |  |
| `studyInformation.collectionPeriods[].end` |  |
| `studyInformation.collectionPeriods[].start` |  |
| `studyInformation.contributors[].institution` |  |
| `studyInformation.contributors[].name` |  |
| `studyInformation.contributors[].role` |  |
| `studyInformation.countries[]` |  |
| `studyInformation.funders[]` |  |
| `studyInformation.notes` |  |
| `studyInformation.principalInvestigators[].institution` |  |
| `studyInformation.principalInvestigators[].name` |  |
| `studyInformation.publicationYear` |  |
| `studyInformation.publications[].citation` |  |
| `studyInformation.publications[].identifier` |  |
| `studyInformation.publishers[]` |  |
| `studyInformation.regions[]` |  |
| `studyInformation.samplingProcedures[]` |  |
| `studyInformation.subjects[]` |  |
| `studyInformation.thesozKeywords[]` |  |
| `studyInformation.timeMethods[]` |  |
| `studyInformation.topicKeywords[]` |  |
| `studyInformation.universe` |  |
| `studyName` |  |

## Variables

| Model field | Remark |
|---|---|
| `columns[].categorySchemeUuid` | Internal identifier (UUID). |
| `columns[].dataType` |  |
| `columns[].hasIntendedDataType.label` |  |
| `columns[].maxValue` |  |
| `columns[].minValue` |  |
| `columns[].position` | Column order in the data file. |
| `columns[].questionReference` |  |
| `columns[].responseUnit` |  |
| `columns[].role` |  |
| `columns[].uuid` | Internal identifier (UUID). |
| `columns[].valuesUnique[]` | Internal list of distinct values, used to build code lists. |
| `columns[].values[]` | Raw values of the variable; exported by the CSV export. |
| `columns[].varFormat.otherCategory` |  |
| `columns[].varFormat.schema` |  |
| `columns[].varFormat.type` |  |

## Code values of variables

None of the code values of variables fields is written by this export.

| Model field | Remark |
|---|---|
| `columns[].codeValues[].categoryUuid` | Internal identifier (UUID). |
| `columns[].codeValues[].frequency` |  |
| `columns[].codeValues[].isMissingValue` | Missing value flag of a code. |
| `columns[].codeValues[].label` |  |
| `columns[].codeValues[].uuid` | Internal identifier (UUID). |
| `columns[].codeValues[].value` |  |

## Questionnaire

None of the questionnaire fields is written by this export.

| Model field | Remark |
|---|---|
| `associatedQuestionnaire.answers[].categorySchemeUuid` | Internal identifier (UUID). |
| `associatedQuestionnaire.answers[].codeValues[].categoryUuid` | Internal identifier (UUID). |
| `associatedQuestionnaire.answers[].codeValues[].frequency` |  |
| `associatedQuestionnaire.answers[].codeValues[].isMissingValue` |  |
| `associatedQuestionnaire.answers[].codeValues[].label` |  |
| `associatedQuestionnaire.answers[].codeValues[].uuid` | Internal identifier (UUID). |
| `associatedQuestionnaire.answers[].codeValues[].value` |  |
| `associatedQuestionnaire.answers[].description` |  |
| `associatedQuestionnaire.answers[].name` |  |
| `associatedQuestionnaire.answers[].uuid` | Internal identifier (UUID). |
| `associatedQuestionnaire.intervInstrSchemeUuid` | Internal identifier (UUID). |
| `associatedQuestionnaire.interviewerInstructions[].instructionText` |  |
| `associatedQuestionnaire.interviewerInstructions[].uuid` | Internal identifier (UUID). |
| `associatedQuestionnaire.items[].categorySchemeUuid` | Internal identifier (UUID). |
| `associatedQuestionnaire.items[].codeValues[].categoryUuid` | Internal identifier (UUID). |
| `associatedQuestionnaire.items[].codeValues[].frequency` |  |
| `associatedQuestionnaire.items[].codeValues[].isMissingValue` |  |
| `associatedQuestionnaire.items[].codeValues[].label` |  |
| `associatedQuestionnaire.items[].codeValues[].uuid` | Internal identifier (UUID). |
| `associatedQuestionnaire.items[].codeValues[].value` |  |
| `associatedQuestionnaire.items[].description` |  |
| `associatedQuestionnaire.items[].name` |  |
| `associatedQuestionnaire.items[].uuid` | Internal identifier (UUID). |
| `associatedQuestionnaire.progInstrSchemeUuid` | Internal identifier (UUID). |
| `associatedQuestionnaire.programmingInstructions[].instructionText` |  |
| `associatedQuestionnaire.programmingInstructions[].uuid` | Internal identifier (UUID). |
| `associatedQuestionnaire.questionSchemeUuid` | Internal identifier (UUID). |
| `associatedQuestionnaire.questions[].answerCodesReference` |  |
| `associatedQuestionnaire.questions[].answerLabel` |  |
| `associatedQuestionnaire.questions[].answerType` |  |
| `associatedQuestionnaire.questions[].basedOnReference` |  |
| `associatedQuestionnaire.questions[].concept` |  |
| `associatedQuestionnaire.questions[].constructUuid` | Internal identifier (UUID). |
| `associatedQuestionnaire.questions[].interviewerInstructionReference` |  |
| `associatedQuestionnaire.questions[].introText` |  |
| `associatedQuestionnaire.questions[].itemCodesReference` |  |
| `associatedQuestionnaire.questions[].multipleAnswers` |  |
| `associatedQuestionnaire.questions[].multipleItems` |  |
| `associatedQuestionnaire.questions[].outroText` |  |
| `associatedQuestionnaire.questions[].programmingInstructionReference` |  |
| `associatedQuestionnaire.questions[].questionName` |  |
| `associatedQuestionnaire.questions[].questionNr` |  |
| `associatedQuestionnaire.questions[].questionText` |  |
| `associatedQuestionnaire.questions[].respondentInstructionReference` |  |
| `associatedQuestionnaire.questions[].showDetails` | UI state of the questionnaire editor; internal. |
| `associatedQuestionnaire.questions[].uuid` | Internal identifier (UUID). |
| `associatedQuestionnaire.respInstrSchemeUuid` | Internal identifier (UUID). |
| `associatedQuestionnaire.respondentInstructions[].instructionText` |  |
| `associatedQuestionnaire.respondentInstructions[].uuid` | Internal identifier (UUID). |
| `associatedQuestionnaire.sequenceUuid` | Internal identifier (UUID). |
| `associatedQuestionnaire.uuid` | Internal identifier (UUID). |

## Data file

| Model field | Remark |
|---|---|
| `dataCollectionUuid` | Internal identifier (UUID). |
| `data[][]` | The data values themselves; exported by the CSV export. |
| `delimiter` | Setting for reading the data file. |
| `encoding` | Setting for reading the data file. |
| `errors[]` | Parsing errors of the imported file; internal. |
| `firstRowIsHeader` | Setting for reading the data file. |
| `lastModified` | Modification date of the imported file. |
| `linebreak` | Setting for reading the data file. |
| `mimeType` |  |
