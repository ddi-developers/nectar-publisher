import { 
    CodeList, 
    CodeRepresentationBaseType, 
    CodeValueType, 
    DataFileIdentificationType,
    DataFingerprintType, 
    DataRelationship, 
    DateTimeRepresentationBaseType,
    ItemContainer, 
    LangString, 
    LogicalRecordType, 
    NumericRepresentationBaseType, 
    PhysicalInstance, 
    TextRepresentationBaseType, 
    URIType, 
    Variable, 
    VariableRepresentationType, 
    VariablesInRecordType 
} from "lifecycle40";
import type { Dataset } from "../../models/Dataset";


function createRef(id: string = window.crypto.randomUUID(), agency = "int.example", version = "1") {
    return {
        urn: `urn:ddi:${agency}:${id}:${version}`,
        agency: agency,
        id: id,
        version: version
    };
}

function createMultilingualStringValue(value: string, languageTag = "en") {
    return new LangString(languageTag, value);
}   

export function toDdi40LJson(input: Dataset) {

    const ddi = new ItemContainer();

    /**
     * PhysicalInstance
     */
    const physicalInstance = new PhysicalInstance({
        ...createRef(input.uuid),
        dataFingerprint: [new DataFingerprintType({
            algorithmSpecification: "SHA-256",
            digitalFingerprintValue: input.sha256
        })],
        dataFileIdentification: [new DataFileIdentificationType({
            dataFileUri: input.fileName ? new URIType({ anyUriValue: "file:///" + encodeURIComponent(input.fileName) }) : undefined,
            sizeInBytes: input.fileSize
        })]
    });

    ddi.items.push(physicalInstance);
    ddi.topLevelReferences.push(physicalInstance);

    /**
     * DataRelationship
     */
    const dataRelationship = new DataRelationship(createRef());
    ddi.items.push(dataRelationship);
    physicalInstance.dataRelationshipReference = [ dataRelationship ];

    /**
     * LogicalRecord
     */
    const logicalRecord = new LogicalRecordType(createRef());
    dataRelationship.logicalRecord = [ logicalRecord ];

    /**
     * VariablesInRecord
     */
    const variablesInRecord = new VariablesInRecordType({})
    logicalRecord.variablesInRecord = variablesInRecord;

    const processedVariables = new Set();

    for (const column of input.columns) {
        if (!processedVariables.has(column.uuid)) {
            processedVariables.add(column.uuid);

            const variable = new Variable({
                ...createRef(column.id, column.agency, column.version),
                variableName: [createMultilingualStringValue(column.name)]
            });

            if (column.label) {
                variable.label = [createMultilingualStringValue(column.label)]
            }

            if (column.description) {
                variable.description = [createMultilingualStringValue(column.description)]
            }

            //variableReference.VariableRepresentation = {};
            if (column.coded) {
                variable.variableRepresentation = new VariableRepresentationType({
                    valueRepresentation: new CodeRepresentationBaseType({
                        recommendedDataType: new CodeValueType({ stringValue: column.hasIntendedDataType?.id }) ,
                        codeListReference: new CodeList(createRef(column.codeListUuid)),
                    })
                });
                //variableReference.VariableRepresentation.CodeRepresentation = codeRepresentation;
            } else if (column.hasIntendedDataType) {
                if (column.hasIntendedDataType.type == 'numeric' || column.hasIntendedDataType.type == 'decimal' || column.hasIntendedDataType.type == 'boolean') {
                    variable.variableRepresentation = new VariableRepresentationType({ 
                        valueRepresentation: new NumericRepresentationBaseType({
                            numericTypeCode: new CodeValueType({ stringValue: column.hasIntendedDataType.id })
                        })
                    });
                }
                else if (column.hasIntendedDataType.type == 'string') {
                    variable.variableRepresentation = new VariableRepresentationType({ 
                        valueRepresentation: new TextRepresentationBaseType({
                            recommendedDataType: new CodeValueType({ stringValue: column.hasIntendedDataType.id })
                        })
                    });
                }
                else if (column.hasIntendedDataType.type == 'datetime') {
                    variable.variableRepresentation = new VariableRepresentationType({ 
                        valueRepresentation: new DateTimeRepresentationBaseType({
                            recommendedDataType: new CodeValueType({ stringValue: column.hasIntendedDataType.id })
                        })
                    });
                }
            }

            logicalRecord.variablesInRecord.variableUsedReference.push(variable);

            ddi.items.push(variable);
        }
    }

    return ddi.toJson({ indent: 2 });
}
