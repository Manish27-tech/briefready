import type { Brief, Finding, Question } from './types'
import { SECTIONS, STATUS_LABEL, SECTION_BY_ID } from './types'

function dateLabel(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return 'Today'
  }
}

export function formatBrief(brief: Brief, questions: Question[]): string {
  const lines: string[] = []
  lines.push('BRIEFREADY — WORKING BRIEF')
  lines.push(brief.title)
  lines.push(`Prepared from the client's request · ${dateLabel(brief.createdAt)}`)
  lines.push('')
  lines.push('STATUS KEY')
  lines.push('Confirmed = exact words in the request. Unclear = vague or incomplete. Missing = not mentioned.')
  lines.push('')

  for (const section of SECTIONS) {
    const findings = brief.findings.filter((finding) => finding.section === section.id)
    if (findings.length === 0) continue
    lines.push(section.title.toUpperCase())
    for (const finding of findings) {
      lines.push(`- ${finding.label} — ${STATUS_LABEL[finding.status]}`)
      lines.push(`  ${finding.value}`)
      if (finding.quote) {
        lines.push(`  Evidence: "${finding.quote}"`)
      } else {
        lines.push('  Evidence: no matching quote in the request.')
      }
      if (finding.source === 'human') {
        lines.push('  Source: confirmed by the team in this workspace.')
      }
      lines.push('')
    }
  }

  const checklist = brief.findings.filter((finding) => finding.checklist)
  if (checklist.length > 0) {
    lines.push('DELIVERABLES CHECKLIST')
    for (const item of checklist) {
      lines.push(`${item.checked ? '[x]' : '[ ]'} ${item.checklistLabel ?? item.label}${item.status === 'unclear' ? ' (unclear)' : ''}`)
    }
    lines.push('')
  }

  if (questions.length > 0) {
    lines.push('QUESTIONS TO SEND')
    questions.forEach((question, index) => {
      lines.push(`${index + 1}. [${question.priority.toUpperCase()}] ${question.text}`)
      lines.push(`   Why: ${question.why}`)
    })
    lines.push('')
  }

  lines.push('ORIGINAL REQUEST')
  lines.push(brief.raw.trim())
  lines.push('')
  lines.push('Generated with BriefReady. Every Confirmed line above is tied to the client’s words.')
  return lines.join('\n')
}

export function formatQuestions(brief: Brief, questions: Question[]): string {
  const lines: string[] = []
  lines.push('BRIEFREADY — QUESTIONS FOR THE CLIENT')
  lines.push(brief.title)
  lines.push('')
  if (questions.length === 0) {
    lines.push('No open questions. The request has enough detail to start.')
    return lines.join('\n')
  }
  questions.forEach((question, index) => {
    lines.push(`${index + 1}. [${question.priority.toUpperCase()}] ${question.text}`)
    lines.push(`   Why it matters: ${question.why}`)
    lines.push(`   Brief area: ${SECTION_BY_ID[question.section].title}`)
    lines.push('')
  })
  return lines.join('\n')
}

export function findingById(brief: Brief, id: string): Finding | undefined {
  return brief.findings.find((finding) => finding.id === id)
}

export function dateLabelFor(iso: string): string {
  return dateLabel(iso)
}
