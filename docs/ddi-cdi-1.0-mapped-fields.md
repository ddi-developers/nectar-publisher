# Mapped fields – DDI-CDI 1.0 (JSON-LD)

Export: `src/modules/formatters/ddi-cdi-json-ld.ts`. Generated from commit `17257bc`; see [README](README.md) for how this list was produced.

Paths are `Class.property` chains, starting at the object's class (`@type`). `›` steps into a nested object of the named class.

*(within value)*: the field is part of a longer value, e.g. an identifier inside a URN or `@id`. Rows without a value path are mappings that depend on the field's value (types, flags, counts), taken from the formatter code.

## Study information

| Model field | Path in export | Notes |
|---|---|---|
| `studyDescription` | `WideDataset.catalogDetails › CatalogDetails.summary › InternationalString.languageSpecificString.@value` |  |
| `studyInformation.alternativeTitles[].title` | *type Subtitle:* `WideDataset.catalogDetails › CatalogDetails.subTitle › InternationalString.languageSpecificString.@value`<br>*type AlternativeTitle:* `WideDataset.catalogDetails › CatalogDetails.alternativeTitle › InternationalString.languageSpecificString.@value` |  |
| `studyInformation.alternativeTitles[].type` | `WideDataset.catalogDetails › CatalogDetails.subTitle`<br>`WideDataset.catalogDetails › CatalogDetails.alternativeTitle` | `Subtitle` → `subTitle`, `AlternativeTitle` → `alternativeTitle`; `TranslatedTitle` and `Other` are not written. |
| `studyInformation.contributors[].institution` | `WideDataset.catalogDetails › CatalogDetails.contributor › AgentInRole.agentName › BibliographicName.affiliation` |  |
| `studyInformation.contributors[].name` | `WideDataset.catalogDetails › CatalogDetails.contributor › AgentInRole.agentName › BibliographicName.languageSpecificString.@value` |  |
| `studyInformation.contributors[].role` | `WideDataset.catalogDetails › CatalogDetails.contributor › AgentInRole.role › PairedControlledVocabularyEntry.term › ControlledVocabularyEntry.entryValue` | Written as entered (DDI ContributorRole term). |
| `studyInformation.principalInvestigators[].institution` | `WideDataset.catalogDetails › CatalogDetails.creator › AgentInRole.agentName › BibliographicName.affiliation` |  |
| `studyInformation.principalInvestigators[].name` | `WideDataset.catalogDetails › CatalogDetails.creator › AgentInRole.agentName › BibliographicName.languageSpecificString.@value` |  |
| `studyInformation.publishers[]` | `WideDataset.catalogDetails › CatalogDetails.publisher › AgentInRole.agentName › BibliographicName.languageSpecificString.@value` |  |
| `studyName` | `WideDataset.catalogDetails › CatalogDetails.title › InternationalString.languageSpecificString.@value` |  |

## Variables

| Model field | Path in export | Notes |
|---|---|---|
| `columns[].coded` | `SubstantiveValueDomain`<br>`skos:ConceptScheme`<br>`InstanceVariable.takesSubstantiveValuesFrom_SubstantiveValueDomain` | `true` → a `SubstantiveValueDomain`, a `skos:ConceptScheme` and the code values are written. |
| `columns[].hasIntendedDataType.type` | `InstanceVariable.physicalDataType › ControlledVocabularyEntry.entryValue` | Written as the internal type name (`numeric`, `string`, …). |
| `columns[].id` | `InstanceVariable.name › ObjectName.name`<br>`skos:ConceptScheme.skos:hasTopConcept` *(within value)* |  |
| `columns[].label` | `InstanceVariable.displayLabel › LabelForDisplay.locationVariant › ControlledVocabularyEntry.entryValue` | Written into `locationVariant`, which describes location variants of a label; the label text would be expected in `LabelForDisplay.languageSpecificString`. |
| `columns[].role` | `IdentifierComponent.isDefinedBy`<br>`AttributeComponent.isDefinedBy`<br>`MeasureComponent.isDefinedBy`<br>`WideDataStructure.has_DataStructureComponent` | `Identifier`, `Attribute` or `Measure` create the matching component; other roles are not written. `IdentifierComponent.isDefinedBy` points to `#instanceVariable-<uuid>`, the other two to `#<uuid>`, which is not defined in the document. |
| `columns[].uuid` | `InstanceVariable.@id` *(within value)*<br>`InstanceVariable.takesSubstantiveValuesFrom_SubstantiveValueDomain` *(within value)*<br>`LogicalRecord.has_InstanceVariable` *(within value)*<br>`PhysicalSegmentLayout.has_ValueMappingPosition` *(within value)*<br>`SubstantiveValueDomain.@id` *(within value)*<br>`SubstantiveValueDomain.recommendedDataType › ControlledVocabularyEntry.entryValue` *(within value)*<br>`ValueMapping.@id` *(within value)*<br>`ValueMapping.formats` *(within value)*<br>`skos:ConceptScheme.@id` *(within value)* | Part of all generated `@id`s and references; `SubstantiveValueDomain.recommendedDataType` holds `ConceptScheme-<uuid>` instead of a data type. |
| `columns[].values[] / valuesUnique[]` | `skos:ConceptScheme.skos:hasTopConcept` *(within value)* | Concept IRIs `#<id>-concept-<value>` are built from the unique values of `values`. |

## Code values of variables

| Model field | Path in export | Notes |
|---|---|---|
| `columns[].codeValues[].categoryUuid` | `(untyped object in DDICDIModels).categoryUuid` |  |
| `columns[].codeValues[].frequency` | `(untyped object in DDICDIModels).frequency` |  |
| `columns[].codeValues[].isMissingValue` | `(untyped object in DDICDIModels).isMissingValue` |  |
| `columns[].codeValues[].label` | `(untyped object in DDICDIModels).label` |  |
| `columns[].codeValues[].uuid` | `(untyped object in DDICDIModels).uuid` |  |
| `columns[].codeValues[].value` | `(untyped object in DDICDIModels).value` | The internal code value objects are written as they are, as untyped objects inside an array in `DDICDIModels` (not as CDI classes). |

## Data file

| Model field | Path in export | Notes |
|---|---|---|
| `delimiter` | `PhysicalSegmentLayout.delimiter` |  |
| `fileName` | `PhysicalDataset.physicalFileName` |  |
| `uuid` | `PhysicalDataset.@id` *(within value)*<br>`PhysicalDataset.correspondsTo_DataSet` *(within value)*<br>`WideDataset.@id` *(within value)* | Part of the `@id` of `PhysicalDataset` and `WideDataset`. |
