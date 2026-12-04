import { createTextNode, formatXml } from "../../helpers/xml.ts";
import type { Dataset } from "../../models/Dataset.ts";
import { DdiVocabularies, ContributorRoles, TimeMethods, SamplingProcedures, CollectionModes } from "../../models/StudyInformation.ts";

// only keep entries with content
function filled(list: string[]): string[] {
    return list.map(e => (e ?? "").trim()).filter(e => e != "")
}

function toDdiLXml(input: Dataset){
    const nsddi = "ddi:instance:3_3"
    const nss = "ddi:studyunit:3_3"
    const nsr = "ddi:reusable:3_3"
    const nspi = "ddi:physicalinstance:3_3"
    const nsl = "ddi:logicalproduct:3_3"
    const nsd = "ddi:datacollection:3_3"
    const agency = "int.example"

    const xmlDoc = document.implementation.createDocument(nsddi, "ddi:FragmentInstance", null);

    const fragmentInstance = xmlDoc.documentElement;
    
    fragmentInstance.setAttribute("xmlns:s", "ddi:studyunit:3_3")
    fragmentInstance.setAttribute("xmlns:r", "ddi:reusable:3_3")
    fragmentInstance.setAttribute("xmlns:pi", "ddi:physicalinstance:3_3")
    fragmentInstance.setAttribute("xmlns:l", "ddi:logicalproduct:3_3")
    fragmentInstance.setAttribute("xmlns:d", "ddi:datacollection:3_3")

    const uuidSU = window.crypto.randomUUID()
    const uuidPI = input.uuid
    const uuidLP = window.crypto.randomUUID()
    const uuidVS = window.crypto.randomUUID()

	let topLevelReference = xmlDoc.createElementNS(nsddi, "ddi:TopLevelReference")
	topLevelReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
	topLevelReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", uuidSU))
	topLevelReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
	topLevelReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "StudyUnit"))
	fragmentInstance.appendChild(topLevelReference)
			
	let studyUnitFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
	let studyUnit = xmlDoc.createElementNS(nss, "s:StudyUnit")
	studyUnit.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + uuidSU + ":1.0.0"))
	studyUnit.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
	studyUnit.appendChild(createTextNode(xmlDoc, nsr, "r:ID", uuidSU))
	studyUnit.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
	studyUnit.appendChild(createCitation())
	let studyAbstract = xmlDoc.createElementNS(nsr, "r:Abstract")
	studyAbstract.appendChild(createTextNode(xmlDoc, nsr, "r:Content", input.studyDescription))
	studyUnit.appendChild(studyAbstract)
	const coverage = createCoverage()
	if (coverage) {
		studyUnit.appendChild(coverage)
	}
	let dataCollectionReference = xmlDoc.createElementNS(nsr, "r:DataCollectionReference")
	dataCollectionReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
	dataCollectionReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", input.dataCollectionUuid))
	dataCollectionReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
	dataCollectionReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "DataCollection"))
	studyUnit.appendChild(dataCollectionReference)
	let logicalProductReference = xmlDoc.createElementNS(nsr, "r:LogicalProductReference")
	logicalProductReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
	logicalProductReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", uuidLP))
	logicalProductReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
	logicalProductReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "LogicalProduct"))
	studyUnit.appendChild(logicalProductReference)
	let physicalInstanceReference = xmlDoc.createElementNS(nsr, "r:PhysicalInstanceReference")
	physicalInstanceReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
	physicalInstanceReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", uuidPI))
	physicalInstanceReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
	physicalInstanceReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "PhysicalInstance"))
	studyUnit.appendChild(physicalInstanceReference)
	studyUnitFragment.appendChild(studyUnit)
	fragmentInstance.appendChild(studyUnitFragment)

	let physicalInstanceFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
	let physicalInstance = xmlDoc.createElementNS(nspi, "pi:PhysicalInstance")
	physicalInstance.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + uuidPI + ":1.0.0"))
	physicalInstance.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
	physicalInstance.appendChild(createTextNode(xmlDoc, nsr, "r:ID", uuidPI))
	physicalInstance.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
    if (input.sha256) {
        const dataFingerprint = xmlDoc.createElementNS(nspi, "pi:DataFingerprint")
        // the hash is computed over the file as stored, not over the data independent of its format
        dataFingerprint.setAttribute("type", "dataFile")
        dataFingerprint.appendChild(createTextNode(xmlDoc, nspi, "pi:DigitalFingerprintValue", input.sha256))
        dataFingerprint.appendChild(createTextNode(xmlDoc, nspi, "pi:AlgorithmSpecification", "SHA-256"))
        physicalInstance.appendChild(dataFingerprint)
    }
	let dataFileIdentification = xmlDoc.createElementNS(nspi, "pi:DataFileIdentification")
    if (input.fileName) {
	    dataFileIdentification.appendChild(createTextNode(xmlDoc, nspi, "pi:DataFileURI", "file:///" + input.fileName))
    }
    if (input.fileSize) {
	    dataFileIdentification.appendChild(createTextNode(xmlDoc, nsr, "r:SizeInBytes", String(input.fileSize)))
    }
	physicalInstance.appendChild(dataFileIdentification)
	physicalInstanceFragment.appendChild(physicalInstance)
	fragmentInstance.appendChild(physicalInstanceFragment)

	let logicalProductFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
	let logicalProduct = xmlDoc.createElementNS(nsl, "l:LogicalProduct")
	logicalProduct.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + uuidLP + ":1.0.0"))
	logicalProduct.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
	logicalProduct.appendChild(createTextNode(xmlDoc, nsr, "r:ID", uuidLP))
	logicalProduct.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
	let variableSchemeReference = xmlDoc.createElementNS(nsr, "r:VariableSchemeReference")
	variableSchemeReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
	variableSchemeReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", uuidVS))
	variableSchemeReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
	variableSchemeReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "VariableScheme"))
	logicalProduct.appendChild(variableSchemeReference)
	logicalProductFragment.appendChild(logicalProduct)
	fragmentInstance.appendChild(logicalProductFragment)

	let variableSchemeFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
	let variableScheme = xmlDoc.createElementNS(nsl, "l:VariableScheme")
	variableScheme.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + uuidVS + ":1.0.0"))
	variableScheme.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
	variableScheme.appendChild(createTextNode(xmlDoc, nsr, "r:ID", uuidVS))
	variableScheme.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
    for(const column of input.columns){
        const variableReference = xmlDoc.createElementNS(nsr, "r:VariableReference")
        variableReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
        variableReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", column.uuid))
        variableReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
        variableReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "Variable"))
        variableScheme.appendChild(variableReference)
    }
	variableSchemeFragment.appendChild(variableScheme)
	fragmentInstance.appendChild(variableSchemeFragment)

    for(const column of input.columns){
    	let variableFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
        const variable = xmlDoc.createElementNS(nsl, "l:Variable")
    	variable.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + column.uuid + ":1.0.0"))
        variable.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
        variable.appendChild(createTextNode(xmlDoc, nsr, "r:ID", column.uuid))
        variable.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
        const variableName = xmlDoc.createElementNS(nsl, "l:VariableName")
        variableName.appendChild(createTextNode(xmlDoc, nsr, "r:String", column.name))
        variable.appendChild(variableName)
        if(column.label){
            const variableLabel = xmlDoc.createElementNS(nsr, "r:Label")
            const variableLabelContent = xmlDoc.createElementNS(nsr, "r:Content")
            variableLabelContent.appendChild(xmlDoc.createTextNode(column.label))
            variableLabel.appendChild(variableLabelContent)
            variable.appendChild(variableLabel)
        }
        if(column.description){
            const variableDesc = xmlDoc.createElementNS(nsr, "r:Description")
            const variableDescContent = xmlDoc.createElementNS(nsr, "r:Content")
            variableDescContent.appendChild(xmlDoc.createTextNode(column.description))
            variableDesc.appendChild(variableDescContent)
            variable.appendChild(variableDesc)
        }
        // a variable has exactly one value representation, for coded variables the code representation
        const variableRepresentation = xmlDoc.createElementNS(nsl, "l:VariableRepresentation")
        if(column.coded) {
            const codeRepresentation = xmlDoc.createElementNS(nsr, "r:CodeRepresentation")
            if (column.hasIntendedDataType) {
                codeRepresentation.appendChild(createTextNode(xmlDoc, nsr, "r:RecommendedDataType", column.hasIntendedDataType.id))
            }
            const codeListReference = xmlDoc.createElementNS(nsr, "r:CodeListReference")
            codeListReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            codeListReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", column.codeListUuid))
            codeListReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            codeListReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "CodeList"))
            codeRepresentation.appendChild(codeListReference)
            variableRepresentation.appendChild(codeRepresentation)
        }
        else if (column.hasIntendedDataType) {
            if(column.hasIntendedDataType.type == 'numeric' || column.hasIntendedDataType.type == 'decimal' || column.hasIntendedDataType.type == 'boolean') {
                const numericRepresentation = xmlDoc.createElementNS(nsr, "r:NumericRepresentation")
                numericRepresentation.appendChild(createTextNode(xmlDoc, nsr, "r:NumericTypeCode", column.hasIntendedDataType.id))
                variableRepresentation.appendChild(numericRepresentation)
            }
            else if(column.hasIntendedDataType.type == 'string') {
                const textRepresentation = xmlDoc.createElementNS(nsr, "r:TextRepresentation")
                textRepresentation.appendChild(createTextNode(xmlDoc, nsr, "r:RecommendedDataType", column.hasIntendedDataType.id))
                variableRepresentation.appendChild(textRepresentation)
            }
            else if(column.hasIntendedDataType.type == 'datetime') {
                const datetimeRepresentation = xmlDoc.createElementNS(nsr, "r:DateTimeRepresentation")
                datetimeRepresentation.appendChild(createTextNode(xmlDoc, nsr, "r:RecommendedDataType", column.hasIntendedDataType.id))
                datetimeRepresentation.appendChild(createTextNode(xmlDoc, nsr, "r:DateTypeCode", column.hasIntendedDataType.id))
                variableRepresentation.appendChild(datetimeRepresentation)
            }
        }
        variable.appendChild(variableRepresentation)
        variableFragment.appendChild(variable)
        fragmentInstance.appendChild(variableFragment)
    }

    for(const column of input.columns){
        if(column.coded) {
            const codeListFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
            const codeList = xmlDoc.createElementNS(nsl, "l:CodeList")
        	codeList.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + column.codeListUuid + ":1.0.0"))
            codeList.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            codeList.appendChild(createTextNode(xmlDoc, nsr, "r:ID", column.codeListUuid))
            codeList.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            const categorySchemeReference = xmlDoc.createElementNS(nsr, "r:CategorySchemeReference")
            categorySchemeReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            categorySchemeReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", column.categorySchemeUuid))
            categorySchemeReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            categorySchemeReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "CategoryScheme"))
            codeList.appendChild(categorySchemeReference)
            for(const codeValue of column.codeValues){
                const code = xmlDoc.createElementNS(nsl, "l:Code")
            	code.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + codeValue.uuid + ":1.0.0"))
                code.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
                code.appendChild(createTextNode(xmlDoc, nsr, "r:ID", codeValue.uuid))
                code.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
                const categoryReference = xmlDoc.createElementNS(nsr, "r:CategoryReference")
                categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
                categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", codeValue.categoryUuid))
                categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
                categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "Category"))
                code.appendChild(categoryReference)
                code.appendChild(createTextNode(xmlDoc, nsr, "r:Value", codeValue.value))
                codeList.appendChild(code)
            }
            codeListFragment.appendChild(codeList)
            fragmentInstance.appendChild(codeListFragment)
        }
    }

    for(const column of input.columns){
        if(column.coded) {
            const categorySchemeFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
            const categoryScheme = xmlDoc.createElementNS(nsl, "l:CategoryScheme")
        	categoryScheme.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + column.categorySchemeUuid + ":1.0.0"))
            categoryScheme.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            categoryScheme.appendChild(createTextNode(xmlDoc, nsr, "r:ID", column.categorySchemeUuid))
            categoryScheme.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            for(const codeValue of column.codeValues){
                const categoryReference = xmlDoc.createElementNS(nsr, "r:CategoryReference")
                categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
                categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", codeValue.categoryUuid))
                categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
                categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "Category"))
                categoryScheme.appendChild(categoryReference)
            }
            categorySchemeFragment.appendChild(categoryScheme)
            fragmentInstance.appendChild(categorySchemeFragment)
            for(const codeValue of column.codeValues){
                const categoryFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
                const category = xmlDoc.createElementNS(nsl, "l:Category")
            	category.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + codeValue.categoryUuid + ":1.0.0"))
                category.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
                category.appendChild(createTextNode(xmlDoc, nsr, "r:ID", codeValue.categoryUuid))
                category.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
                // r:Label requires content, so it is only written for labelled values
                if (codeValue.label) {
                    const categoryLabel = xmlDoc.createElementNS(nsr, "r:Label")
                    const categoryLabelContent = xmlDoc.createElementNS(nsr, "r:Content")
                    categoryLabelContent.appendChild(xmlDoc.createTextNode(codeValue.label))
                    categoryLabel.appendChild(categoryLabelContent)
                    category.appendChild(categoryLabel)
                }
                categoryFragment.appendChild(category)
                fragmentInstance.appendChild(categoryFragment)
            }
        }
    }

	let dataCollectionFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
	let dataCollection = xmlDoc.createElementNS(nsd, "d:DataCollection")
	dataCollection.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + input.dataCollectionUuid + ":1.0.0"))
	dataCollection.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
	dataCollection.appendChild(createTextNode(xmlDoc, nsr, "r:ID", input.dataCollectionUuid))
	dataCollection.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
	const methodology = createMethodology()
	if (methodology) {
		dataCollection.appendChild(methodology)
	}
	for (const collectionEvent of createCollectionEvents()) {
		dataCollection.appendChild(collectionEvent)
	}
	let instrumentReference = xmlDoc.createElementNS(nsd, "d:InstrumentReference")
	instrumentReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
	instrumentReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", input.associatedQuestionnaire.uuid))
	instrumentReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
	instrumentReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "Instrument"))
	dataCollection.appendChild(instrumentReference)
	dataCollectionFragment.appendChild(dataCollection)
	fragmentInstance.appendChild(dataCollectionFragment)

	let instrumentFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
	let instrument = xmlDoc.createElementNS(nsd, "d:Instrument")
	instrument.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + input.associatedQuestionnaire.uuid + ":1.0.0"))
	instrument.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
	instrument.appendChild(createTextNode(xmlDoc, nsr, "r:ID", input.associatedQuestionnaire.uuid))
	instrument.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
	let controlConstructReference = xmlDoc.createElementNS(nsd, "d:ControlConstructReference")
	controlConstructReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
	controlConstructReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", input.associatedQuestionnaire.sequenceUuid))
	controlConstructReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
	controlConstructReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "Sequence"))
	instrument.appendChild(controlConstructReference)
	instrumentFragment.appendChild(instrument)
	fragmentInstance.appendChild(instrumentFragment)

	let sequenceFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
	let sequence = xmlDoc.createElementNS(nsd, "d:Sequence")
	sequence.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + input.associatedQuestionnaire.sequenceUuid + ":1.0.0"))
	sequence.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
	sequence.appendChild(createTextNode(xmlDoc, nsr, "r:ID", input.associatedQuestionnaire.sequenceUuid))
	sequence.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
    for(const question of input.associatedQuestionnaire.questions){
        let controlConstructReference = xmlDoc.createElementNS(nsd, "d:ControlConstructReference")
        controlConstructReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
        controlConstructReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", question.constructUuid))
        controlConstructReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
        controlConstructReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "QuestionConstruct"))
        sequence.appendChild(controlConstructReference)
    }
	sequenceFragment.appendChild(sequence)
	fragmentInstance.appendChild(sequenceFragment)

    for(const question of input.associatedQuestionnaire.questions){
        let questionConstructFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
        let questionConstruct = xmlDoc.createElementNS(nsd, "d:QuestionConstruct")
        questionConstruct.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + question.constructUuid + ":1.0.0"))
        questionConstruct.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
        questionConstruct.appendChild(createTextNode(xmlDoc, nsr, "r:ID", question.constructUuid))
        questionConstruct.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
        if(question.interviewerInstructionReference != null) {
            let instructionReference = xmlDoc.createElementNS(nsd, "d:InterviewerInstructionReference")
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", question.interviewerInstructionReference))
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "Instruction"))
            questionConstruct.appendChild(instructionReference)
        }
        if(question.programmingInstructionReference != null) {
            let instructionReference = xmlDoc.createElementNS(nsd, "d:InterviewerInstructionReference")
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", question.programmingInstructionReference))
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "Instruction"))
            questionConstruct.appendChild(instructionReference)
        }
        let questionReference = xmlDoc.createElementNS(nsr, "r:QuestionReference")
        questionReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
        questionReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", question.uuid))
        questionReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
        // must match the element written for the question below, which is a grid for multiple items
        if(question.multipleItems) {
            questionReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "QuestionGrid"))
        }
        else {
            questionReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "QuestionItem"))
        }
        questionConstruct.appendChild(questionReference)
        questionConstructFragment.appendChild(questionConstruct)
        fragmentInstance.appendChild(questionConstructFragment)
    }

    for(const question of input.associatedQuestionnaire.questions){
        let questionFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
        let qst
        if(question.multipleItems) {
            qst = xmlDoc.createElementNS(nsd, "d:QuestionGrid")
        }
        else {
            qst = xmlDoc.createElementNS(nsd, "d:QuestionItem")
        }
        qst.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + question.uuid + ":1.0.0"))
        qst.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
        qst.appendChild(createTextNode(xmlDoc, nsr, "r:ID", question.uuid))
        qst.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
        let questionText = xmlDoc.createElementNS(nsd, "d:QuestionText")
        let literalText = xmlDoc.createElementNS(nsd, "d:LiteralText")
        literalText.appendChild(createTextNode(xmlDoc, nsd, "d:Text", question.questionText ?? ""))
        questionText.appendChild(literalText)
        qst.appendChild(questionText)
        let domain: Element
        if(question.answerType == 'numeric') {
            domain = xmlDoc.createElementNS(nsd, "d:NumericDomain")

        }
        else if(question.answerType == 'date/time') {
            domain = xmlDoc.createElementNS(nsd, "d:DateTimeDomain")
        }
        else if(question.answerType == 'text') {
            domain = xmlDoc.createElementNS(nsd, "d:TextDomain")
        }
        else {
            domain = xmlDoc.createElementNS(nsd, "d:CodeDomain")
            let codeListReference = xmlDoc.createElementNS(nsr, "r:CodeListReference")
            codeListReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            codeListReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", question.answerCodesReference ?? ""))
            codeListReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            codeListReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "CodeList"))
            domain.appendChild(codeListReference)

        }
        if(question.multipleItems) {
            let gridDimension = xmlDoc.createElementNS(nsd, "d:GridDimension")
            gridDimension.setAttribute("rank", "1")
            gridDimension.setAttribute("displayCode", "true")
            gridDimension.setAttribute("displayLabel", "true")
            let itemDomain = xmlDoc.createElementNS(nsd, "d:CodeDomain")
            let itemCodeListReference = xmlDoc.createElementNS(nsr, "r:CodeListReference")
            itemCodeListReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            itemCodeListReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", question.answerCodesReference ?? ""))
            itemCodeListReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            itemCodeListReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "CodeList"))
            itemDomain.appendChild(itemCodeListReference)
            gridDimension.appendChild(itemDomain)
            qst.appendChild(gridDimension)
        }
        // one response domain applies to all cells of a grid; a StructuredMixedGridResponseDomain
        // would be needed only for differing domains and requires at least two of them
        qst.appendChild(domain)
        if(question.respondentInstructionReference != null) {
            let instructionReference = xmlDoc.createElementNS(nsd, "d:InterviewerInstructionReference")
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", question.respondentInstructionReference))
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "Instruction"))
            qst.appendChild(instructionReference)
        }
        questionFragment.appendChild(qst)
        fragmentInstance.appendChild(questionFragment)
    }

    for(const codeValues of input.associatedQuestionnaire.items){
        let codeListFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
        let codeList = xmlDoc.createElementNS(nsl, "l:CodeList")
        codeList.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + codeValues.uuid + ":1.0.0"))
        codeList.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
        codeList.appendChild(createTextNode(xmlDoc, nsr, "r:ID", codeValues.uuid))
        codeList.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
        let categorySchemeReference = xmlDoc.createElementNS(nsr, "r:CategorySchemeReference")
        categorySchemeReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
        categorySchemeReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", codeValues.categorySchemeUuid))
        categorySchemeReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
        categorySchemeReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "CategoryScheme"))
        codeList.appendChild(categorySchemeReference)
        for(const codeValue of codeValues.codeValues){
            let code = xmlDoc.createElementNS(nsl, "l:Code")
            code.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + codeValue.uuid + ":1.0.0"))
            code.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            code.appendChild(createTextNode(xmlDoc, nsr, "r:ID", codeValue.uuid))
            code.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            let categoryReference = xmlDoc.createElementNS(nsr, "r:CategoryReference")
            categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", codeValue.categoryUuid))
            categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "Category"))
            code.appendChild(categoryReference)
            code.appendChild(createTextNode(xmlDoc, nsr, "r:Value", codeValue.value))
            codeList.appendChild(code)
        }
        codeListFragment.appendChild(codeList)
        fragmentInstance.appendChild(codeListFragment)
    }

    for(const codeValues of input.associatedQuestionnaire.items){
        let categorySchemeFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
        let categoryScheme = xmlDoc.createElementNS(nsl, "l:CategoryScheme")
        categoryScheme.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + codeValues.categorySchemeUuid + ":1.0.0"))
        categoryScheme.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
        categoryScheme.appendChild(createTextNode(xmlDoc, nsr, "r:ID", codeValues.categorySchemeUuid))
        categoryScheme.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
        for(const codeValue of codeValues.codeValues){
            let categoryReference = xmlDoc.createElementNS(nsr, "r:CategoryReference")
            categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", codeValue.categoryUuid))
            categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "Category"))
            categoryScheme.appendChild(categoryReference)
        }
        categorySchemeFragment.appendChild(categoryScheme)
        fragmentInstance.appendChild(categorySchemeFragment)
        for(const codeValue of codeValues.codeValues){
            let categoryFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
            let category = xmlDoc.createElementNS(nsl, "l:Category")
            category.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + codeValue.categoryUuid + ":1.0.0"))
            category.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            category.appendChild(createTextNode(xmlDoc, nsr, "r:ID", codeValue.categoryUuid))
            category.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            let categoryLabel = xmlDoc.createElementNS(nsr, "r:Label")
            let categoryLabelContent = xmlDoc.createElementNS(nsr, "r:Content")
            categoryLabelContent.appendChild(xmlDoc.createTextNode(codeValue.label ?? ""))
            categoryLabel.appendChild(categoryLabelContent)
            category.appendChild(categoryLabel)
            categoryFragment.appendChild(category)
            fragmentInstance.appendChild(categoryFragment)
        }
    }

    for(const codeValues of input.associatedQuestionnaire.answers){
        let codeListFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
        let codeList = xmlDoc.createElementNS(nsl, "l:CodeList")
        codeList.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + codeValues.uuid + ":1.0.0"))
        codeList.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
        codeList.appendChild(createTextNode(xmlDoc, nsr, "r:ID", codeValues.uuid))
        codeList.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
        let categorySchemeReference = xmlDoc.createElementNS(nsr, "r:CategorySchemeReference")
        categorySchemeReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
        categorySchemeReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", codeValues.categorySchemeUuid))
        categorySchemeReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
        categorySchemeReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "CategoryScheme"))
        codeList.appendChild(categorySchemeReference)
        for(const codeValue of codeValues.codeValues){
            let code = xmlDoc.createElementNS(nsl, "l:Code")
            code.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + codeValue.uuid + ":1.0.0"))
            code.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            code.appendChild(createTextNode(xmlDoc, nsr, "r:ID", codeValue.uuid))
            code.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            let categoryReference = xmlDoc.createElementNS(nsr, "r:CategoryReference")
            categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", codeValue.categoryUuid))
            categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "Category"))
            code.appendChild(categoryReference)
            code.appendChild(createTextNode(xmlDoc, nsr, "r:Value", codeValue.value))
            codeList.appendChild(code)
        }
        codeListFragment.appendChild(codeList)
        fragmentInstance.appendChild(codeListFragment)
    }

    for(const codeValues of input.associatedQuestionnaire.answers){
        let categorySchemeFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
        let categoryScheme = xmlDoc.createElementNS(nsl, "l:CategoryScheme")
        categoryScheme.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + codeValues.categorySchemeUuid + ":1.0.0"))
        categoryScheme.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
        categoryScheme.appendChild(createTextNode(xmlDoc, nsr, "r:ID", codeValues.categorySchemeUuid))
        categoryScheme.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
        for(const codeValue of codeValues.codeValues){
            let categoryReference = xmlDoc.createElementNS(nsr, "r:CategoryReference")
            categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", codeValue.categoryUuid))
            categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            categoryReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "Category"))
            categoryScheme.appendChild(categoryReference)
        }
        categorySchemeFragment.appendChild(categoryScheme)
        fragmentInstance.appendChild(categorySchemeFragment)
        for(const codeValue of codeValues.codeValues){
            let categoryFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
            let category = xmlDoc.createElementNS(nsl, "l:Category")
            category.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + codeValue.categoryUuid + ":1.0.0"))
            category.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            category.appendChild(createTextNode(xmlDoc, nsr, "r:ID", codeValue.categoryUuid))
            category.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            let categoryLabel = xmlDoc.createElementNS(nsr, "r:Label")
            let categoryLabelContent = xmlDoc.createElementNS(nsr, "r:Content")
            categoryLabelContent.appendChild(xmlDoc.createTextNode(codeValue.label ?? ""))
            categoryLabel.appendChild(categoryLabelContent)
            category.appendChild(categoryLabel)
            categoryFragment.appendChild(category)
            fragmentInstance.appendChild(categoryFragment)
        }
    }

    if(input.associatedQuestionnaire.interviewerInstructions) {
        let iisFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
        let iis = xmlDoc.createElementNS(nsd, "d:InterviewerInstructionScheme")
        iis.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + input.associatedQuestionnaire.intervInstrSchemeUuid + ":1.0.0"))
        iis.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
        iis.appendChild(createTextNode(xmlDoc, nsr, "r:ID", input.associatedQuestionnaire.intervInstrSchemeUuid ?? ""))
        iis.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
        let label = xmlDoc.createElementNS(nsr, "r:Label")
        let labelContent = xmlDoc.createElementNS(nsr, "r:Content")
        labelContent.appendChild(xmlDoc.createTextNode('target audience - Interviewer'))
        label.appendChild(labelContent)
        iis.appendChild(label)
        for(const instruction of input.associatedQuestionnaire.interviewerInstructions){
            let instructionReference = xmlDoc.createElementNS(nsd, "d:InstructionReference")
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", instruction.uuid))
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "Instruction"))
            iis.appendChild(instructionReference)
        }
        iisFragment.appendChild(iis)
        fragmentInstance.appendChild(iisFragment)

        for(const instruction of input.associatedQuestionnaire.interviewerInstructions){
            let iiFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
            let ii = xmlDoc.createElementNS(nsd, "d:Instruction")
            ii.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + instruction.uuid + ":1.0.0"))
            ii.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            ii.appendChild(createTextNode(xmlDoc, nsr, "r:ID", instruction.uuid))
            ii.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            let instructionText = xmlDoc.createElementNS(nsd, "d:InstructionText")
            let literalText = xmlDoc.createElementNS(nsd, "d:LiteralText")
            literalText.appendChild(createTextNode(xmlDoc, nsd, "d:Text", instruction.instructionText ?? ""))
            instructionText.appendChild(literalText)
            ii.appendChild(instructionText)
            iiFragment.appendChild(ii)
            fragmentInstance.appendChild(iiFragment)
        }
    }

    if(input.associatedQuestionnaire.respondentInstructions) {
        let risFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
        let ris = xmlDoc.createElementNS(nsd, "d:InterviewerInstructionScheme")
        ris.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + input.associatedQuestionnaire.respInstrSchemeUuid + ":1.0.0"))
        ris.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
        ris.appendChild(createTextNode(xmlDoc, nsr, "r:ID", input.associatedQuestionnaire.respInstrSchemeUuid ?? ""))
        ris.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
        let label = xmlDoc.createElementNS(nsr, "r:Label")
        let labelContent = xmlDoc.createElementNS(nsr, "r:Content")
        labelContent.appendChild(xmlDoc.createTextNode('target audience - Respondent'))
        label.appendChild(labelContent)
        ris.appendChild(label)
        for(const instruction of input.associatedQuestionnaire.respondentInstructions){
            let instructionReference = xmlDoc.createElementNS(nsd, "d:InstructionReference")
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", instruction.uuid))
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "Instruction"))
            ris.appendChild(instructionReference)
        }
        risFragment.appendChild(ris)
        fragmentInstance.appendChild(risFragment)

        for(const instruction of input.associatedQuestionnaire.respondentInstructions){
            let riFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
            let ri = xmlDoc.createElementNS(nsd, "d:Instruction")
            ri.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + instruction.uuid + ":1.0.0"))
            ri.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            ri.appendChild(createTextNode(xmlDoc, nsr, "r:ID", instruction.uuid))
            ri.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            let instructionText = xmlDoc.createElementNS(nsd, "d:InstructionText")
            let literalText = xmlDoc.createElementNS(nsd, "d:LiteralText")
            literalText.appendChild(createTextNode(xmlDoc, nsd, "d:Text", instruction.instructionText ?? ""))
            instructionText.appendChild(literalText)
            ri.appendChild(instructionText)
            riFragment.appendChild(ri)
            fragmentInstance.appendChild(riFragment)
        }
    }

    if(input.associatedQuestionnaire.programmingInstructions) {
        let pisFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
        let pis = xmlDoc.createElementNS(nsd, "d:InterviewerInstructionScheme")
        pis.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + input.associatedQuestionnaire.progInstrSchemeUuid + ":1.0.0"))
        pis.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
        pis.appendChild(createTextNode(xmlDoc, nsr, "r:ID", input.associatedQuestionnaire.progInstrSchemeUuid ?? ""))
        pis.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
        let label = xmlDoc.createElementNS(nsr, "r:Label")
        let labelContent = xmlDoc.createElementNS(nsr, "r:Content")
        labelContent.appendChild(xmlDoc.createTextNode('target audience - Programming'))
        label.appendChild(labelContent)
        pis.appendChild(label)
        for(const instruction of input.associatedQuestionnaire.programmingInstructions){
            let instructionReference = xmlDoc.createElementNS(nsd, "d:InstructionReference")
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:ID", instruction.uuid))
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            instructionReference.appendChild(createTextNode(xmlDoc, nsr, "r:TypeOfObject", "Instruction"))
            pis.appendChild(instructionReference)
        }
        pisFragment.appendChild(pis)
        fragmentInstance.appendChild(pisFragment)

        for(const instruction of input.associatedQuestionnaire.programmingInstructions){
            let piFragment = xmlDoc.createElementNS(nsddi, "ddi:Fragment")
            let pi = xmlDoc.createElementNS(nsd, "d:Instruction")
            pi.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:int.example:" + instruction.uuid + ":1.0.0"))
            pi.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
            pi.appendChild(createTextNode(xmlDoc, nsr, "r:ID", instruction.uuid))
            pi.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
            let instructionText = xmlDoc.createElementNS(nsd, "d:InstructionText")
            let literalText = xmlDoc.createElementNS(nsd, "d:LiteralText")
            literalText.appendChild(createTextNode(xmlDoc, nsd, "d:Text", instruction.instructionText ?? ""))
            instructionText.appendChild(literalText)
            pi.appendChild(instructionText)
            piFragment.appendChild(pi)
            fragmentInstance.appendChild(piFragment)
        }
    }

    // adds URN, Agency, ID and Version to an identifiable or versionable element
    function identify(element: Element, uuid: string = window.crypto.randomUUID()): Element {
        element.appendChild(createTextNode(xmlDoc, nsr, "r:URN", "urn:ddi:" + agency + ":" + uuid + ":1.0.0"))
        element.appendChild(createTextNode(xmlDoc, nsr, "r:Agency", agency))
        element.appendChild(createTextNode(xmlDoc, nsr, "r:ID", uuid))
        element.appendChild(createTextNode(xmlDoc, nsr, "r:Version", "1.0.0"))
        return element
    }

    // creates a CodeValueType element, that references a DDI controlled vocabulary if the value is part of it
    function createCodeValue(ns: string, name: string, value: string, vocabulary: { id: string, version: string }, terms: string[]): Element {
        const element = createTextNode(xmlDoc, ns, name, value)
        if (terms.includes(value)) {
            element.setAttribute("controlledVocabularyID", vocabulary.id)
            element.setAttribute("controlledVocabularyAgencyName", "DDI Alliance")
            element.setAttribute("controlledVocabularyVersionID", vocabulary.version)
        }
        return element
    }

    function createBibliographicName(name: string, elementName: string, affiliation: string): Element {
        const element = xmlDoc.createElementNS(nsr, elementName)
        if (affiliation.trim()) {
            element.setAttribute("affiliation", affiliation.trim())
        }
        element.appendChild(createTextNode(xmlDoc, nsr, "r:String", name.trim()))
        return element
    }

    function createCitation(): Element {
        const study = input.studyInformation
        const citation = xmlDoc.createElementNS(nsr, "r:Citation")
        const title = xmlDoc.createElementNS(nsr, "r:Title")
        title.appendChild(createTextNode(xmlDoc, nsr, "r:String", input.studyName ?? ""))
        citation.appendChild(title)
        for (const [titleType, elementName] of [["Subtitle", "r:SubTitle"], ["AlternativeTitle", "r:AlternateTitle"]] as [string, string][]) {
            for (const altTitle of study.alternativeTitles.filter(t => t.type == titleType && t.title.trim())) {
                const element = xmlDoc.createElementNS(nsr, elementName)
                element.appendChild(createTextNode(xmlDoc, nsr, "r:String", altTitle.title.trim()))
                citation.appendChild(element)
            }
        }
        for (const person of study.principalInvestigators.filter(p => p.name.trim())) {
            const creator = xmlDoc.createElementNS(nsr, "r:Creator")
            creator.appendChild(createBibliographicName(person.name, "r:CreatorName", person.institution))
            citation.appendChild(creator)
        }
        for (const name of filled(study.publishers)) {
            const publisher = xmlDoc.createElementNS(nsr, "r:Publisher")
            publisher.appendChild(createBibliographicName(name, "r:PublisherName", ""))
            citation.appendChild(publisher)
        }
        for (const person of study.contributors.filter(p => p.name.trim())) {
            const contributor = xmlDoc.createElementNS(nsr, "r:Contributor")
            contributor.appendChild(createBibliographicName(person.name, "r:ContributorName", person.institution))
            if (person.role) {
                contributor.appendChild(createCodeValue(nsr, "r:ContributorRole", person.role, DdiVocabularies.contributorRole, ContributorRoles))
            }
            citation.appendChild(contributor)
        }
        if (study.publicationYear) {
            const publicationDate = xmlDoc.createElementNS(nsr, "r:PublicationDate")
            publicationDate.appendChild(createTextNode(xmlDoc, nsr, "r:SimpleDate", String(study.publicationYear)))
            citation.appendChild(publicationDate)
        }
        return citation
    }

    function createCoverage(): Element | null {
        const study = input.studyInformation
        const subjects = filled(study.subjects)
        const keywords = filled(study.topicKeywords)
        const thesozKeywords = filled(study.thesozKeywords)
        const countries = filled(study.countries)
        if (subjects.length + keywords.length + thesozKeywords.length + countries.length == 0) {
            return null
        }
        const coverage = xmlDoc.createElementNS(nsr, "r:Coverage")
        if (subjects.length + keywords.length + thesozKeywords.length > 0) {
            const topicalCoverage = identify(xmlDoc.createElementNS(nsr, "r:TopicalCoverage"))
            for (const subject of subjects) {
                topicalCoverage.appendChild(createTextNode(xmlDoc, nsr, "r:Subject", subject))
            }
            for (const keyword of keywords) {
                topicalCoverage.appendChild(createTextNode(xmlDoc, nsr, "r:Keyword", keyword))
            }
            for (const keyword of thesozKeywords) {
                const element = createTextNode(xmlDoc, nsr, "r:Keyword", keyword)
                element.setAttribute("controlledVocabularyName", "TheSoz")
                topicalCoverage.appendChild(element)
            }
            coverage.appendChild(topicalCoverage)
        }
        if (countries.length > 0) {
            const spatialCoverage = identify(xmlDoc.createElementNS(nsr, "r:SpatialCoverage"))
            for (const country of countries) {
                spatialCoverage.appendChild(createTextNode(xmlDoc, nsr, "r:CountryCode", country))
            }
            coverage.appendChild(spatialCoverage)
        }
        return coverage
    }

    function createMethodology(): Element | null {
        const study = input.studyInformation
        const timeMethods = filled(study.timeMethods)
        const samplingProcedures = filled(study.samplingProcedures)
        if (timeMethods.length + samplingProcedures.length == 0) {
            return null
        }
        const methodology = identify(xmlDoc.createElementNS(nsd, "d:Methodology"))
        for (const value of timeMethods) {
            const timeMethod = identify(xmlDoc.createElementNS(nsd, "d:TimeMethod"))
            timeMethod.appendChild(createCodeValue(nsd, "d:TypeOfTimeMethod", value, DdiVocabularies.timeMethod, TimeMethods))
            methodology.appendChild(timeMethod)
        }
        for (const value of samplingProcedures) {
            const samplingProcedure = identify(xmlDoc.createElementNS(nsd, "d:SamplingProcedure"))
            samplingProcedure.appendChild(createCodeValue(nsd, "d:TypeOfSamplingProcedure", value, DdiVocabularies.samplingProcedure, SamplingProcedures))
            methodology.appendChild(samplingProcedure)
        }
        return methodology
    }

    // one collection event per collection period, the modes of collection are added to each event
    function createCollectionEvents(): Element[] {
        const study = input.studyInformation
        const modes = filled(study.collectionModes)
        const periods = study.collectionPeriods.filter(p => p.start.trim() || p.end.trim())
        const events: Element[] = []
        for (const period of (periods.length > 0 ? periods : (modes.length > 0 ? [null] : []))) {
            const collectionEvent = identify(xmlDoc.createElementNS(nsd, "d:CollectionEvent"))
            if (period) {
                const collectionDate = xmlDoc.createElementNS(nsd, "d:DataCollectionDate")
                if (period.start.trim() && period.end.trim()) {
                    collectionDate.appendChild(createTextNode(xmlDoc, nsr, "r:StartDate", period.start.trim()))
                    collectionDate.appendChild(createTextNode(xmlDoc, nsr, "r:EndDate", period.end.trim()))
                } else {
                    collectionDate.appendChild(createTextNode(xmlDoc, nsr, "r:SimpleDate", (period.start || period.end).trim()))
                }
                collectionEvent.appendChild(collectionDate)
            }
            for (const value of modes) {
                const modeOfCollection = identify(xmlDoc.createElementNS(nsd, "d:ModeOfCollection"))
                modeOfCollection.appendChild(createCodeValue(nsd, "d:TypeOfModeOfCollection", value, DdiVocabularies.modeOfCollection, CollectionModes))
                collectionEvent.appendChild(modeOfCollection)
            }
            events.push(collectionEvent)
        }
        return events
    }

    const prolog = '<?xml version="1.0" encoding="UTF-8"?>'
    const xmlString = new XMLSerializer().serializeToString(xmlDoc)
    return prolog + "\n" + formatXml(xmlString)
}

export { toDdiLXml }
