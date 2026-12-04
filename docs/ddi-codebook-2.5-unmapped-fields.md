# Unmapped fields – DDI Codebook 2.5 (XML)

Export: `src/modules/formatters/ddi-c-xml.ts`. Generated from commit `e61647b`; see [README](README.md) for how this list was produced.

Fields of the internal data model (`src/models`) that this export does not write.

## Study information

| Model field | Remark |
|---|---|
| `studyGroupDescription` | Possible target: `stdyDscr/citation/serStmt/serInfo`. |
| `studyGroupName` | Possible target: `stdyDscr/citation/serStmt/serName`. |
| `studyInformation.alternativeTitles[].title (type Other)` | No title type to map titles of type `Other` to. |
| `studyInformation.collectionDateFormat` | Describes the input format of the collection dates only; dates are written as entered. |
| `studyInformation.publicationYear` | Possible targets: `citation/distStmt/distDate` or `citation/prodStmt/prodDate`, depending on the publisher decision. |
| `studyInformation.publications[].identifier` | Possible target: `othrStdyMat/relPubl/citation/titlStmt/IDNo`; requires a structured citation with a title. |
| `studyInformation.publishers[]` | Possible targets: `citation/distStmt/distrbtr` or `citation/prodStmt/producer`; unclear whether the publisher is the producer or the distributor. |

## Variables

| Model field | Remark |
|---|---|
| `columns[].agency` |  |
| `columns[].categorySchemeUuid` | Internal identifier (UUID). |
| `columns[].codeListUuid` | Internal identifier (UUID). |
| `columns[].dataType` |  |
| `columns[].hasIntendedDataType.label` |  |
| `columns[].maxValue` | Minimum and maximum are computed from `valuesUnique` instead (see mapped fields). |
| `columns[].minValue` | Minimum and maximum are computed from `valuesUnique` instead (see mapped fields). |
| `columns[].position` | Column order in the data file. |
| `columns[].questionReference` |  |
| `columns[].responseUnit` | Possible target: `var/respUnit`. |
| `columns[].role` |  |
| `columns[].uuid` | Internal identifier (UUID). |
| `columns[].values[]` | Raw values of the variable; exported by the CSV export. |
| `columns[].version` |  |

## Code values of variables

| Model field | Remark |
|---|---|
| `columns[].codeValues[].categoryUuid` | Internal identifier (UUID). |
| `columns[].codeValues[].isMissingValue` | Possible target: `var/catgry/@missing="Y"`. |
| `columns[].codeValues[].uuid` | Internal identifier (UUID). |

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
| `delimiter` | Setting for reading the data file. |
| `encoding` | Setting for reading the data file. |
| `errors[]` | Parsing errors of the imported file; internal. |
| `fileSize` |  |
| `firstRowIsHeader` | Setting for reading the data file. |
| `lastModified` | Modification date of the imported file. |
| `linebreak` | Setting for reading the data file. |
| `uuid` | Internal identifier (UUID). |
