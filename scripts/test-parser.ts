import { parseBrief, getQuestions } from '../src/lib/parser'
import { SAMPLES } from '../src/lib/samples'

for (const sample of SAMPLES) {
  const brief = parseBrief(sample.text)
  console.log('\n===', sample.label, '===')
  console.log('title:', brief.title)
  console.log('stats:', brief.stats)
  console.log('vague:', brief.vagueTerms.join(', '))
  for (const finding of brief.findings) {
    console.log(
      `- [${finding.status}] ${finding.section}/${finding.label}: ${finding.value} | quote: ${finding.quote || '(none)'}`,
    )
  }
  console.log(
    'questions:',
    getQuestions(brief.findings).map((question) => `[${question.priority}] ${question.text}`),
  )
}
