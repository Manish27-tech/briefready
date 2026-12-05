export type Status = 'confirmed' | 'unclear' | 'missing'
export type Priority = 'high' | 'medium' | 'low'
export type Source = 'request' | 'human'

export type SectionId =
  | 'project'
  | 'goal'
  | 'audience'
  | 'deliverables'
  | 'pages'
  | 'features'
  | 'content'
  | 'timeline'
  | 'budget'
  | 'done'
  | 'roles'
  | 'constraints'

export interface Section {
  id: SectionId
  title: string
  note: string
}

export interface Finding {
  id: string
  section: SectionId
  label: string
  value: string
  originalValue: string
  status: Status
  quote: string
  reason: string
  question: string
  priority: Priority
  weight: number
  source: Source
  quoteVerified: boolean
  checklist: boolean
  checklistLabel?: string
  checked: boolean
  edited: boolean
}

export interface BriefStats {
  confirmed: number
  unclear: number
  missing: number
  total: number
  debt: number
  verified: number
  human: number
}

export interface Brief {
  id: string
  createdAt: string
  raw: string
  title: string
  requestLabel: string
  findings: Finding[]
  stats: BriefStats
  vagueTerms: string[]
}

export interface Question {
  id: string
  text: string
  why: string
  priority: Priority
  section: SectionId
  label: string
}

export const SECTIONS: Section[] = [
  { id: 'project', title: 'Project', note: 'What is actually being made' },
  { id: 'goal', title: 'Goal', note: 'The outcome behind the request' },
  { id: 'audience', title: 'Audience', note: 'Who the work is for' },
  { id: 'deliverables', title: 'Deliverables', note: 'What the client receives' },
  { id: 'pages', title: 'Pages & scope', note: 'How large the build is' },
  { id: 'features', title: 'Features', note: 'What the product must do' },
  { id: 'content', title: 'Content & assets', note: 'Who supplies the raw material' },
  { id: 'timeline', title: 'Timeline', note: 'When it has to be live' },
  { id: 'budget', title: 'Budget', note: 'What the client has approved' },
  { id: 'done', title: 'Definition of done', note: 'How both sides know it is finished' },
  { id: 'roles', title: 'Roles', note: 'Who does what' },
  { id: 'constraints', title: 'Constraints', note: 'What cannot change' },
]

export const SECTION_BY_ID = Object.fromEntries(
  SECTIONS.map((section) => [section.id, section]),
) as Record<SectionId, Section>

export const STATUS_LABEL: Record<Status, string> = {
  confirmed: 'Confirmed',
  unclear: 'Unclear',
  missing: 'Missing',
}

export const PRIORITY_ORDER: Record<Priority, number> = {
  high: 3,
  medium: 2,
  low: 1,
}
