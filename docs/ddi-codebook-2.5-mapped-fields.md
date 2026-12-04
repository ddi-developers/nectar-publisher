# Mapped fields – DDI Codebook 2.5 (XML)

Export: `src/modules/formatters/ddi-c-xml.ts`. Generated from commit `e61647b`; see [README](README.md) for how this list was produced.

Paths are XPaths with the prefixes used in the export; positions are omitted, so a path stands for every repetition.

*(within value)*: the field is part of a longer value, e.g. an identifier inside a URN or `@id`. Rows without a value path are mappings that depend on the field's value (types, flags, counts), taken from the formatter code.

## Study information

| Model field | Path in export | Notes |
|---|---|---|
| `studyDescription` | `/codeBook/stdyDscr/stdyInfo/abstract` |  |
| `studyInformation.alternativeTitles[].title` | *type Subtitle:* `/codeBook/stdyDscr/citation/titlStmt/subTitl`<br>*type AlternativeTitle:* `/codeBook/stdyDscr/citation/titlStmt/altTitl`<br>*type TranslatedTitle:* `/codeBook/stdyDscr/citation/titlStmt/parTitl` |  |
| `studyInformation.alternativeTitles[].type` | `/codeBook/stdyDscr/citation/titlStmt/subTitl`<br>`/codeBook/stdyDscr/citation/titlStmt/altTitl`<br>`/codeBook/stdyDscr/citation/titlStmt/parTitl` | Selects the element for the title: `Subtitle` → `subTitl`, `AlternativeTitle` → `altTitl`, `TranslatedTitle` → `parTitl`; titles of type `Other` are not written. |
| `studyInformation.availability` | `/codeBook/stdyDscr/dataAccs/setAvail/avlStatus` |  |
| `studyInformation.collectionModes[]` | `/codeBook/stdyDscr/method/dataColl/collMode`<br>`/codeBook/stdyDscr/method/dataColl/collMode/concept` | A term of the DDI CV ModeOfCollection is wrapped in `concept` with `@vocab` and `@vocabURI`; other values as plain text. |
| `studyInformation.collectionPeriods[].end` | `/codeBook/stdyDscr/stdyInfo/sumDscr/collDate`<br>`/codeBook/stdyDscr/stdyInfo/sumDscr/collDate/@date` | `@event="end"`, or `"single"` if the period has no start date. |
| `studyInformation.collectionPeriods[].start` | `/codeBook/stdyDscr/stdyInfo/sumDscr/collDate`<br>`/codeBook/stdyDscr/stdyInfo/sumDscr/collDate/@date` | `@event="start"`, or `"single"` if the period has no end date; the date is written as text and in `@date`. |
| `studyInformation.contributors[].institution` | `/codeBook/stdyDscr/citation/rspStmt/othId/@affiliation` |  |
| `studyInformation.contributors[].name` | `/codeBook/stdyDscr/citation/rspStmt/othId` |  |
| `studyInformation.contributors[].role` | `/codeBook/stdyDscr/citation/rspStmt/othId/@role` | Written as entered (DDI ContributorRole term). |
| `studyInformation.countries[]` | `/codeBook/stdyDscr/stdyInfo/sumDscr/nation`<br>`/codeBook/stdyDscr/stdyInfo/sumDscr/nation/@abbr` | The ISO code is written as text and as `@abbr`; no country name is captured. |
| `studyInformation.funders[]` | `/codeBook/stdyDscr/citation/prodStmt/fundAg` |  |
| `studyInformation.notes` | `/codeBook/stdyDscr/notes` |  |
| `studyInformation.principalInvestigators[].institution` | `/codeBook/stdyDscr/citation/rspStmt/AuthEnty/@affiliation` |  |
| `studyInformation.principalInvestigators[].name` | `/codeBook/stdyDscr/citation/rspStmt/AuthEnty` |  |
| `studyInformation.publications[].citation` | `/codeBook/stdyDscr/othrStdyMat/relPubl` | Full citation as plain text of `relPubl`. |
| `studyInformation.regions[]` | `/codeBook/stdyDscr/stdyInfo/sumDscr/geogCover` |  |
| `studyInformation.samplingProcedures[]` | `/codeBook/stdyDscr/method/dataColl/sampProc`<br>`/codeBook/stdyDscr/method/dataColl/sampProc/concept` | A term of the DDI CV SamplingProcedure is wrapped in `concept` with `@vocab` and `@vocabURI`; other values as plain text. |
| `studyInformation.subjects[]` | `/codeBook/stdyDscr/stdyInfo/subject/topcClas` |  |
| `studyInformation.thesozKeywords[]` | `/codeBook/stdyDscr/stdyInfo/subject/keyword` | Written with `@vocab="TheSoz"`. |
| `studyInformation.timeMethods[]` | `/codeBook/stdyDscr/method/dataColl/timeMeth`<br>`/codeBook/stdyDscr/method/dataColl/timeMeth/concept` | A term of the DDI CV TimeMethod is wrapped in `concept` with `@vocab` and `@vocabURI`; other values are written as plain text. |
| `studyInformation.topicKeywords[]` | `/codeBook/stdyDscr/stdyInfo/subject/keyword` |  |
| `studyInformation.universe` | `/codeBook/stdyDscr/stdyInfo/sumDscr/universe` |  |
| `studyName` | `/codeBook/stdyDscr/citation/titlStmt/titl` | `stdyDscr` is always written; `titl` is empty if no study name is set. |

## Variables

| Model field | Path in export | Notes |
|---|---|---|
| `columns[] (number of variables)` | `/codeBook/fileDscr/fileTxt/dimensns/varQnty` | Derived: `columns.length`. |
| `columns[].coded` | `/codeBook/dataDscr/var/@representationType` | `true` → `"code"`. |
| `columns[].description` | `/codeBook/dataDscr/var/txt` |  |
| `columns[].hasIntendedDataType.id` | `/codeBook/dataDscr/var/@otherRepresentationType` | Only if `hasIntendedDataType.type` is not a string. |
| `columns[].hasIntendedDataType.type` | `/codeBook/dataDscr/var/@representationType`<br>`/codeBook/dataDscr/var/@otherRepresentationType` | For uncoded variables: `datetime` → `datetime`, `string` → `text`, `numeric`/`decimal` → `numeric`, anything else → `other` plus `@otherRepresentationType` with the type (or `hasIntendedDataType.id` if no type is set). |
| `columns[].id` | `/codeBook/dataDscr/var/@ID` |  |
| `columns[].label` | `/codeBook/dataDscr/var/labl` |  |
| `columns[].name` | `/codeBook/dataDscr/var/@name` |  |
| `columns[].valuesUnique[]` | `/codeBook/dataDscr/var/sumStat[@type='min']`<br>`/codeBook/dataDscr/var/sumStat[@type='max']` | Derived: minimum and maximum of the unique values, only if `hasIntendedDataType.type` is `numeric`. An empty list yields `Infinity`/`-Infinity`. |
| `columns[].varFormat.otherCategory` | `/codeBook/dataDscr/var/varFormat/@otherCategory`<br>`/codeBook/dataDscr/var/varFormat/@category` | Lower-cased; `date`, `time`, `currency`, `other` → `@category`, any other value → `@otherCategory`. |
| `columns[].varFormat.schema` | `/codeBook/dataDscr/var/varFormat/@schema` | `SAS`, `SPSS`, `IBM`, `ANSI`, `ISO`, `XML-Data` (case-insensitive); any other value is written as `other`. |
| `columns[].varFormat.type` | `/codeBook/dataDscr/var/varFormat/@type` | `character` or `numeric` (case-insensitive); any other value is written as `numeric`. `varFormat` is only written if one of type, schema or otherCategory is set. |

## Code values of variables

| Model field | Path in export | Notes |
|---|---|---|
| `columns[].codeValues[]` | `/codeBook/dataDscr/var/catgry` | One `catgry` per code value. |
| `columns[].codeValues[].frequency` | `/codeBook/dataDscr/var/catgry/catStat` | Written with `@type="freq"`, only if the frequency is not empty or 0. |
| `columns[].codeValues[].label` | `/codeBook/dataDscr/var/catgry/labl` |  |
| `columns[].codeValues[].value` | `/codeBook/dataDscr/var/catgry/catValu` |  |

## Data file

| Model field | Path in export | Notes |
|---|---|---|
| `data[][]` | `/codeBook/fileDscr/fileTxt/dimensns/caseQnty` | Derived: number of rows (`data.length`), not the values themselves. |
| `fileName` | `/codeBook/dataDscr/var/@files`<br>`/codeBook/fileDscr/@ID`<br>`/codeBook/fileDscr/fileTxt/fileName` | Also used as the ID of the file description, referenced by each `var/@files`. |
| `mimeType` | `/codeBook/fileDscr/fileTxt/fileType` |  |
| `sha256` | `/codeBook/fileDscr/fileTxt/dataFingerprint/digitalFingerprintValue` |  |
