<script setup>
import { ref } from 'vue'
import QuestionRow from './QuestionRow.vue'
import { parseLss, applyImportedQuestionnaire } from '../../modules/importers/limesurvey-lss-importer.ts'

const props = defineProps({
	questionnaire: { type: Object, required: true }
})
defineEmits(['manage-answer-sets'])

const lssInput = ref(null)
const importMessage = ref(null)

async function importLss(event) {
	const file = event.target.files[0]
	event.target.value = '' // allow selecting the same file again
	if (!file) return
	try {
		const result = parseLss(await file.text())
		if (props.questionnaire.questions.length > 0
			&& !window.confirm(`Replace the current ${props.questionnaire.questions.length} question(s) with the ${result.questionnaire.questions.length} question(s) from "${file.name}"?`)) {
			return
		}
		applyImportedQuestionnaire(props.questionnaire, result.questionnaire)
		const lang = result.languages.length > 1 ? ` (language: ${result.language})` : ''
		importMessage.value = {
			type: result.warnings.length ? 'warning' : 'success',
			text: `Imported ${result.questionnaire.questions.length} question(s) from "${file.name}"${lang}.`,
			details: result.warnings
		}
	} catch (e) {
		console.error(e)
		importMessage.value = { type: 'danger', text: `Could not import "${file.name}": ${e.message}`, details: [] }
	}
}
</script>
<template>
	<section id="questions">
		<div class="d-flex flex-wrap align-items-center gap-2 py-2">
			<button @click="lssInput.click()" type="button" class="btn btn-outline-secondary"
					title="Import a LimeSurvey survey structure file (.lss)">📥 import LimeSurvey (.lss)
			</button>
			<input ref="lssInput" type="file" accept=".lss,.xml" @change="importLss" style="display: none;">
		</div>
		<div v-if="importMessage" :class="'alert-' + importMessage.type" class="alert alert-dismissible py-2" role="status">
			{{ importMessage.text }}
			<ul v-if="importMessage.details.length" class="mb-0 mt-1 small">
				<li v-for="detail in importMessage.details">{{ detail }}</li>
			</ul>
			<button type="button" class="btn-close" aria-label="Close" @click="importMessage = null"></button>
		</div>
		<div class="row g-2 g-md-1 align-items-end px-2 pb-2 editor-header d-none d-md-flex" aria-hidden="true">
			<div class="col-auto shrink"><span class="invisible">0</span></div>
			<div class="col-12 col-md-2"><span class="form-label mb-0">Nr</span></div>
			<div class="col-12 col-md"><span class="form-label mb-0">Question Name</span></div>
			<div class="col-12 col-md-auto editor-type-column"><span class="form-label mb-0">Type</span></div>
			<div class="col-6 col-md-auto"><span class="form-label mb-0">Details</span></div>
			<div class="col-6 col-md-auto"><span class="form-label mb-0">Delete</span></div>
		</div>
		<div class="d-flex flex-column gap-2 gap-md-1">
			<QuestionRow
				v-for="(question, index) in questionnaire.questions"
				:key="question.uuid"
				:question="question"
				:index="index"
				:questionnaire="questionnaire"
				@delete="questionnaire.questions = questionnaire.questions.filter(q => q.uuid !== question.uuid)"
				@manage-answer-sets="$emit('manage-answer-sets', $event)" />
			<button @click="questionnaire.addQuestion()" type="button"
					class="btn btn-outline-secondary">➕ add question
			</button>
		</div>
	</section>
</template>
