# Mapped fields – DDI Lifecycle 3.3 (XML)

Export: `src/modules/formatters/ddi-l-xml.ts`. Generated from commit `e61647b`; see [README](README.md) for how this list was produced.

Paths are XPaths with the prefixes used in the export; positions are omitted, so a path stands for every repetition.

*(within value)*: the field is part of a longer value, e.g. an identifier inside a URN or `@id`. Rows without a value path are mappings that depend on the field's value (types, flags, counts), taken from the formatter code.

## Study information

| Model field | Path in export | Notes |
|---|---|---|
| `studyDescription` | `/ddi:FragmentInstance/ddi:Fragment/s:StudyUnit/r:Abstract/r:Content` |  |
| `studyInformation.alternativeTitles[].title` | *type Subtitle:* `/ddi:FragmentInstance/ddi:Fragment/s:StudyUnit/r:Citation/r:SubTitle/r:String`<br>*type AlternativeTitle:* `/ddi:FragmentInstance/ddi:Fragment/s:StudyUnit/r:Citation/r:AlternateTitle/r:String` |  |
| `studyInformation.alternativeTitles[].type` | `/ddi:FragmentInstance/ddi:Fragment/s:StudyUnit/r:Citation/r:SubTitle`<br>`/ddi:FragmentInstance/ddi:Fragment/s:StudyUnit/r:Citation/r:AlternateTitle` | `Subtitle` → `r:SubTitle`, `AlternativeTitle` → `r:AlternateTitle`; `TranslatedTitle` and `Other` are not written. |
| `studyInformation.collectionModes[]` | `/ddi:FragmentInstance/ddi:Fragment/d:DataCollection/d:CollectionEvent/d:ModeOfCollection/d:TypeOfModeOfCollection` | Written in each collection event; DDI CV terms get the controlled vocabulary attributes. |
| `studyInformation.collectionPeriods[].end` | `/ddi:FragmentInstance/ddi:Fragment/d:DataCollection/d:CollectionEvent/d:DataCollectionDate/r:EndDate` |  |
| `studyInformation.collectionPeriods[].start` | `/ddi:FragmentInstance/ddi:Fragment/d:DataCollection/d:CollectionEvent/d:DataCollectionDate/r:StartDate`<br>*single date:* `/ddi:FragmentInstance/ddi:Fragment/d:DataCollection/d:CollectionEvent/d:DataCollectionDate/r:SimpleDate` | One `d:CollectionEvent` per period; a period with only one date is written as `r:SimpleDate`. |
| `studyInformation.contributors[].institution` | `/ddi:FragmentInstance/ddi:Fragment/s:StudyUnit/r:Citation/r:Contributor/r:ContributorName/@affiliation` |  |
| `studyInformation.contributors[].name` | `/ddi:FragmentInstance/ddi:Fragment/s:StudyUnit/r:Citation/r:Contributor/r:ContributorName/r:String` |  |
| `studyInformation.contributors[].role` | `/ddi:FragmentInstance/ddi:Fragment/s:StudyUnit/r:Citation/r:Contributor/r:ContributorRole` | A term of the DDI CV ContributorRole gets `@controlledVocabularyID`, `@controlledVocabularyAgencyName` and `@controlledVocabularyVersionID`. |
| `studyInformation.countries[]` | `/ddi:FragmentInstance/ddi:Fragment/s:StudyUnit/r:Coverage/r:SpatialCoverage/r:CountryCode` |  |
| `studyInformation.principalInvestigators[].institution` | `/ddi:FragmentInstance/ddi:Fragment/s:StudyUnit/r:Citation/r:Creator/r:CreatorName/@affiliation` |  |
| `studyInformation.principalInvestigators[].name` | `/ddi:FragmentInstance/ddi:Fragment/s:StudyUnit/r:Citation/r:Creator/r:CreatorName/r:String` |  |
| `studyInformation.publicationYear` | `/ddi:FragmentInstance/ddi:Fragment/s:StudyUnit/r:Citation/r:PublicationDate/r:SimpleDate` |  |
| `studyInformation.publishers[]` | `/ddi:FragmentInstance/ddi:Fragment/s:StudyUnit/r:Citation/r:Publisher/r:PublisherName/r:String` |  |
| `studyInformation.samplingProcedures[]` | `/ddi:FragmentInstance/ddi:Fragment/d:DataCollection/d:Methodology/d:SamplingProcedure/d:TypeOfSamplingProcedure` | DDI CV terms get the controlled vocabulary attributes. |
| `studyInformation.subjects[]` | `/ddi:FragmentInstance/ddi:Fragment/s:StudyUnit/r:Coverage/r:TopicalCoverage/r:Subject` |  |
| `studyInformation.thesozKeywords[]` | `/ddi:FragmentInstance/ddi:Fragment/s:StudyUnit/r:Coverage/r:TopicalCoverage/r:Keyword` | Written with `@controlledVocabularyName="TheSoz"`. |
| `studyInformation.timeMethods[]` | `/ddi:FragmentInstance/ddi:Fragment/d:DataCollection/d:Methodology/d:TimeMethod/d:TypeOfTimeMethod` | DDI CV terms get the controlled vocabulary attributes (see contributor role). |
| `studyInformation.topicKeywords[]` | `/ddi:FragmentInstance/ddi:Fragment/s:StudyUnit/r:Coverage/r:TopicalCoverage/r:Keyword` |  |
| `studyName` | `/ddi:FragmentInstance/ddi:Fragment/s:StudyUnit/r:Citation/r:Title/r:String` |  |

## Variables

| Model field | Path in export | Notes |
|---|---|---|
| `columns[].categorySchemeUuid` | `/ddi:FragmentInstance/ddi:Fragment/l:CategoryScheme/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/l:CategoryScheme/r:URN` *(within value)*<br>`/ddi:FragmentInstance/ddi:Fragment/l:CodeList/r:CategorySchemeReference/r:ID` |  |
| `columns[].codeListUuid` | `/ddi:FragmentInstance/ddi:Fragment/l:CodeList/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/l:CodeList/r:URN` *(within value)*<br>`/ddi:FragmentInstance/ddi:Fragment/l:Variable/l:VariableRepresentation/r:CodeRepresentation/r:CodeListReference/r:ID` |  |
| `columns[].coded` | `/ddi:FragmentInstance/ddi:Fragment/l:Variable/l:VariableRepresentation/r:CodeRepresentation`<br>`/ddi:FragmentInstance/ddi:Fragment/l:CodeList`<br>`/ddi:FragmentInstance/ddi:Fragment/l:CategoryScheme`<br>`/ddi:FragmentInstance/ddi:Fragment/l:Category` | `true` → code representation referencing a code list; a `l:CodeList`, `l:CategoryScheme` and one `l:Category` per code value are written. |
| `columns[].description` | `/ddi:FragmentInstance/ddi:Fragment/l:Variable/r:Description/r:Content` |  |
| `columns[].hasIntendedDataType.id` | `/ddi:FragmentInstance/ddi:Fragment/l:Variable/l:VariableRepresentation/r:CodeRepresentation/r:RecommendedDataType`<br>`/ddi:FragmentInstance/ddi:Fragment/l:Variable/l:VariableRepresentation/r:DateTimeRepresentation/r:DateTypeCode`<br>`/ddi:FragmentInstance/ddi:Fragment/l:Variable/l:VariableRepresentation/r:DateTimeRepresentation/r:RecommendedDataType`<br>`/ddi:FragmentInstance/ddi:Fragment/l:Variable/l:VariableRepresentation/r:NumericRepresentation/r:NumericTypeCode`<br>`/ddi:FragmentInstance/ddi:Fragment/l:Variable/l:VariableRepresentation/r:TextRepresentation/r:RecommendedDataType` | Path depends on the representation chosen by `coded` and `hasIntendedDataType.type`. |
| `columns[].hasIntendedDataType.type` | `/ddi:FragmentInstance/ddi:Fragment/l:Variable/l:VariableRepresentation/r:NumericRepresentation`<br>`/ddi:FragmentInstance/ddi:Fragment/l:Variable/l:VariableRepresentation/r:TextRepresentation`<br>`/ddi:FragmentInstance/ddi:Fragment/l:Variable/l:VariableRepresentation/r:DateTimeRepresentation` | For uncoded variables: `numeric`/`decimal`/`boolean` → `r:NumericRepresentation`, `string` → `r:TextRepresentation`, `datetime` → `r:DateTimeRepresentation`; other types get no representation. |
| `columns[].label` | `/ddi:FragmentInstance/ddi:Fragment/l:Variable/r:Label/r:Content` |  |
| `columns[].name` | `/ddi:FragmentInstance/ddi:Fragment/l:Variable/l:VariableName/r:String` |  |
| `columns[].uuid` | `/ddi:FragmentInstance/ddi:Fragment/l:Variable/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/l:Variable/r:URN` *(within value)*<br>`/ddi:FragmentInstance/ddi:Fragment/l:VariableScheme/r:VariableReference/r:ID` |  |

## Code values of variables

| Model field | Path in export | Notes |
|---|---|---|
| `columns[].codeValues[]` | `/ddi:FragmentInstance/ddi:Fragment/l:CodeList/l:Code`<br>`/ddi:FragmentInstance/ddi:Fragment/l:Category` | One `l:Code` and one `l:Category` per code value. |
| `columns[].codeValues[].categoryUuid` | `/ddi:FragmentInstance/ddi:Fragment/l:Category/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/l:Category/r:URN` *(within value)*<br>`/ddi:FragmentInstance/ddi:Fragment/l:CategoryScheme/r:CategoryReference/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/l:CodeList/l:Code/r:CategoryReference/r:ID` |  |
| `columns[].codeValues[].label` | `/ddi:FragmentInstance/ddi:Fragment/l:Category/r:Label/r:Content` | `r:Label` is only written if a label is set. |
| `columns[].codeValues[].uuid` | `/ddi:FragmentInstance/ddi:Fragment/l:CodeList/l:Code/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/l:CodeList/l:Code/r:URN` *(within value)* |  |
| `columns[].codeValues[].value` | `/ddi:FragmentInstance/ddi:Fragment/l:CodeList/l:Code/r:Value` |  |

## Questionnaire

| Model field | Path in export | Notes |
|---|---|---|
| `associatedQuestionnaire.answers[].categorySchemeUuid` | `/ddi:FragmentInstance/ddi:Fragment/l:CategoryScheme/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/l:CategoryScheme/r:URN` *(within value)*<br>`/ddi:FragmentInstance/ddi:Fragment/l:CodeList/r:CategorySchemeReference/r:ID` |  |
| `associatedQuestionnaire.answers[].codeValues[].categoryUuid` | `/ddi:FragmentInstance/ddi:Fragment/l:Category/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/l:Category/r:URN` *(within value)*<br>`/ddi:FragmentInstance/ddi:Fragment/l:CategoryScheme/r:CategoryReference/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/l:CodeList/l:Code/r:CategoryReference/r:ID` |  |
| `associatedQuestionnaire.answers[].codeValues[].label` | `/ddi:FragmentInstance/ddi:Fragment/l:Category/r:Label/r:Content` |  |
| `associatedQuestionnaire.answers[].codeValues[].uuid` | `/ddi:FragmentInstance/ddi:Fragment/l:CodeList/l:Code/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/l:CodeList/l:Code/r:URN` *(within value)* |  |
| `associatedQuestionnaire.answers[].codeValues[].value` | `/ddi:FragmentInstance/ddi:Fragment/l:CodeList/l:Code/r:Value` |  |
| `associatedQuestionnaire.answers[].uuid` | `/ddi:FragmentInstance/ddi:Fragment/l:CodeList/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/l:CodeList/r:URN` *(within value)* |  |
| `associatedQuestionnaire.intervInstrSchemeUuid` | `/ddi:FragmentInstance/ddi:Fragment/d:InterviewerInstructionScheme/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/d:InterviewerInstructionScheme/r:URN` *(within value)* | Interviewer, respondent and programming instructions are each written as a separate `d:InterviewerInstructionScheme`, labelled with the target audience. |
| `associatedQuestionnaire.interviewerInstructions[].instructionText` | `/ddi:FragmentInstance/ddi:Fragment/d:Instruction/d:InstructionText/d:LiteralText/d:Text` |  |
| `associatedQuestionnaire.interviewerInstructions[].uuid` | `/ddi:FragmentInstance/ddi:Fragment/d:Instruction/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/d:Instruction/r:URN` *(within value)*<br>`/ddi:FragmentInstance/ddi:Fragment/d:InterviewerInstructionScheme/d:InstructionReference/r:ID` |  |
| `associatedQuestionnaire.items[].categorySchemeUuid` | `/ddi:FragmentInstance/ddi:Fragment/l:CategoryScheme/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/l:CategoryScheme/r:URN` *(within value)*<br>`/ddi:FragmentInstance/ddi:Fragment/l:CodeList/r:CategorySchemeReference/r:ID` |  |
| `associatedQuestionnaire.items[].codeValues[].categoryUuid` | `/ddi:FragmentInstance/ddi:Fragment/l:Category/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/l:Category/r:URN` *(within value)*<br>`/ddi:FragmentInstance/ddi:Fragment/l:CategoryScheme/r:CategoryReference/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/l:CodeList/l:Code/r:CategoryReference/r:ID` |  |
| `associatedQuestionnaire.items[].codeValues[].label` | `/ddi:FragmentInstance/ddi:Fragment/l:Category/r:Label/r:Content` |  |
| `associatedQuestionnaire.items[].codeValues[].uuid` | `/ddi:FragmentInstance/ddi:Fragment/l:CodeList/l:Code/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/l:CodeList/l:Code/r:URN` *(within value)* |  |
| `associatedQuestionnaire.items[].codeValues[].value` | `/ddi:FragmentInstance/ddi:Fragment/l:CodeList/l:Code/r:Value` |  |
| `associatedQuestionnaire.items[].uuid` | `/ddi:FragmentInstance/ddi:Fragment/l:CodeList/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/l:CodeList/r:URN` *(within value)* |  |
| `associatedQuestionnaire.progInstrSchemeUuid` | `/ddi:FragmentInstance/ddi:Fragment/d:InterviewerInstructionScheme/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/d:InterviewerInstructionScheme/r:URN` *(within value)* |  |
| `associatedQuestionnaire.programmingInstructions[].instructionText` | `/ddi:FragmentInstance/ddi:Fragment/d:Instruction/d:InstructionText/d:LiteralText/d:Text` |  |
| `associatedQuestionnaire.programmingInstructions[].uuid` | `/ddi:FragmentInstance/ddi:Fragment/d:Instruction/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/d:Instruction/r:URN` *(within value)*<br>`/ddi:FragmentInstance/ddi:Fragment/d:InterviewerInstructionScheme/d:InstructionReference/r:ID` |  |
| `associatedQuestionnaire.questions[].answerCodesReference` | `/ddi:FragmentInstance/ddi:Fragment/d:QuestionGrid/d:CodeDomain/r:CodeListReference/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/d:QuestionGrid/d:GridDimension/d:CodeDomain/r:CodeListReference/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/d:QuestionItem/d:CodeDomain/r:CodeListReference/r:ID` | Also used for the code list of the grid dimension, where the item code list (`itemCodesReference`) would be expected. |
| `associatedQuestionnaire.questions[].answerType` | `/ddi:FragmentInstance/ddi:Fragment/d:QuestionItem/d:NumericDomain`<br>`/ddi:FragmentInstance/ddi:Fragment/d:QuestionItem/d:DateTimeDomain`<br>`/ddi:FragmentInstance/ddi:Fragment/d:QuestionItem/d:TextDomain`<br>`/ddi:FragmentInstance/ddi:Fragment/d:QuestionItem/d:CodeDomain` | `numeric` → `d:NumericDomain`, `date/time` → `d:DateTimeDomain`, `text` → `d:TextDomain`, anything else → `d:CodeDomain` (same in `d:QuestionGrid`). |
| `associatedQuestionnaire.questions[].constructUuid` | `/ddi:FragmentInstance/ddi:Fragment/d:QuestionConstruct/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/d:QuestionConstruct/r:URN` *(within value)*<br>`/ddi:FragmentInstance/ddi:Fragment/d:Sequence/d:ControlConstructReference/r:ID` |  |
| `associatedQuestionnaire.questions[].interviewerInstructionReference` | `/ddi:FragmentInstance/ddi:Fragment/d:QuestionConstruct/d:InterviewerInstructionReference/r:ID` | Written on the question construct. |
| `associatedQuestionnaire.questions[].multipleItems` | `/ddi:FragmentInstance/ddi:Fragment/d:QuestionGrid`<br>`/ddi:FragmentInstance/ddi:Fragment/d:QuestionGrid/d:GridDimension`<br>`/ddi:FragmentInstance/ddi:Fragment/d:QuestionConstruct/r:QuestionReference/r:TypeOfObject` | `true` → `d:QuestionGrid` with a `d:GridDimension`, otherwise `d:QuestionItem`; the question construct references the matching type. |
| `associatedQuestionnaire.questions[].programmingInstructionReference` | `/ddi:FragmentInstance/ddi:Fragment/d:QuestionConstruct/d:InterviewerInstructionReference/r:ID` | Written on the question construct as `d:InterviewerInstructionReference` (DDI 3.3 has no separate programming instruction reference). |
| `associatedQuestionnaire.questions[].questionText` | `/ddi:FragmentInstance/ddi:Fragment/d:QuestionGrid/d:QuestionText/d:LiteralText/d:Text`<br>`/ddi:FragmentInstance/ddi:Fragment/d:QuestionItem/d:QuestionText/d:LiteralText/d:Text` |  |
| `associatedQuestionnaire.questions[].respondentInstructionReference` | `/ddi:FragmentInstance/ddi:Fragment/d:QuestionGrid/d:InterviewerInstructionReference/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/d:QuestionItem/d:InterviewerInstructionReference/r:ID` | Written on the question item/grid. |
| `associatedQuestionnaire.questions[].uuid` | `/ddi:FragmentInstance/ddi:Fragment/d:QuestionConstruct/r:QuestionReference/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/d:QuestionGrid/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/d:QuestionGrid/r:URN` *(within value)*<br>`/ddi:FragmentInstance/ddi:Fragment/d:QuestionItem/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/d:QuestionItem/r:URN` *(within value)* |  |
| `associatedQuestionnaire.respInstrSchemeUuid` | `/ddi:FragmentInstance/ddi:Fragment/d:InterviewerInstructionScheme/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/d:InterviewerInstructionScheme/r:URN` *(within value)* |  |
| `associatedQuestionnaire.respondentInstructions[].instructionText` | `/ddi:FragmentInstance/ddi:Fragment/d:Instruction/d:InstructionText/d:LiteralText/d:Text` |  |
| `associatedQuestionnaire.respondentInstructions[].uuid` | `/ddi:FragmentInstance/ddi:Fragment/d:Instruction/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/d:Instruction/r:URN` *(within value)*<br>`/ddi:FragmentInstance/ddi:Fragment/d:InterviewerInstructionScheme/d:InstructionReference/r:ID` |  |
| `associatedQuestionnaire.sequenceUuid` | `/ddi:FragmentInstance/ddi:Fragment/d:Instrument/d:ControlConstructReference/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/d:Sequence/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/d:Sequence/r:URN` *(within value)* |  |
| `associatedQuestionnaire.uuid` | `/ddi:FragmentInstance/ddi:Fragment/d:DataCollection/d:InstrumentReference/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/d:Instrument/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/d:Instrument/r:URN` *(within value)* |  |

## Data file

| Model field | Path in export | Notes |
|---|---|---|
| `dataCollectionUuid` | `/ddi:FragmentInstance/ddi:Fragment/d:DataCollection/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/d:DataCollection/r:URN` *(within value)*<br>`/ddi:FragmentInstance/ddi:Fragment/s:StudyUnit/r:DataCollectionReference/r:ID` |  |
| `fileName` | `/ddi:FragmentInstance/ddi:Fragment/pi:PhysicalInstance/pi:DataFileIdentification/pi:DataFileURI` *(within value)* | Written as `file:///` + the file name. |
| `fileSize` | `/ddi:FragmentInstance/ddi:Fragment/pi:PhysicalInstance/pi:DataFileIdentification/r:SizeInBytes` |  |
| `sha256` | `/ddi:FragmentInstance/ddi:Fragment/pi:PhysicalInstance/pi:DataFingerprint/pi:DigitalFingerprintValue` |  |
| `uuid` | `/ddi:FragmentInstance/ddi:Fragment/pi:PhysicalInstance/r:ID`<br>`/ddi:FragmentInstance/ddi:Fragment/pi:PhysicalInstance/r:URN` *(within value)*<br>`/ddi:FragmentInstance/ddi:Fragment/s:StudyUnit/r:PhysicalInstanceReference/r:ID` |  |
