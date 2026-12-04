# Unmapped fields – DDI Lifecycle 3.3 (XML)

Export: `src/modules/formatters/ddi-l-xml.ts`. Generated from commit `17257bc`; see [README](README.md) for how this list was produced.

Fields of the internal data model (`src/models`) that this export does not write.

## Study information

| Model field | Remark |
|---|---|
| `studyGroupDescription` |  |
| `studyGroupName` |  |
| `studyInformation.alternativeTitles[].title (type Other)` | No title type to map titles of type `Other` to. |
| `studyInformation.alternativeTitles[].title (type TranslatedTitle)` |  |
| `studyInformation.availability` |  |
| `studyInformation.collectionDateFormat` | Describes the input format of the collection dates only; dates are written as entered. |
| `studyInformation.funders[]` |  |
| `studyInformation.notes` |  |
| `studyInformation.publications[].citation` |  |
| `studyInformation.publications[].identifier` |  |
| `studyInformation.regions[]` |  |
| `studyInformation.universe` |  |

## Variables

| Model field | Remark |
|---|---|
| `columns[].agency` |  |
| `columns[].dataType` |  |
| `columns[].hasIntendedDataType.label` |  |
| `columns[].id` |  |
| `columns[].maxValue` |  |
| `columns[].minValue` |  |
| `columns[].position` | Column order in the data file. |
| `columns[].questionReference` |  |
| `columns[].responseUnit` |  |
| `columns[].role` |  |
| `columns[].valuesUnique[]` | Internal list of distinct values, used to build code lists. |
| `columns[].values[]` | Raw values of the variable; exported by the CSV export. |
| `columns[].varFormat.otherCategory` |  |
| `columns[].varFormat.schema` |  |
| `columns[].varFormat.type` |  |
| `columns[].version` |  |

## Code values of variables

| Model field | Remark |
|---|---|
| `columns[].codeValues[].frequency` |  |
| `columns[].codeValues[].isMissingValue` | Missing value flag of a code. |

## Questionnaire

| Model field | Remark |
|---|---|
| `associatedQuestionnaire.answers[].codeValues[].frequency` |  |
| `associatedQuestionnaire.answers[].codeValues[].isMissingValue` |  |
| `associatedQuestionnaire.answers[].description` |  |
| `associatedQuestionnaire.answers[].name` |  |
| `associatedQuestionnaire.items[].codeValues[].frequency` |  |
| `associatedQuestionnaire.items[].codeValues[].isMissingValue` |  |
| `associatedQuestionnaire.items[].description` |  |
| `associatedQuestionnaire.items[].name` |  |
| `associatedQuestionnaire.questionSchemeUuid` | Internal identifier (UUID). |
| `associatedQuestionnaire.questions[].answerLabel` |  |
| `associatedQuestionnaire.questions[].basedOnReference` |  |
| `associatedQuestionnaire.questions[].concept` |  |
| `associatedQuestionnaire.questions[].introText` |  |
| `associatedQuestionnaire.questions[].itemCodesReference` |  |
| `associatedQuestionnaire.questions[].multipleAnswers` |  |
| `associatedQuestionnaire.questions[].outroText` |  |
| `associatedQuestionnaire.questions[].questionName` |  |
| `associatedQuestionnaire.questions[].questionNr` |  |
| `associatedQuestionnaire.questions[].showDetails` | UI state of the questionnaire editor; internal. |

## Data file

| Model field | Remark |
|---|---|
| `data[][]` | The data values themselves; exported by the CSV export. |
| `delimiter` | Setting for reading the data file. |
| `encoding` | Setting for reading the data file. |
| `errors[]` | Parsing errors of the imported file; internal. |
| `firstRowIsHeader` | Setting for reading the data file. |
| `lastModified` | Modification date of the imported file. |
| `linebreak` | Setting for reading the data file. |
| `mimeType` |  |
