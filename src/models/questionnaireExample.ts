import { CodeValue } from './CodeValue.ts';
import { CodeList, Question, Questionnaire } from './Questionnaire.ts';

export const questionnaireExample: Questionnaire = new Questionnaire({
	"intervInstrSchemeUuid": "iis123",
	"respInstrSchemeUuid": "ris123",
	"progInstrSchemeUuid": "pis123",
	"questionSchemeUuid": "qs123",
    "interviewerInstructions": [
	    {
		    "uuid": "ii123",
		    "instructionText": "please show card A"
		},
		{
		    "uuid": "ii124",
		    "instructionText": "please show card B"
		},
		{
		    "uuid": "ii125",
		    "instructionText": "please show card C"
		}
    ],
    "respondentInstructions": [
	    {
		    "uuid": "ri123",
		    "instructionText": "We keep your answers confidential."
		}
    ],
    "programmingInstructions": [
	    {
		    "uuid": "pi123",
		    "instructionText": "if 0 forward to Qlicense"
		}
    ],
    "questions": [
        new Question({
    	    "uuid": "q123",
    	    "answerType": "numeric",
			"multipleItems": false,
			"multipleAnswers": false,
    		"questionName": "Qage",
			"concept": "Age",
        	"questionText": "How old are you?",
			"answerLabel": "years"
    	}),
		new Question({
    	    "uuid": "q124",
    	    "answerType": "coded",
			"multipleItems": false,
			"multipleAnswers": false,
    		"questionName": "Qcar",
			"concept": "car owned",
        	"questionText": "Do you own a car?",
    		"interviewerInstructionReference": "ii123",
    		"programmingInstructionReference": "pi123",
    		"answerCodesReference": "a123"
    	}),
		new Question({
    	    "uuid": "q126",
    	    "answerType": "coded",
			"multipleItems": false,
			"multipleAnswers": false,
    		"questionName": "Qcarcolor",
			"concept": "car owned",
        	"questionText": "Which color is your car?",
    		"interviewerInstructionReference": "ii124",
    		"answerCodesReference": "a124"
    	}),
		new Question({
			"uuid": "q125",
			"answerType": "coded",
			"multipleItems": false,
			"multipleAnswers": false,
			"questionName": "Qformercar",
			"concept": "car owned",
			"questionText": "Did you ever own a different car?",
			"interviewerInstructionReference": "ii123",
			"programmingInstructionReference": "pi123",
			"answerCodesReference": "a123"
		}),
		new Question({
    	    "uuid": "q127",
    	    "answerType": "coded",
			"multipleItems": true,
			"multipleAnswers": false,
    		"questionName": "Qcarbrand",
			"concept": "car owned",
        	"questionText": "Which brands were your cars of?",
    		"interviewerInstructionReference": "ii123",
			"itemCodesReference": "i123",
    		"answerCodesReference": "a123"
    	}),
		new Question({
    	    "uuid": "q128",
    	    "answerType": "coded",
			"multipleItems": false,
			"multipleAnswers": true,
    		"questionName": "Qformercarcolor",
			"concept": "Alter",
        	"questionText": "Of whiche color were your previous cars?",
    		"interviewerInstructionReference": "ii124",
    		"answerCodesReference": "a124"
    	}),
		new Question({
    	    "uuid": "q129",
    	    "answerType": "coded",
			"multipleItems": false,
			"multipleAnswers": false,
    		"questionName": "Qlicense",
			"concept": "driving license",
        	"questionText": "Did you ever drive without owning a valid license?",
    		"interviewerInstructionReference": "ii125",
    		"respondentInstructionReference": "ri123",
    		"answerCodesReference": "a125"
    	})
    ],
    "items": [
	    new CodeList({
			"uuid": "i123",
			"name": "Brands",
			"codeValues": [
			    new CodeValue({
        			"uuid": "e123",
		    		"value": "A",
		    		"label": "Audi"
				}),
				new CodeValue({
        			"uuid": "e124",
		    		"value": "B",
		    		"label": "BMW"
				}),
				new CodeValue({
        			"uuid": "e125",
		    		"value": "C",
				    "label": "Mercedes"
				}),
				new CodeValue({
        			"uuid": "e126",
		    		"value": "D",
		    		"label": "Porsche"
				}),
				new CodeValue({
        			"uuid": "e127",
		    		"value": "E",
		    		"label": "Volkswagen"
				})
			]
		})
    ],
    "answers": [
	    new CodeList({
			"uuid": "a123",
			"name": "Dichotom",
			"codeValues": [
				new CodeValue({
        			"uuid": "e223",
				    "value": "0",
				    "label": "no"
			    }),
				new CodeValue({
        			"uuid": "e224",
				    "value": "1",
				    "label": "yes"
			    })
			]
		}),
		new CodeList({
			"uuid": "a124",
			"name": "colors",
			"codeValues": [
				new CodeValue({
        			"uuid": "e323",
				    "value": "1",
				    "label": "red"
			    }),
				new CodeValue({
        			"uuid": "e324",
				    "value": "2",
				    "label": "green"
			    }),
				new CodeValue({
        			"uuid": "e325",
				    "value": "3",
				    "label": "black"
			    }),
				new CodeValue({
        			"uuid": "e326",
				    "value": "4",
				    "label": "silver"
			    }),
				new CodeValue({
        			"uuid": "e327",
				    "value": "5",
				    "label": "white"
			    }),
				new CodeValue({
        			"uuid": "e328",
				    "value": "6",
				    "label": "misc."
			    })
			]
		}),
	    new CodeList({
			"uuid": "a125",
			"name": "Dichtom + 2 Missings",
			"codeValues": [
				new CodeValue({
        			"uuid": "e423",
				    "value": "0",
				    "label": "no"
			    }),
				new CodeValue({
        			"uuid": "e424",
				    "value": "1",
				    "label": "yes"
			    }),
				new CodeValue({
        			"uuid": "e425",
				    "value": "99",
				    "label": "don't know",
					"isMissingValue": true
			    }),
				new CodeValue({
        			"uuid": "e426",
				    "value": "98",
				    "label": "no answer",
					"isMissingValue": true
			    })
			]
		})
    ]
});
export const questionnaireEmpty: Questionnaire = new Questionnaire({
	"intervInstrSchemeUuid": "iis123",
	"respInstrSchemeUuid": "ris123",
	"progInstrSchemeUuid": "pis123",
	"questionSchemeUuid": "qs123",
    "interviewerInstructions": [
    ],
    "respondentInstructions": [
    ],
    "programmingInstructions": [
    ],
    "questions": [
		new Question({
    	    "uuid": "q123",
    	    "answerType": "coded",
			"multipleItems": false,
			"multipleAnswers": false,
    		"questionName": "Q1",
			"concept": "",
        	"questionText": "",
    		"answerCodesReference": "a123"
    	}),
    ],
    "items": [
    ],
    "answers": [
	    new CodeList({
			"uuid": "a123",
			"name": "Dichotom",
			"codeValues": [
				new CodeValue({
        			"uuid": "e223",
				    "value": "0",
				    "label": "no"
			    }),
				new CodeValue({
        			"uuid": "e224",
				    "value": "1",
				    "label": "yes"
			    })
			]
		})
    ]
});
