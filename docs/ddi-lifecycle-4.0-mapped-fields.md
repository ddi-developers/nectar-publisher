# Mapped fields – DDI Lifecycle 4.0 (JSON)

Export: `src/modules/formatters/ddi-40-l-json.ts`. Generated from commit `17257bc`; see [README](README.md) for how this list was produced.

Paths are `Class.property` chains, starting at the object's class (`$type`). `›` steps into a nested object of the named class.

*(within value)*: the field is part of a longer value, e.g. an identifier inside a URN or `@id`. Rows without a value path are mappings that depend on the field's value (types, flags, counts), taken from the formatter code.

## Variables

| Model field | Path in export | Notes |
|---|---|---|
| `columns[].agency` | `DataRelationship.LogicalRecord.VariablesInRecord.VariableUsedReference › Variable.Agency`<br>`DataRelationship.LogicalRecord.VariablesInRecord.VariableUsedReference › Variable.URN` *(within value)*<br>`Variable.Agency`<br>`Variable.URN` *(within value)* |  |
| `columns[].codeListUuid` | `Variable.VariableRepresentation.ValueRepresentation › CodeRepresentationBaseType.CodeListReference › CodeList.ID`<br>`Variable.VariableRepresentation.ValueRepresentation › CodeRepresentationBaseType.CodeListReference › CodeList.URN` *(within value)* |  |
| `columns[].coded` | `Variable.VariableRepresentation.ValueRepresentation › CodeRepresentationBaseType` | `true` → code representation with a reference to the code list (the code list itself is not written). |
| `columns[].description` | `Variable.Description.@value` |  |
| `columns[].hasIntendedDataType.id` | `Variable.VariableRepresentation.ValueRepresentation › CodeRepresentationBaseType.RecommendedDataType.StringValue`<br>`Variable.VariableRepresentation.ValueRepresentation › DateTimeRepresentationBaseType.RecommendedDataType.StringValue`<br>`Variable.VariableRepresentation.ValueRepresentation › NumericRepresentationBaseType.NumericTypeCode.StringValue`<br>`Variable.VariableRepresentation.ValueRepresentation › TextRepresentationBaseType.RecommendedDataType.StringValue` |  |
| `columns[].hasIntendedDataType.type` | `Variable.VariableRepresentation.ValueRepresentation › NumericRepresentationBaseType`<br>`Variable.VariableRepresentation.ValueRepresentation › TextRepresentationBaseType`<br>`Variable.VariableRepresentation.ValueRepresentation › DateTimeRepresentationBaseType` | For uncoded variables: `numeric`/`decimal`/`boolean` → numeric, `string` → text, `datetime` → date/time representation. |
| `columns[].id` | `DataRelationship.LogicalRecord.VariablesInRecord.VariableUsedReference › Variable.ID`<br>`DataRelationship.LogicalRecord.VariablesInRecord.VariableUsedReference › Variable.URN` *(within value)*<br>`Variable.ID`<br>`Variable.URN` *(within value)* | Used as the variable ID (instead of `columns[].uuid`). |
| `columns[].label` | `Variable.Label.@value` |  |
| `columns[].name` | `Variable.VariableName.@value` |  |
| `columns[].version` | `DataRelationship.LogicalRecord.VariablesInRecord.VariableUsedReference › Variable.URN` *(within value)*<br>`DataRelationship.LogicalRecord.VariablesInRecord.VariableUsedReference › Variable.Version`<br>`Variable.URN` *(within value)*<br>`Variable.Version` |  |

## Data file

| Model field | Path in export | Notes |
|---|---|---|
| `fileName` | `PhysicalInstance.DataFileIdentification.DataFileURI.AnyURIValue` *(within value)* | Written as `file:///` + the URI-encoded file name. |
| `fileSize` | `PhysicalInstance.DataFileIdentification.SizeInBytes` |  |
| `sha256` | `PhysicalInstance.DataFingerprint.DigitalFingerprintValue` |  |
| `uuid` | `PhysicalInstance.ID`<br>`PhysicalInstance.URN` *(within value)* |  |
