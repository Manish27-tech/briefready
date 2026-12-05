import { useEffect, useMemo, useRef, useState } from 'react'
import type { Brief, Finding, Priority, Status } from './lib/types'
import { SECTIONS, SECTION_BY_ID, STATUS_LABEL } from './lib/types'
import { getQuestions, humanResolve, parseBrief, recomputeStats } from './lib/parser'
import { SAMPLES } from './lib/samples'
import { dateLabelFor, formatBrief, formatQuestions } from './lib/format'

type View = 'input' | 'brief'
type CopyTarget = 'brief' | 'questions' | null
type IconName =
  | 'arrow-right'
  | 'arrow-left'
  | 'check'
  | 'copy'
  | 'download'
  | 'plus'
  | 'x'
  | 'quote'
  | 'lock'
  | 'spark'
  | 'file'
  | 'alert'
  | 'refresh'
  | 'chevron-down'

const STORAGE_KEY = 'briefready.round2.draft.v1'

function loadStoredBrief(): Brief | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return null
    const parsed = JSON.parse(stored) as Brief
    if (!parsed || !Array.isArray(parsed.findings) || typeof parsed.raw !== 'string') return null
    return parsed
  } catch {
    return null
  }
}

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }
  switch (name) {
    case 'arrow-right':
      return (
        <svg {...common}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      )
    case 'arrow-left':
      return (
        <svg {...common}>
          <path d="M19 12H5M11 18l-6-6 6-6" />
        </svg>
      )
    case 'check':
      return (
        <svg {...common}>
          <path d="M20 6 9 17l-5-5" />
        </svg>
      )
    case 'copy':
      return (
        <svg {...common}>
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15V5a2 2 0 0 1 2-2h10" />
        </svg>
      )
    case 'download':
      return (
        <svg {...common}>
          <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
        </svg>
      )
    case 'plus':
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      )
    case 'x':
      return (
        <svg {...common}>
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      )
    case 'quote':
      return (
        <svg {...common}>
          <path d="M7 7h4v4c0 3-1.4 5-4.5 6M13 7h4v4c0 3-1.4 5-4.5 6" />
        </svg>
      )
    case 'lock':
      return (
        <svg {...common}>
          <rect x="4" y="10" width="16" height="11" rx="2" />
          <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </svg>
      )
    case 'spark':
      return (
        <svg {...common}>
          <path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3ZM19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z" />
        </svg>
      )
    case 'file':
      return (
        <svg {...common}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
          <path d="M14 2v6h6M8 13h8M8 17h6" />
        </svg>
      )
    case 'alert':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v5M12 16h.01" />
        </svg>
      )
    case 'refresh':
      return (
        <svg {...common}>
          <path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" />
        </svg>
      )
    case 'chevron-down':
      return (
        <svg {...common}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      )
  }
}

function StatusPill({ status }: { status: Status }) {
  return (
    <span className={`status-pill ${status}`}>
      <span className="status-dot" />
      {STATUS_LABEL[status]}
    </span>
  )
}

function PriorityPill({ priority }: { priority: Priority }) {
  return <span className={`priority-pill ${priority}`}>{priority}</span>
}

function DebtMeter({ value }: { value: number }) {
  const tone = value < 35 ? 'low' : value < 65 ? 'medium' : 'high'
  const copy =
    tone === 'low'
      ? 'Low decision debt. The brief is close to sendable.'
      : tone === 'medium'
        ? 'Some decisions are still open. Ask before you estimate.'
        : 'High decision debt. Do not quote until the big gaps are closed.'
  return (
    <div className={`debt-card ${tone}`}>
      <div className="debt-top">
        <div>
          <div className="stat-kicker">Decision debt</div>
          <div className="debt-score">
            {value}
            <span>/100</span>
          </div>
        </div>
        <div className={`debt-badge ${tone}`}>{tone === 'low' ? 'ready' : tone === 'medium' ? 'watch' : 'blocked'}</div>
      </div>
      <div className="debt-track" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        <div className="debt-fill" style={{ width: `${Math.max(4, value)}%` }} />
      </div>
      <p>{copy}</p>
    </div>
  )
}

function highlightVague(text: string, terms: string[]) {
  if (terms.length === 0) return text
  const sorted = [...terms].sort((a, b) => b.length - a.length)
  const escaped = sorted.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const regex = new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi')
  const termSet = new Set(terms.map((term) => term.toLowerCase()))
  return text.split(regex).map((part, index) => {
    if (termSet.has(part.toLowerCase())) {
      return (
        <mark className="vague-mark" key={`${part}-${index}`}>
          {part}
        </mark>
      )
    }
    return <span key={`text-${index}`}>{part}</span>
  })
}

function FindingCard({
  finding,
  isResolving,
  note,
  onNote,
  onStartResolve,
  onCancelResolve,
  onResolve,
  onUpdate,
}: {
  finding: Finding
  isResolving: boolean
  note: string
  onNote: (value: string) => void
  onStartResolve: () => void
  onCancelResolve: () => void
  onResolve: () => void
  onUpdate: (value: string) => void
}) {
  const verified = finding.status === 'confirmed' && finding.source === 'request' && finding.quoteVerified
  return (
    <article className={`finding-card status-${finding.status}`}>
      <div className="finding-head">
        <div className="finding-name">
          <span className="finding-label">{finding.label}</span>
          <StatusPill status={finding.status} />
        </div>
        <div className="finding-flags">
          {finding.source === 'human' && <span className="micro-flag human">human confirmed</span>}
          {finding.edited && finding.source !== 'human' && <span className="micro-flag">edited</span>}
        </div>
      </div>

      <label className="finding-field">
        <span className="sr-only">Edit {finding.label}</span>
        <textarea
          value={finding.value}
          onChange={(event) => onUpdate(event.target.value)}
          rows={2}
          spellCheck
        />
      </label>

      <div className={`evidence-box ${finding.status}`}>
        <div className="evidence-top">
          <span className="evidence-label">
            <Icon name={finding.quote ? 'quote' : 'alert'} size={14} />
            {finding.quote ? (finding.source === 'human' ? 'Your confirmation' : 'Source quote') : 'No quote in the request'}
          </span>
          {verified && (
            <span className="evidence-verdict verified">
              <Icon name="check" size={12} /> quote verified
            </span>
          )}
          {finding.status === 'unclear' && <span className="evidence-verdict">needs detail</span>}
          {finding.status === 'missing' && <span className="evidence-verdict">no evidence</span>}
        </div>
        {finding.quote ? (
          <blockquote>
            {finding.source === 'human' ? finding.quote.replace(/^Human confirmation:\s*/i, '') : `“${finding.quote}”`}
          </blockquote>
        ) : (
          <p className="no-quote">Nothing in the original request supports this line yet.</p>
        )}
        <p className="finding-reason">{finding.reason}</p>
      </div>

      {finding.status !== 'confirmed' && (
        <div className="resolve-area">
          {isResolving ? (
            <div className="resolve-form">
              <label htmlFor={`resolve-${finding.id}`}>What did the client confirm?</label>
              <textarea
                id={`resolve-${finding.id}`}
                value={note}
                onChange={(event) => onNote(event.target.value)}
                rows={2}
                placeholder="Type the answer you received. It becomes a human-confirmed decision."
                autoFocus
              />
              <div className="resolve-actions">
                <button type="button" className="button button-small button-primary" onClick={onResolve} disabled={!note.trim()}>
                  <Icon name="check" size={14} /> Save confirmation
                </button>
                <button type="button" className="button button-small button-ghost" onClick={onCancelResolve}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button type="button" className="resolve-trigger" onClick={onStartResolve}>
              <Icon name="plus" size={14} /> Resolve with the client&rsquo;s answer
            </button>
          )}
        </div>
      )}
    </article>
  )
}

function Checklist({
  findings,
  onToggle,
}: {
  findings: Finding[]
  onToggle: (id: string) => void
}) {
  const items = findings.filter((finding) => finding.checklist)
  if (items.length === 0) return null
  const checked = items.filter((item) => item.checked).length
  return (
    <section className="panel checklist-panel">
      <div className="panel-heading">
        <div>
          <div className="eyebrow">Scope</div>
          <h2>Deliverables checklist</h2>
        </div>
        <span className="count-badge">
          {checked} / {items.length}
        </span>
      </div>
      <p className="panel-note">Tick what is actually agreed. An unchecked box is still an open scope decision.</p>
      <div className="checklist">
        {items.map((item) => (
          <label className={`check-item ${item.checked ? 'is-checked' : ''}`} key={item.id}>
            <input type="checkbox" checked={item.checked} onChange={() => onToggle(item.id)} />
            <span className="check-box" aria-hidden="true">
              {item.checked && <Icon name="check" size={12} />}
            </span>
            <span className="check-label">{item.checklistLabel ?? item.label}</span>
            {item.status === 'unclear' && <span className="check-flag">unclear</span>}
          </label>
        ))}
      </div>
    </section>
  )
}

function QuestionsPanel({
  questions,
  onCopy,
  copied,
}: {
  questions: ReturnType<typeof getQuestions>
  onCopy: () => void
  copied: boolean
}) {
  return (
    <section className="panel questions-panel" id="questions">
      <div className="panel-heading">
        <div>
          <div className="eyebrow">Next message</div>
          <h2>Questions to send</h2>
        </div>
        <button type="button" className="button button-small button-secondary" onClick={onCopy}>
          <Icon name={copied ? 'check' : 'copy'} size={14} />
          {copied ? 'Copied' : 'Copy questions'}
        </button>
      </div>
      <p className="panel-note">
        Ranked by what blocks a quote. Each one points to the line that made it necessary.
      </p>
      {questions.length === 0 ? (
        <div className="empty-questions">
          <Icon name="check" size={18} />
          <div>
            <strong>No open questions.</strong>
            <p>The request has enough detail to start. Confirm the brief with the client before you send a proposal.</p>
          </div>
        </div>
      ) : (
        <ol className="question-list">
          {questions.map((question, index) => (
            <li className="question-item" key={question.id}>
              <div className="question-index">{String(index + 1).padStart(2, '0')}</div>
              <div className="question-body">
                <div className="question-meta">
                  <PriorityPill priority={question.priority} />
                  <span>{SECTION_BY_ID[question.section].title}</span>
                </div>
                <p className="question-text">{question.text}</p>
                <p className="question-why">{question.why}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

function InputView({
  raw,
  setRaw,
  error,
  onBuild,
  onSample,
}: {
  raw: string
  setRaw: (value: string) => void
  error: string
  onBuild: () => void
  onSample: (text: string) => void
}) {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="pulse-dot" />
            Evidence-first intake
          </div>
          <h1>
            Turn a vague request into a brief you can <em>defend.</em>
          </h1>
          <p className="hero-lead">
            Paste the client&rsquo;s message. BriefReady separates what they actually said from what you would be
            guessing &mdash; then gives you the questions that close the gap.
          </p>
          <div className="hero-proof">
            <span>
              <Icon name="check" size={14} /> Verbatim quotes
            </span>
            <span>
              <Icon name="check" size={14} /> Editable brief
            </span>
            <span>
              <Icon name="check" size={14} /> No login
            </span>
          </div>
          <div className="hero-note">
            <Icon name="spark" size={16} />
            <p>
              Most intake tools summarise the message. This one refuses to turn a guess into a requirement.
            </p>
          </div>
        </div>

        <div className="request-card">
          <div className="request-card-head">
            <div>
              <div className="eyebrow">Start here</div>
              <h2>Paste the request</h2>
            </div>
            {raw.trim().length > 0 && (
              <button type="button" className="text-button" onClick={() => setRaw('')}>
                Clear
              </button>
            )}
          </div>
          <label className="sr-only" htmlFor="client-request">
            Client request
          </label>
          <textarea
            id="client-request"
            className="request-input"
            value={raw}
            onChange={(event) => setRaw(event.target.value)}
            placeholder="Paste the client's email, WhatsApp message, or marketplace brief here. The messier the better."
            rows={10}
          />
          <div className="request-input-foot">
            <span>{raw.length.toLocaleString()} characters</span>
            <span className="saved-local">
              <Icon name="lock" size={12} /> stays in this browser
            </span>
          </div>

          <div className="sample-block">
            <span className="sample-label">No request handy? Try one:</span>
            <div className="sample-chips">
              {SAMPLES.map((sample) => (
                <button
                  type="button"
                  className="sample-chip"
                  key={sample.id}
                  onClick={() => onSample(sample.text)}
                  title={sample.hint}
                >
                  {sample.label}
                  <Icon name="arrow-right" size={12} />
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="form-error" role="alert">
              <Icon name="alert" size={16} /> {error}
            </div>
          )}

          <button type="button" className="button button-primary button-wide" onClick={onBuild}>
            Build the brief <Icon name="arrow-right" size={18} />
          </button>
          <p className="privacy-line">
            <Icon name="lock" size={13} /> No account, no database, no client data on a server.
          </p>
        </div>
      </section>

      <section className="how-section" id="how">
        <div className="section-intro">
          <div className="section-intro-lead">
            <div className="eyebrow">How it works</div>
            <h2>Three checks before you write a proposal.</h2>
          </div>
          <p>
            The output is a working brief, not a prettier summary. Every confirmed line has a source, and every gap
            becomes a question you can actually send.
          </p>
        </div>
        <div className="how-grid">
          <div className="how-card">
            <div className="how-number">01</div>
            <h3>Find the claims</h3>
            <p>
              The request is read for deliverables, pages, features, content, dates, budget, approvals and constraints.
              No setup and no integrations.
            </p>
          </div>
          <div className="how-card">
            <div className="how-number">02</div>
            <h3>Check the quotes</h3>
            <p>
              A claim only becomes Confirmed if its exact words appear in the original text. Vague wording stays vague
              until somebody resolves it.
            </p>
          </div>
          <div className="how-card">
            <div className="how-number">03</div>
            <h3>Ask what blocks a quote</h3>
            <p>
              The questions are ranked by impact. Each one points back to the phrase that created it, so the client sees
              why it matters.
            </p>
          </div>
        </div>
      </section>

      <section className="mini-preview">
        <div className="mini-preview-copy">
          <div className="eyebrow">What you get</div>
          <h2>A brief that shows its work.</h2>
          <p>
            Confirmed facts, unclear wording and missing decisions are separated visually. You can edit every line,
            resolve a gap with the client&rsquo;s answer, then copy the whole brief or just the questions.
          </p>
          <div className="mini-preview-actions">
            <span>
              <Icon name="file" size={15} /> Editable brief
            </span>
            <span>
              <Icon name="copy" size={15} /> Copy &amp; download
            </span>
            <span>
              <Icon name="check" size={15} /> Source-linked
            </span>
          </div>
        </div>
        <div className="mini-brief" aria-hidden="true">
          <div className="mini-brief-top">
            <span>Working brief</span>
            <span className="mini-status confirmed">6 confirmed</span>
            <span className="mini-status unclear">3 unclear</span>
            <span className="mini-status missing">2 missing</span>
          </div>
          <div className="mini-row">
            <span className="mini-row-label">Page count</span>
            <span className="mini-row-value">A few pages</span>
            <span className="mini-row-status unclear">unclear</span>
          </div>
          <div className="mini-row">
            <span className="mini-row-label">Budget</span>
            <span className="mini-row-value">Flexible</span>
            <span className="mini-row-status unclear">unclear</span>
          </div>
          <div className="mini-row">
            <span className="mini-row-label">Copy</span>
            <span className="mini-row-value">Not mentioned</span>
            <span className="mini-row-status missing">missing</span>
          </div>
          <div className="mini-row">
            <span className="mini-row-label">Product photos</span>
            <span className="mini-row-value">Client has them</span>
            <span className="mini-row-status confirmed">confirmed</span>
          </div>
          <div className="mini-question">
            <span>Next question</span>
            <p>&ldquo;A few pages&rdquo; &mdash; how many exactly, and which ones?</p>
          </div>
        </div>
      </section>
    </>
  )
}

function BriefView({
  brief,
  copied,
  savedAt,
  onEditRequest,
  onNewRequest,
  onCopyBrief,
  onCopyQuestions,
  onDownload,
  onUpdateFinding,
  onToggleCheck,
  onResolveFinding,
}: {
  brief: Brief
  copied: CopyTarget
  savedAt: Date | null
  onEditRequest: () => void
  onNewRequest: () => void
  onCopyBrief: () => void
  onCopyQuestions: () => void
  onDownload: () => void
  onUpdateFinding: (id: string, value: string) => void
  onToggleCheck: (id: string) => void
  onResolveFinding: (id: string, note: string) => void
}) {
  const [resolvingId, setResolvingId] = useState<string | null>(null)
  const [resolveNote, setResolveNote] = useState('')
  const questions = useMemo(() => getQuestions(brief.findings), [brief.findings])
  const grouped = useMemo(
    () =>
      SECTIONS.map((section) => ({
        ...section,
        findings: brief.findings.filter((finding) => finding.section === section.id),
      })).filter((section) => section.findings.length > 0),
    [brief.findings],
  )

  const startResolve = (id: string) => {
    setResolvingId(id)
    setResolveNote('')
  }
  const cancelResolve = () => {
    setResolvingId(null)
    setResolveNote('')
  }
  const resolve = (id: string) => {
    if (!resolveNote.trim()) return
    onResolveFinding(id, resolveNote)
    setResolvingId(null)
    setResolveNote('')
  }

  return (
    <div className="brief-page">
      <div className="brief-header">
        <div className="brief-header-top">
          <button type="button" className="text-button" onClick={onEditRequest}>
            <Icon name="arrow-left" size={15} /> Edit request
          </button>
          <div className="brief-header-actions">
            <button type="button" className="button button-small button-secondary" onClick={onCopyQuestions}>
              <Icon name={copied === 'questions' ? 'check' : 'copy'} size={14} />
              {copied === 'questions' ? 'Questions copied' : 'Copy questions'}
            </button>
            <button type="button" className="button button-small button-secondary" onClick={onDownload}>
              <Icon name="download" size={14} /> Download
            </button>
            <button type="button" className="button button-small button-primary" onClick={onCopyBrief}>
              <Icon name={copied === 'brief' ? 'check' : 'copy'} size={14} />
              {copied === 'brief' ? 'Brief copied' : 'Copy brief'}
            </button>
          </div>
        </div>
        <div className="brief-title-row">
          <div>
            <div className="eyebrow">
              {brief.requestLabel} &middot; {dateLabelFor(brief.createdAt)}
            </div>
            <h1>{brief.title}</h1>
            <p className="brief-subline">
              {brief.stats.total} checks and {brief.stats.verified} quote-locked facts. Edit any line, resolve a gap,
              then copy the brief.
            </p>
          </div>
          <button type="button" className="text-button subtle" onClick={onNewRequest}>
            <Icon name="refresh" size={14} /> New request
          </button>
        </div>
        <div className="summary-row">
          <div className="stat-card confirmed">
            <div className="stat-kicker">Confirmed</div>
            <div className="stat-value">{brief.stats.confirmed}</div>
            <div className="stat-foot">exact quote found</div>
          </div>
          <div className="stat-card unclear">
            <div className="stat-kicker">Unclear</div>
            <div className="stat-value">{brief.stats.unclear}</div>
            <div className="stat-foot">vague or incomplete</div>
          </div>
          <div className="stat-card missing">
            <div className="stat-kicker">Missing</div>
            <div className="stat-value">{brief.stats.missing}</div>
            <div className="stat-foot">not mentioned</div>
          </div>
          <DebtMeter value={brief.stats.debt} />
        </div>
        <div className="save-line">
          <span className="save-dot" />
          {savedAt ? `Saved locally at ${savedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Local draft'}
          {brief.stats.human > 0 && <span className="human-count">{brief.stats.human} human-confirmed</span>}
        </div>
      </div>

      <div className="brief-grid">
        <aside className="source-panel">
          <div className="source-head">
            <div>
              <div className="eyebrow">Source</div>
              <h2>Original request</h2>
            </div>
            <span className="read-only">read-only</span>
          </div>
          <div className="source-text">{highlightVague(brief.raw, brief.vagueTerms)}</div>
          <div className="source-legend">
            <span>
              <span className="legend-mark vague" /> highlighted = vague language
            </span>
            <span>
              <span className="legend-mark quote" /> quoted = evidence
            </span>
          </div>
          <div className="source-note">
            <Icon name="quote" size={15} />
            <p>
              Every <b>Confirmed</b> line below points to a quote here. If it is not in this text, it is not confirmed.
            </p>
          </div>
          <button type="button" className="source-edit" onClick={onEditRequest}>
            <Icon name="arrow-left" size={14} /> Back to the request
          </button>
        </aside>

        <main className="brief-main">
          <Checklist findings={brief.findings} onToggle={onToggleCheck} />

          {grouped.map((section, sectionIndex) => (
            <section className="brief-section" key={section.id}>
              <div className="section-heading">
                <div className="section-heading-main">
                  <span className="section-number">{String(sectionIndex + 1).padStart(2, '0')}</span>
                  <h2>{section.title}</h2>
                </div>
                <p>{section.note}</p>
              </div>
              <div className="finding-list">
                {section.findings.map((finding) => (
                  <FindingCard
                    key={finding.id}
                    finding={finding}
                    isResolving={resolvingId === finding.id}
                    note={resolvingId === finding.id ? resolveNote : ''}
                    onNote={setResolveNote}
                    onStartResolve={() => startResolve(finding.id)}
                    onCancelResolve={cancelResolve}
                    onResolve={() => resolve(finding.id)}
                    onUpdate={(value) => onUpdateFinding(finding.id, value)}
                  />
                ))}
              </div>
            </section>
          ))}

          <QuestionsPanel questions={questions} onCopy={onCopyQuestions} copied={copied === 'questions'} />

          <div className="brief-footer-note">
            <Icon name="lock" size={14} />
            <span>
              This draft lives in your browser. No account, no database, no client data sent to a server.
            </span>
          </div>
        </main>
      </div>
    </div>
  )
}

export default function App() {
  const [boot] = useState(() => {
    const stored = loadStoredBrief()
    return { brief: stored, view: (stored ? 'brief' : 'input') as View }
  })
  const [brief, setBrief] = useState<Brief | null>(boot.brief)
  const [view, setView] = useState<View>(boot.view)
  const [raw, setRaw] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState<CopyTarget>(null)
  const [savedAt, setSavedAt] = useState<Date | null>(null)
  const copyTimer = useRef<number | null>(null)

  const questions = useMemo(() => (brief ? getQuestions(brief.findings) : []), [brief])

  useEffect(() => {
    if (brief) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(brief))
      setSavedAt(new Date())
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [brief])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [view, brief?.id])

  useEffect(() => {
    return () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current)
    }
  }, [])

  const buildFromText = (text: string) => {
    const value = text.trim()
    if (value.length < 24) {
      setError('Paste at least a couple of sentences so there is something to check.')
      return
    }
    const nextBrief = parseBrief(value)
    setBrief(nextBrief)
    setRaw(value)
    setError('')
    setView('brief')
  }

  const handleBuild = () => buildFromText(raw)

  const handleSample = (text: string) => {
    setRaw(text)
    buildFromText(text)
  }

  const updateFinding = (id: string, value: string) => {
    setBrief((current) => {
      if (!current) return current
      const findings = current.findings.map((finding) =>
        finding.id === id ? { ...finding, value, edited: true } : finding,
      )
      return { ...current, findings, stats: recomputeStats(findings) }
    })
  }

  const toggleCheck = (id: string) => {
    setBrief((current) => {
      if (!current) return current
      const findings = current.findings.map((finding) =>
        finding.id === id && finding.checklist ? { ...finding, checked: !finding.checked } : finding,
      )
      return { ...current, findings, stats: recomputeStats(findings) }
    })
  }

  const resolveFinding = (id: string, note: string) => {
    setBrief((current) => {
      if (!current) return current
      const findings = current.findings.map((finding) =>
        finding.id === id ? humanResolve(finding, note) : finding,
      )
      return { ...current, findings, stats: recomputeStats(findings) }
    })
  }

  const markCopied = (target: CopyTarget) => {
    setCopied(target)
    if (copyTimer.current) window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopied(null), 2400)
  }

  const copyText = async (text: string, target: CopyTarget) => {
    try {
      await navigator.clipboard.writeText(text)
      markCopied(target)
    } catch {
      const area = document.createElement('textarea')
      area.value = text
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      document.body.removeChild(area)
      markCopied(target)
    }
  }

  const handleCopyBrief = () => {
    if (!brief) return
    void copyText(formatBrief(brief, questions), 'brief')
  }

  const handleCopyQuestions = () => {
    if (!brief) return
    void copyText(formatQuestions(brief, questions), 'questions')
  }

  const handleDownload = () => {
    if (!brief) return
    const text = formatBrief(brief, questions)
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${brief.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-brief.md`
    document.body.appendChild(anchor)
    anchor.click()
    document.body.removeChild(anchor)
    URL.revokeObjectURL(url)
  }

  const handleEditRequest = () => {
    if (brief) setRaw(brief.raw)
    setBrief(null)
    setView('input')
  }

  const handleNewRequest = () => {
    setBrief(null)
    setRaw('')
    setError('')
    setView('input')
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button type="button" className="brand" onClick={handleNewRequest} aria-label="BriefReady home">
          <span className="brand-mark" aria-hidden="true">
            br
          </span>
          <span className="brand-name">BriefReady</span>
          <span className="brand-tag">Round 2 build</span>
        </button>
        <div className="topbar-actions">
          {view === 'input' ? (
            <>
              <a className="topbar-link" href="#how">
                How it works
              </a>
              <span className="topbar-pill">
                <Icon name="lock" size={12} /> local-first
              </span>
            </>
          ) : (
            <button type="button" className="button button-small button-secondary" onClick={handleNewRequest}>
              <Icon name="refresh" size={14} /> New request
            </button>
          )}
        </div>
      </header>

      <main className="page-wrap">
        {view === 'input' || !brief ? (
          <InputView raw={raw} setRaw={setRaw} error={error} onBuild={handleBuild} onSample={handleSample} />
        ) : (
          <BriefView
            brief={brief}
            copied={copied}
            savedAt={savedAt}
            onEditRequest={handleEditRequest}
            onNewRequest={handleNewRequest}
            onCopyBrief={handleCopyBrief}
            onCopyQuestions={handleCopyQuestions}
            onDownload={handleDownload}
            onUpdateFinding={updateFinding}
            onToggleCheck={toggleCheck}
            onResolveFinding={resolveFinding}
          />
        )}
      </main>

      <footer className="site-footer">
        <div>
          <span className="footer-brand">BriefReady</span>
          <span>Round 2 build by Vibe Coders</span>
        </div>
        <div>
          <span>No account. No server. Local-first by design.</span>
          <a
            className="footer-link"
            href="https://github.com/Manish27-tech/briefready"
            target="_blank"
            rel="noreferrer"
          >
            Source on GitHub
          </a>
        </div>
      </footer>
    </div>
  )
}
