import type {
  Brief,
  BriefStats,
  Finding,
  Priority,
  Question,
  SectionId,
  Status,
} from './types'
import { PRIORITY_ORDER } from './types'

interface Sentence {
  text: string
  start: number
  end: number
}

interface FindingInput {
  section: SectionId
  label: string
  value: string
  status: Status
  quote: string
  reason: string
  question: string
  priority: Priority
  weight: number
  checklist?: boolean
  checklistLabel?: string
  source?: 'request' | 'human'
}

const VAGUE_TERMS = [
  'a few',
  'some',
  'several',
  'multiple',
  'maybe',
  'later',
  'quickly',
  'asap',
  'as soon as possible',
  'soon',
  'flexible',
  'modern',
  'clean',
  'simple',
  'professional',
  'nice',
  'good',
  'better',
  'user-friendly',
  'engaging',
  'premium',
  'high-quality',
  'seamless',
  'innovative',
  'fresh',
  'minimal',
  'bold',
  'warm',
  'corporate',
  'affordable',
  'cheap',
  'low budget',
  'not too',
  'around',
  'approximately',
  'roughly',
]

const PAGE_NAMES: Array<{ label: string; patterns: string[] }> = [
  { label: 'Home', patterns: ['home page', 'homepage', 'home'] },
  { label: 'About', patterns: ['about page', 'about us', 'about'] },
  { label: 'Services', patterns: ['services page', 'services'] },
  { label: 'Contact', patterns: ['contact page', 'contact'] },
  { label: 'Pricing', patterns: ['pricing page', 'pricing'] },
  { label: 'Blog', patterns: ['blog page', 'blog'] },
  { label: 'Portfolio', patterns: ['portfolio page', 'portfolio'] },
  { label: 'Shop', patterns: ['shop page', 'shop'] },
  { label: 'Product pages', patterns: ['product page', 'product pages', 'products'] },
  { label: 'Cart', patterns: ['cart', 'basket'] },
  { label: 'Checkout', patterns: ['checkout'] },
  { label: 'Booking', patterns: ['booking page', 'booking'] },
  { label: 'Dashboard', patterns: ['dashboard'] },
  { label: 'Login', patterns: ['login page', 'login'] },
  { label: 'FAQ', patterns: ['faq', 'frequently asked'] },
  { label: 'Testimonials', patterns: ['testimonials', 'reviews page'] },
  { label: 'Gallery', patterns: ['gallery'] },
  { label: 'Team', patterns: ['team page', 'team'] },
  { label: 'Case studies', patterns: ['case studies', 'case study'] },
]

const FEATURE_DEFS: Array<{ label: string; patterns: string[] }> = [
  { label: 'Contact form', patterns: ['contact form', 'enquiry form', 'inquiry form', 'get in touch'] },
  { label: 'Booking / scheduling', patterns: ['booking', 'appointment', 'schedule', 'calendar'] },
  { label: 'Online payments', patterns: ['payment', 'stripe', 'razorpay', 'paypal', 'card payment'] },
  { label: 'Online shop', patterns: ['online shop', 'online store', 'add a shop', 'shop page', 'ecommerce', 'e-commerce', 'cart', 'sell online'] },
  { label: 'Login / accounts', patterns: ['login', 'sign in', 'sign-in', 'user account', 'google login', 'auth'] },
  { label: 'Search', patterns: ['search'] },
  { label: 'Blog / articles', patterns: ['blog', 'articles', 'news'] },
  { label: 'CMS', patterns: ['cms', 'content management system', 'content management'] },
  { label: 'Newsletter signup', patterns: ['newsletter', 'email signup', 'mailing list'] },
  { label: 'Reviews / testimonials', patterns: ['reviews', 'testimonials'] },
  { label: 'Gallery / portfolio', patterns: ['gallery', 'portfolio'] },
  { label: 'Chat / WhatsApp', patterns: ['chat', 'whatsapp', 'messenger'] },
  { label: 'Multi-language', patterns: ['multi-language', 'multilingual', 'hindi', 'english'] },
  { label: 'Analytics', patterns: ['analytics', 'tracking', 'ga4'] },
  { label: 'SEO setup', patterns: ['seo', 'search engine'] },
  { label: 'Accessibility', patterns: ['accessibility', 'wcag'] },
  { label: 'Admin panel', patterns: ['admin panel', 'back office', 'admin'] },
  { label: 'Sales pipeline view', patterns: ['leads', 'deals', 'revenue', 'pipeline'] },
  { label: 'Order & shipment view', patterns: ['orders', 'shipments', 'shipping', 'fulfilment', 'fulfillment'] },
  { label: 'Stock alerts', patterns: ['stock alerts', 'inventory alerts', 'low stock'] },
  { label: 'Database integration', patterns: ['postgres', 'postgresql', 'mysql', 'database', 'supabase', 'mongodb'] },
  { label: 'HubSpot integration', patterns: ['hubspot'] },
  { label: 'Shopify integration', patterns: ['shopify'] },
  { label: 'API integration', patterns: ['api integration', 'integrate', 'integration'] },
]

const DELIVERABLE_DEFS: Array<{ label: string; patterns: string[] }> = [
  { label: 'Logo', patterns: ['logo'] },
  { label: 'Brand guidelines', patterns: ['brand guidelines', 'style guide', 'brand book'] },
  { label: 'Business cards', patterns: ['business cards', 'business card'] },
  { label: 'Signage', patterns: ['signage', 'sign'] },
  { label: 'Packaging', patterns: ['packaging', 'package design'] },
  { label: 'SEO setup', patterns: ['seo', 'search engine optimisation', 'search engine optimization'] },
  { label: 'Analytics setup', patterns: ['analytics', 'tracking', 'ga4'] },
  { label: 'Final source files', patterns: ['final files', 'source files', 'ai and pdf', 'figma file'] },
  { label: 'Landing page', patterns: ['landing page'] },
]

const INDUSTRY_DEFS: Array<{ label: string; patterns: string[] }> = [
  { label: 'Skincare', patterns: ['skincare', 'skin care'] },
  { label: 'Coffee shop', patterns: ['coffee shop', 'cafe', 'café'] },
  { label: 'Fitness', patterns: ['fitness', 'gym', 'personal training'] },
  { label: 'Restaurant', patterns: ['restaurant', 'food business'] },
  { label: 'Fashion', patterns: ['fashion', 'clothing', 'apparel'] },
  { label: 'Beauty', patterns: ['beauty', 'salon', 'spa'] },
  { label: 'Dental clinic', patterns: ['dental', 'dentist'] },
  { label: 'Clinic', patterns: ['clinic', 'healthcare'] },
  { label: 'Real estate', patterns: ['real estate', 'property'] },
  { label: 'Education', patterns: ['school', 'college', 'course', 'edtech'] },
  { label: 'Travel', patterns: ['travel', 'tourism', 'hotel'] },
  { label: 'SaaS', patterns: ['saas', 'software product'] },
  { label: 'Agency', patterns: ['agency', 'studio'] },
  { label: 'Bakery', patterns: ['bakery', 'baker'] },
  { label: 'Nonprofit', patterns: ['nonprofit', 'non-profit', 'charity'] },
  { label: 'Jewellery', patterns: ['jewellery', 'jewelry'] },
  { label: 'Photography', patterns: ['photography studio', 'photographer'] },
]

let counter = 0

export function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

function splitSentences(text: string): Sentence[] {
  const out: Sentence[] = []
  const regex = /[^.!?\n]+[.!?]?/g
  let match: RegExpExecArray | null
  while ((match = regex.exec(text)) !== null) {
    const raw = match[0]
    const trimmed = raw.trim()
    if (trimmed.length < 3) continue
    const offset = raw.indexOf(trimmed)
    out.push({
      text: trimmed,
      start: match.index + offset,
      end: match.index + offset + trimmed.length,
    })
  }
  return out
}

function hasPhrase(sentence: Sentence, phrase: string): boolean {
  const text = normalizeWhitespace(sentence.text).toLowerCase()
  const needle = phrase.toLowerCase()
  if (!/^[a-z0-9]+$/.test(needle)) return text.includes(needle)
  return new RegExp(`\\b${needle}\\b`, 'i').test(text)
}

function findSentence(sentences: Sentence[], patterns: string[]): Sentence | null {
  for (const sentence of sentences) {
    if (patterns.some((pattern) => hasPhrase(sentence, pattern))) return sentence
  }
  return null
}

function findAllSentences(sentences: Sentence[], patterns: string[]): Sentence[] {
  return sentences.filter((sentence) => patterns.some((pattern) => hasPhrase(sentence, pattern)))
}

function hasAny(sentence: Sentence, patterns: string[]): boolean {
  return patterns.some((pattern) => hasPhrase(sentence, pattern))
}

function isVague(sentence: Sentence): boolean {
  return VAGUE_TERMS.some((term) => hasPhrase(sentence, term))
}

function isOptional(sentence: Sentence): boolean {
  return ['maybe', 'later', 'someday', 'phase 2', 'phase two', 'if possible', 'nice to have', 'optional', 'eventually'].some(
    (term) => hasPhrase(sentence, term),
  )
}

function quoteOf(sentence: Sentence): string {
  return normalizeWhitespace(sentence.text)
}

function makeFinding(input: FindingInput): Finding {
  counter += 1
  return {
    id: `finding-${counter}`,
    section: input.section,
    label: input.label,
    value: input.value,
    originalValue: input.value,
    status: input.status,
    quote: normalizeWhitespace(input.quote),
    reason: input.reason,
    question: input.question,
    priority: input.priority,
    weight: input.weight,
    source: input.source ?? 'request',
    quoteVerified: false,
    checklist: input.checklist ?? false,
    checklistLabel: input.checklistLabel,
    checked: false,
    edited: false,
  }
}

function titleCase(value: string): string {
  return value.replace(/\b[a-z]/g, (char) => char.toUpperCase())
}

function sentenceCase(value: string): string {
  if (!value) return value
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function findIndustry(sentences: Sentence[]): { label: string; sentence: Sentence } | null {
  for (const industry of INDUSTRY_DEFS) {
    const sentence = findSentence(sentences, industry.patterns)
    if (sentence) return { label: industry.label, sentence }
  }
  return null
}

function inferProject(sentences: Sentence[]): {
  label: string
  title: string
  requestLabel: string
  finding: Finding
} {
  const projectTypes: Array<{ label: string; patterns: string[] }> = [
    { label: 'E-commerce website', patterns: ['e-commerce', 'ecommerce', 'online store', 'sell online', 'sell products', 'checkout'] },
    { label: 'Web app', patterns: ['web app', 'web application', 'dashboard', 'saas', 'portal', 'platform', 'admin panel'] },
    { label: 'Mobile app', patterns: ['mobile app', 'ios app', 'android app', 'app store', 'play store'] },
    { label: 'Brand identity', patterns: ['brand identity', 'branding', 'logo', 'visual identity', 'brand guidelines'] },
    { label: 'Landing page', patterns: ['landing page'] },
    { label: 'Website', patterns: ['website', 'web site', 'webpage', 'web page'] },
  ]

  let projectLabel = ''
  let projectSentence: Sentence | null = null
  let projectStatus: Status = 'confirmed'
  for (const type of projectTypes) {
    const sentence = findSentence(sentences, type.patterns)
    if (!sentence) continue
    if (type.label === 'E-commerce website' && isOptional(sentence)) continue
    projectLabel = type.label
    projectSentence = sentence
    break
  }

  if (!projectLabel) {
    const shopSentence = findSentence(sentences, ['shop', 'store'])
    if (shopSentence && !isOptional(shopSentence)) {
      projectLabel = 'Online store'
      projectSentence = shopSentence
    }
  }

  if (!projectLabel) {
    const appSentence = findSentence(sentences, ['app'])
    if (appSentence) {
      projectLabel = 'App'
      projectSentence = appSentence
      projectStatus = 'unclear'
    }
  }

  const industry = findIndustry(sentences)
  const projectLower = projectLabel ? projectLabel.charAt(0).toLowerCase() + projectLabel.slice(1) : ''
  let value = projectLabel
    ? industry
      ? `${industry.label} ${projectLower}`
      : projectLabel
    : 'Not stated in the request'
  if (projectStatus === 'unclear' && projectLabel === 'App') {
    value = 'App — platform not stated'
  }

  let title = value === 'Not stated in the request' ? 'New project request' : sentenceCase(value)
  if (projectSentence && projectLabel === 'Web app' && hasPhrase(projectSentence, 'dashboard')) {
    title = hasPhrase(projectSentence, 'sales') ? 'Sales dashboard' : 'Dashboard'
  }
  if (projectLabel === 'App') title = 'App'
  const requestLabel = industry ? `New ${industry.label.toLowerCase()} request` : 'Inbound project request'

  if (!projectLabel || !projectSentence) {
    return {
      label: 'Project type',
      title,
      requestLabel,
      finding: makeFinding({
        section: 'project',
        label: 'Project type',
        value,
        status: 'missing',
        quote: '',
        reason: 'The request never names the kind of work being asked for.',
        question: 'What exactly are we building — a website, a web app, a mobile app, or something else?',
        priority: 'high',
        weight: 5,
      }),
    }
  }

  return {
    label: projectLabel,
    title,
    requestLabel,
    finding: makeFinding({
      section: 'project',
      label: 'Project type',
      value,
      status: projectStatus,
      quote: quoteOf(projectSentence),
      reason:
        projectStatus === 'unclear'
          ? 'The request says “app” but does not say whether it is web, iOS, Android or cross-platform.'
          : 'The request names the kind of work directly.',
      question:
        projectStatus === 'unclear'
          ? 'What kind of app is this — web, iOS, Android, or cross-platform?'
          : 'Is the project type correct?',
      priority: 'high',
      weight: 5,
    }),
  }
}

function goalValue(sentence: Sentence): string {
  if (hasAny(sentence, ['show', 'see', 'track', 'view']) && hasAny(sentence, ['orders', 'shipments', 'stock', 'inventory'])) {
    return 'Give the team one live view of orders, shipments and stock'
  }
  if (hasAny(sentence, ['see', 'track', 'view']) && hasAny(sentence, ['leads', 'deals', 'revenue', 'pipeline'])) {
    return 'Give the sales team one view of the pipeline'
  }
  if (hasAny(sentence, ['sell', 'sales'])) return 'Sell more products online'
  if (hasAny(sentence, ['lead', 'leads'])) return 'Generate qualified leads'
  if (hasAny(sentence, ['book', 'booking', 'appointment'])) return 'Increase bookings'
  if (hasAny(sentence, ['launch'])) return 'Launch the new offer'
  if (hasAny(sentence, ['showcase', 'portfolio'])) return 'Showcase the work'
  if (hasAny(sentence, ['streamline', 'automate', 'save time'])) return 'Save the team time'
  if (hasAny(sentence, ['increase', 'grow'])) return 'Grow the business'
  if (hasAny(sentence, ['promote'])) return 'Promote the brand'
  return quoteOf(sentence)
}

function inferGoal(sentences: Sentence[]): Finding | null {
  const strong = findSentence(sentences, [
    'so that',
    'in order to',
    'goal',
    'aim',
    'objective',
    'want to',
    'need it to',
    'help us',
    'help them',
    'increase',
    'grow',
    'generate',
    'attract',
    'convert',
    'reduce',
    'save time',
    'streamline',
    'automate',
    'promote',
    'showcase',
    'book more',
    'get more',
    'need to see',
    'should show',
  ])

  if (strong) {
    return makeFinding({
      section: 'goal',
      label: 'Primary outcome',
      value: goalValue(strong),
      status: 'confirmed',
      quote: quoteOf(strong),
      reason: 'The request connects the work to a business outcome.',
      question: 'Is this the single most important outcome for the project?',
      priority: 'high',
      weight: 5,
    })
  }

  const vagueCandidates = findAllSentences(sentences, ['launch', 'look', 'feel', 'modern', 'professional', 'clean', 'simple', 'premium', 'warm', 'quickly'])
  const vagueScore = (sentence: Sentence): number => {
    let score = 0
    if (hasAny(sentence, ['clean', 'simple', 'professional', 'look', 'feel', 'premium', 'warm'])) score += 2
    if (hasAny(sentence, ['quickly', 'launch'])) score += 1
    return score
  }
  const vague = [...vagueCandidates].sort((a, b) => vagueScore(b) - vagueScore(a) || a.start - b.start)[0] ?? null
  if (vague) {
    return makeFinding({
      section: 'goal',
      label: 'Primary outcome',
      value: 'Not clear yet — the request describes a look and a timeline, not a business result.',
      status: 'unclear',
      quote: quoteOf(vague),
      reason: 'The wording is about appearance or speed. It does not say what the work should achieve.',
      question: 'What should this project achieve for the business — more sales, leads, bookings, or something else?',
      priority: 'high',
      weight: 5,
    })
  }

  return makeFinding({
    section: 'goal',
    label: 'Primary outcome',
    value: 'Not stated in the request',
    status: 'missing',
    quote: '',
    reason: 'There is no sentence about the result the client wants.',
    question: 'What is the one business result this project has to move?',
    priority: 'high',
    weight: 5,
  })
}

function inferAudience(sentences: Sentence[]): Finding | null {
  const segments = [
    'small business owners',
    'startup founders',
    'business owners',
    'operations team',
    'ops team',
    'support team',
    'engineering team',
    'product team',
    'finance team',
    'sales team',
    'marketing team',
    'young professionals',
    'new mothers',
    'new parents',
    'students',
    'patients',
    'homeowners',
    'families',
    'tourists',
    'local customers',
    'small businesses',
    'enterprise teams',
    'b2b buyers',
    'founders',
    'developers',
    'designers',
    'coffee lovers',
    'skincare shoppers',
    'women',
    'men',
    'teenagers',
    'parents',
    'commuters',
    'members',
    'subscribers',
    'readers',
  ]
  const segmentSentence = findSentence(sentences, segments)
  if (segmentSentence) {
    const rawMatches = segments.filter((item) => hasPhrase(segmentSentence, item))
    const matches = rawMatches.filter(
      (item) => !rawMatches.some((other) => other !== item && other.includes(item)),
    )
    let value = matches.length > 0 ? matches.map((item) => sentenceCase(item)).join(' and ') : quoteOf(segmentSentence)
    const age = /(?:aged?|ages?)\s+(\d{1,2}\s*[-–]\s*\d{1,2}|\d{1,2}\+?)/i.exec(segmentSentence.text)
    if (matches.length > 0 && age) {
      value = `${value} aged ${age[1].replace('-', '–')}`
    }
    return makeFinding({
      section: 'audience',
      label: 'Primary audience',
      value,
      status: 'confirmed',
      quote: quoteOf(segmentSentence),
      reason: 'The request names a specific group of people.',
      question: 'Is this the primary audience, or one of several?',
      priority: 'medium',
      weight: 3,
    })
  }

  const generic = findSentence(sentences, ['customers', 'clients', 'users', 'audience', 'everyone', 'anyone', 'general public'])
  if (generic) {
    const isEveryone = hasAny(generic, ['everyone', 'anyone', 'general public'])
    return makeFinding({
      section: 'audience',
      label: 'Primary audience',
      value: isEveryone ? 'Everyone — which usually means no one in particular.' : 'A group is named, but not described.',
      status: 'unclear',
      quote: quoteOf(generic),
      reason: isEveryone ? '“Everyone” is not a target audience.' : 'The request uses a generic word such as “customers” without saying which customers.',
      question: 'Who is the primary audience, and what do they need to do on the site?',
      priority: 'medium',
      weight: 3,
    })
  }

  return makeFinding({
    section: 'audience',
    label: 'Primary audience',
    value: 'Not stated in the request',
    status: 'missing',
    quote: '',
    reason: 'The request does not say who the work is for.',
    question: 'Who is this for, and what do they need to do?',
    priority: 'medium',
    weight: 3,
  })
}

function inferPages(sentences: Sentence[], projectLabel: string): Finding | null {
  const appliesTo = ['Website', 'Landing page', 'E-commerce website', 'Web app', 'Mobile app', 'Online store', 'App']
  if (!appliesTo.includes(projectLabel)) return null

  const pageSentences = findAllSentences(sentences, ['page', 'pages', 'screens', 'screen'])
  for (const pageSentence of pageSentences) {
    const sentenceText = pageSentence.text.toLowerCase()
    const found = PAGE_NAMES.filter((page) => page.patterns.some((pattern) => hasPhrase(pageSentence, pattern)))
      .map((page) => {
        const indexes = page.patterns
          .map((pattern) => sentenceText.indexOf(pattern.toLowerCase()))
          .filter((index) => index >= 0)
        return { label: page.label, index: indexes.length > 0 ? Math.min(...indexes) : 9999 }
      })
      .sort((a, b) => a.index - b.index)
    if (found.length >= 2) {
      const pageLabels = found.map((page) => page.label).join(', ')
      const isEcommerce = projectLabel === 'E-commerce website' || projectLabel === 'Online store'
      return makeFinding({
        section: 'pages',
        label: 'Page list',
        value: pageLabels,
        status: 'confirmed',
        quote: quoteOf(pageSentence),
        reason: 'The request names more than one page, so the page list is explicit.',
        question: 'Is this the complete page list for launch?',
        priority: 'high',
        weight: 4,
        checklist: true,
        checklistLabel: isEcommerce ? `Page list: ${pageLabels}` : `${found.length} pages: ${pageLabels}`,
      })
    }
  }

  const pageRegex = /\b(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|a few|several|some|multiple)\s*(?:-\s*)?(?:page|pages|screens?)\b/i
  const countSentence = pageSentences.find((sentence) => pageRegex.test(sentence.text)) ?? null
  const pageMatch = countSentence ? pageRegex.exec(countSentence.text) : null
  if (countSentence && pageMatch) {
    const raw = pageMatch[1].toLowerCase()
    const vague = ['a few', 'several', 'some', 'multiple'].includes(raw)
    if (vague) {
      return makeFinding({
        section: 'pages',
        label: 'Page count',
        value: `“${pageMatch[0]}” — needs an exact number and a page list.`,
        status: 'unclear',
        quote: quoteOf(countSentence),
        reason: 'The quantity is deliberately loose. “A few” could mean three pages or eight.',
        question: `You wrote “${pageMatch[0]}” — how many pages exactly, and which ones?`,
        priority: 'high',
        weight: 4,
      })
    }

    const words: Record<string, string> = {
      one: '1',
      two: '2',
      three: '3',
      four: '4',
      five: '5',
      six: '6',
      seven: '7',
      eight: '8',
      nine: '9',
      ten: '10',
    }
    const count = words[raw] ?? raw
    return makeFinding({
      section: 'pages',
      label: 'Page count',
      value: `${count} pages`,
      status: 'confirmed',
      quote: quoteOf(countSentence),
      reason: 'A specific page count is stated.',
      question: 'Which pages are included, and is the list complete?',
      priority: 'high',
      weight: 4,
      checklist: true,
      checklistLabel: `${count}-page website`,
    })
  }

  if (projectLabel === 'Landing page') {
    const projectSentence = findSentence(sentences, ['landing page'])
    return makeFinding({
      section: 'pages',
      label: 'Page count',
      value: 'One landing page',
      status: 'confirmed',
      quote: projectSentence ? quoteOf(projectSentence) : '',
      reason: 'A landing page is a single-page deliverable by definition.',
      question: 'Is a single page enough, or are there supporting pages?',
      priority: 'medium',
      weight: 3,
    })
  }

  const isApp = projectLabel === 'Mobile app' || projectLabel === 'Web app' || projectLabel === 'App'
  return makeFinding({
    section: 'pages',
    label: isApp ? 'Screen count' : 'Page count',
    value: 'Not stated in the request',
    status: 'missing',
    quote: '',
    reason: `The request asks for a ${projectLabel.toLowerCase()} but never says how many ${isApp ? 'screens' : 'pages'} it includes.`,
    question: `How many ${isApp ? 'screens' : 'pages'} are needed, and which ones?`,
    priority: 'high',
    weight: 4,
  })
}

function inferDeliverables(sentences: Sentence[], projectLabel: string, projectFinding: Finding): Finding[] {
  const out: Finding[] = []
  if (projectLabel) {
    out.push(
      makeFinding({
        section: 'deliverables',
        label: 'Primary deliverable',
        value: projectFinding.value,
        status: projectFinding.status,
        quote: projectFinding.quote,
        reason: 'This is the main thing the client is asking for.',
        question: 'Is this the right primary deliverable?',
        priority: 'high',
        weight: 5,
        checklist: true,
        checklistLabel: projectLabel,
      }),
    )
  }

  for (const deliverable of DELIVERABLE_DEFS) {
    const sentence = findSentence(sentences, deliverable.patterns)
    if (!sentence) continue
    if (projectLabel === 'Landing page' && deliverable.label === 'Landing page') continue
    if (out.some((finding) => finding.label === deliverable.label)) continue

    const optional = isOptional(sentence)
    out.push(
      makeFinding({
        section: 'deliverables',
        label: deliverable.label,
        value: optional ? 'Mentioned as optional — not agreed for this phase.' : 'Included in the request.',
        status: optional ? 'unclear' : 'confirmed',
        quote: quoteOf(sentence),
        reason: optional
          ? 'The request raises it as a possibility, not a commitment.'
          : 'The request names this deliverable directly.',
        question: optional
          ? `You mentioned ${deliverable.label.toLowerCase()} as a possibility — is it in this phase, or later?`
          : `Is ${deliverable.label.toLowerCase()} in scope for launch?`,
        priority: 'high',
        weight: 4,
        checklist: true,
        checklistLabel: deliverable.label,
      }),
    )
  }

  if (out.length === 0) {
    out.push(
      makeFinding({
        section: 'deliverables',
        label: 'Deliverables',
        value: 'Not stated in the request',
        status: 'missing',
        quote: '',
        reason: 'The request does not name anything the client will receive.',
        question: 'What exactly will the client receive at the end of this phase?',
        priority: 'high',
        weight: 5,
      }),
    )
  }

  return out
}

function inferFeatures(sentences: Sentence[], projectLabel: string, existingLabels: Set<string>): Finding[] {
  if (projectLabel === 'Brand identity') return []
  const out: Finding[] = []
  for (const feature of FEATURE_DEFS) {
    if (existingLabels.has(feature.label)) continue
    const sentence = findSentence(sentences, feature.patterns)
    if (!sentence) continue
    if (isOptional(sentence)) {
      out.push(
        makeFinding({
          section: 'features',
          label: feature.label,
          value: 'Mentioned as optional — timing is not agreed.',
          status: 'unclear',
          quote: quoteOf(sentence),
          reason: 'The feature is raised as a future possibility, not a launch requirement.',
          question: `Is ${feature.label.toLowerCase()} needed at launch, or can it wait?`,
          priority: 'high',
          weight: 4,
          checklist: true,
          checklistLabel: `${feature.label} (optional)`,
        }),
      )
    } else if (isVague(sentence) && !hasAny(sentence, ['must', 'need', 'required', 'connect', 'should use'])) {
      out.push(
        makeFinding({
          section: 'features',
          label: feature.label,
          value: 'Mentioned, but the requirement is not specific.',
          status: 'unclear',
          quote: quoteOf(sentence),
          reason: 'The feature is named without enough detail to build or estimate it.',
          question: `What exactly should ${feature.label.toLowerCase()} do?`,
          priority: 'medium',
          weight: 3,
          checklist: true,
          checklistLabel: feature.label,
        }),
      )
    } else {
      out.push(
        makeFinding({
          section: 'features',
          label: feature.label,
          value: 'Included for launch.',
          status: 'confirmed',
          quote: quoteOf(sentence),
          reason: 'The request names this feature directly.',
          question: `Is ${feature.label.toLowerCase()} a launch requirement?`,
          priority: 'high',
          weight: 4,
          checklist: true,
          checklistLabel: feature.label,
        }),
      )
    }
  }

  if (out.length === 0) {
    out.push(
      makeFinding({
        section: 'features',
        label: 'Launch features',
        value: 'No specific features were mentioned.',
        status: 'missing',
        quote: '',
        reason: 'The request describes the product but not what it must do.',
        question: 'Which features are must-haves for launch, and which can wait?',
        priority: 'high',
        weight: 5,
      }),
    )
  }

  return out
}

function inferContent(sentences: Sentence[], projectLabel: string): Finding[] {
  const out: Finding[] = []
  const copyLabel = ['Web app', 'Mobile app', 'App'].includes(projectLabel) ? 'Interface copy' : 'Website copy'
  const copyQuestion =
    copyLabel === 'Interface copy'
      ? 'Who will write the interface copy, and when will it be ready?'
      : 'Who will write the website copy, and when will it be ready?'
  const copySentence = findSentence(sentences, ['copy', 'copywriting', 'content', 'text', 'words'])
  if (copySentence) {
    const noCopy = hasAny(copySentence, ['no copy', 'no content', 'without copy'])
    const needsCopy = hasAny(copySentence, ['need copy', 'need content', 'copywriting', 'write the copy'])
    const suppliedCopy = hasAny(copySentence, [
      'we will provide',
      "we'll provide",
      'i will provide',
      'client will provide',
      'we have the copy',
      'i have the copy',
      'provide the copy',
      'provide copy',
    ])
    if (noCopy) {
      out.push(
        makeFinding({
          section: 'content',
          label: copyLabel,
          value: 'No copy supplied. Ownership is not stated.',
          status: 'missing',
          quote: quoteOf(copySentence),
          reason: 'The request says there is no copy, but does not say who will write it.',
          question: copyQuestion,
          priority: 'high',
          weight: 4,
        }),
      )
    } else if (suppliedCopy) {
      out.push(
        makeFinding({
          section: 'content',
          label: copyLabel,
          value: 'Client supplies the copy.',
          status: 'confirmed',
          quote: quoteOf(copySentence),
          reason: 'The client explicitly says they will provide the copy.',
          question: 'When will the final copy be ready for review?',
          priority: 'medium',
          weight: 3,
        }),
      )
    } else if (needsCopy) {
      out.push(
        makeFinding({
          section: 'content',
          label: copyLabel,
          value: 'Copy is needed, but ownership is not stated.',
          status: 'unclear',
          quote: quoteOf(copySentence),
          reason: 'The need is clear; the person responsible is not.',
          question: copyQuestion,
          priority: 'high',
          weight: 4,
        }),
      )
    } else {
      out.push(
        makeFinding({
          section: 'content',
          label: copyLabel,
          value: 'Mentioned, but ownership is not clear.',
          status: 'unclear',
          quote: quoteOf(copySentence),
          reason: 'The request mentions copy but does not say who supplies it.',
          question: copyQuestion,
          priority: 'medium',
          weight: 3,
        }),
      )
    }
  }

  const assetDefs = [
    { label: 'Product photos', patterns: ['product photos', 'product images'] },
    { label: 'Photography', patterns: ['photography', 'photo shoot', 'photos', 'pictures'] },
    { label: 'Moodboard / references', patterns: ['moodboard', 'reference images', 'reference photos', 'references', 'inspiration'] },
    { label: 'Brand assets', patterns: ['brand guidelines', 'brand assets', 'logo files'] },
    { label: 'Product data', patterns: ['product data', 'catalog', 'inventory', 'descriptions'] },
    { label: 'Video', patterns: ['video', 'reel', 'animation'] },
  ]
  for (const asset of assetDefs) {
    const sentence = findSentence(sentences, asset.patterns)
    if (!sentence) continue
    if (out.some((finding) => finding.label === asset.label)) continue
    if (asset.label === 'Photography' && out.some((finding) => finding.label === 'Product photos')) continue
    const supplied = hasAny(sentence, ['we have', 'i have', 'we already have', 'we will provide', "we'll provide", 'provide'])
    out.push(
      makeFinding({
        section: 'content',
        label: asset.label,
        value: supplied ? `Client supplies ${asset.label.toLowerCase()}.` : `${asset.label.toLowerCase()} mentioned; ownership is not stated.`,
        status: supplied ? 'confirmed' : 'unclear',
        quote: quoteOf(sentence),
        reason: supplied
          ? 'The client says they already have this asset.'
          : 'The asset is mentioned, but the request does not say who supplies it.',
        question: supplied
          ? `Will the ${asset.label.toLowerCase()} be final and ready at kickoff?`
          : `Who will supply the ${asset.label.toLowerCase()}?`,
        priority: 'medium',
        weight: 3,
      }),
    )
  }

  const isWeb = ['Website', 'Landing page', 'E-commerce website', 'Web app', 'Mobile app', 'Online store', 'App'].includes(projectLabel)
  if (isWeb && !out.some((finding) => finding.label === copyLabel)) {
    out.push(
      makeFinding({
        section: 'content',
        label: copyLabel,
        value: 'Not mentioned in the request.',
        status: 'missing',
        quote: '',
        reason: 'The request does not say who will write the copy.',
        question: copyQuestion,
        priority: 'high',
        weight: 4,
      }),
    )
  }

  if (out.length === 0) {
    out.push(
      makeFinding({
        section: 'content',
        label: 'Content ownership',
        value: 'The request does not say who supplies copy, images or brand assets.',
        status: 'missing',
        quote: '',
        reason: 'Content is usually the longest dependency in a build, but it is not addressed.',
        question: 'Who will supply the copy, images and brand assets?',
        priority: 'medium',
        weight: 3,
      }),
    )
  }

  return out
}

function normalizeTimeline(sentence: Sentence): { value: string; status: Status; reason: string } {
  const text = quoteOf(sentence)
  const lower = text.toLowerCase()
  const vague = ['asap', 'as soon as possible', 'soon', 'quickly', 'urgent', 'flexible'].some((word) => lower.includes(word))
  if (vague) {
    return {
      value: `“${text}” — no date attached.`,
      status: 'unclear',
      reason: 'The request signals urgency but does not give a date.',
    }
  }

  const exactDate = /\b(\d{1,2}(?:st|nd|rd|th)?\s+(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{4})\b/i.exec(text)
  if (exactDate) {
    return {
      value: exactDate[1],
      status: 'confirmed',
      reason: 'A specific date is stated.',
    }
  }

  const monthYear = /\b((?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{4})\b/i.exec(text)
  if (monthYear) {
    return {
      value: monthYear[1],
      status: 'confirmed',
      reason: 'A month and year are stated.',
    }
  }

  const duration = /(?:within|in|over|after)\s+(\d{1,2})\s+(days|day|weeks|week|months|month)/i.exec(text)
  if (duration) {
    return {
      value: `${duration[1]} ${duration[2]} from kickoff`,
      status: 'confirmed',
      reason: 'A duration is stated. Confirm the kickoff date.',
    }
  }

  const shortDuration = /\b(\d{1,2})\s+(days|day|weeks|week|months|month)\b/i.exec(text)
  if (shortDuration) {
    return {
      value: `${shortDuration[1]} ${shortDuration[2]} from kickoff`,
      status: 'confirmed',
      reason: 'A duration is stated. Confirm the kickoff date.',
    }
  }

  const month = /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/i.exec(text)
  if (month) {
    const hasYear = /\b20\d{2}\b/.test(text)
    return {
      value: hasYear ? text : `${titleCase(month[1])} (year not stated)`,
      status: hasYear ? 'confirmed' : 'unclear',
      reason: hasYear ? 'A month and year are stated.' : 'A month is stated, but not the year or exact date.',
    }
  }

  if (/\bend of (?:this|next) month\b/i.test(text)) {
    return {
      value: 'End of next month — exact date not given.',
      status: 'unclear',
      reason: 'The timing is relative to today, not a fixed date.',
    }
  }

  if (/\b(next month|this month|next week|this week)\b/i.test(text)) {
    return {
      value: `${hasPhrase(sentence, 'next month') ? 'Next month' : hasPhrase(sentence, 'this month') ? 'This month' : hasPhrase(sentence, 'next week') ? 'Next week' : 'This week'} — exact date not given.`,
      status: 'unclear',
      reason: 'The timing is relative to today, not a fixed date.',
    }
  }

  return {
    value: text,
    status: 'unclear',
    reason: 'A timing word is present, but it is not specific enough to plan against.',
  }
}

function inferTimeline(sentences: Sentence[]): Finding | null {
  const candidates = findAllSentences(sentences, [
    'deadline',
    'due',
    'launch',
    'live',
    'by ',
    'before ',
    'within ',
    'next month',
    'end of',
    'asap',
    'as soon as possible',
    'soon',
    'quickly',
    'january',
    'february',
    'march',
    'april',
    'june',
    'july',
    'august',
    'september',
    'october',
    'november',
    'december',
    'week',
    'weeks',
    'month',
    'months',
  ])
  if (candidates.length === 0) {
    return makeFinding({
      section: 'timeline',
      label: 'Launch deadline',
      value: 'Not stated in the request',
      status: 'missing',
      quote: '',
      reason: 'There is no date or duration to plan against.',
      question: 'What is the exact launch date, and is it fixed?',
      priority: 'high',
      weight: 5,
    })
  }

  const score = (sentence: Sentence): number => {
    const text = sentence.text
    let result = 0
    if (/\b\d{1,2}\s+(?:days?|weeks?|months?)\b/i.test(text)) result += 3
    if (/\b20\d{2}\b/.test(text)) result += 3
    if (/\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/i.test(text)) result += 2
    if (/\b(?:end of (?:this|next) month|next month|this month|next week|this week)\b/i.test(text)) result += 2
    if (/\b(?:before|by|deadline|due)\b/i.test(text)) result += 1
    if (/\b(?:asap|soon|quickly|urgent)\b/i.test(text)) result += 0.25
    return result
  }

  const sentence = [...candidates].sort((a, b) => score(b) - score(a) || a.start - b.start)[0]
  const normalized = normalizeTimeline(sentence)
  return makeFinding({
    section: 'timeline',
    label: 'Launch deadline',
    value: normalized.value,
    status: normalized.status,
    quote: quoteOf(sentence),
    reason: normalized.reason,
    question:
      normalized.status === 'confirmed'
        ? 'Is this date fixed, and what happens if content arrives late?'
        : `You wrote “${quoteOf(sentence)}” — what exact date should we plan for?`,
    priority: 'high',
    weight: 5,
  })
}

function inferBudget(sentences: Sentence[]): Finding | null {
  const candidates = findAllSentences(sentences, ['$', '₹', '€', '£', 'budget', 'usd', 'inr', 'dollars', 'rupees', 'eur', 'gbp'])
  const amountRegex = /(?:[$₹€£]\s?\d[\d,.]*(?:\s?(?:k|m))?)|(?:\d[\d,.]*\s?(?:usd|inr|dollars|rupees|eur|gbp))|(?:\b\d+(?:\.\d+)?k\b)/i

  for (const amountSentence of candidates) {
    const match = amountRegex.exec(amountSentence.text)
    if (!match) continue
    const prefix = hasAny(amountSentence, ['around', 'approximately', 'about', 'roughly']) ? 'Around ' : ''
    const amount = match[0].replace(/[.,;:]+$/, '')
    return makeFinding({
      section: 'budget',
      label: 'Budget',
      value: `${prefix}${amount}`,
      status: 'confirmed',
      quote: quoteOf(amountSentence),
      reason: 'A number is stated. Confirm what it includes and whether it is fixed.',
      question: 'Does this budget include content, taxes and revisions?',
      priority: 'high',
      weight: 5,
    })
  }

  const vague = findSentence(sentences, ['flexible', 'not sure', 'no budget', 'budget yet', 'cheap', 'affordable', 'low budget', 'tight'])
  if (vague) {
    return makeFinding({
      section: 'budget',
      label: 'Budget',
      value: hasAny(vague, ['flexible']) ? 'Flexible — no range given.' : 'Not fixed yet.',
      status: 'unclear',
      quote: quoteOf(vague),
      reason: 'The request mentions money but avoids a number or range.',
      question: 'What budget range has been approved for this phase?',
      priority: 'high',
      weight: 5,
    })
  }

  return makeFinding({
    section: 'budget',
    label: 'Budget',
    value: 'Not stated in the request',
    status: 'missing',
    quote: '',
    reason: 'No amount or range appears anywhere in the request.',
    question: 'What budget range has been approved for this phase?',
    priority: 'high',
    weight: 5,
  })
}

function inferDone(sentences: Sentence[]): Finding | null {
  const sentence = findSentence(sentences, [
    'done when',
    'definition of done',
    'acceptance',
    'sign off',
    'sign-off',
    'approved',
    'approval',
    'handover',
    'hand over',
    'final files',
    'training',
    'documentation',
    'go live',
  ])
  if (sentence) {
    const isFinalFiles = hasAny(sentence, ['final files', 'source files', 'ai and pdf', 'figma file'])
    const isApproval = hasAny(sentence, ['approved', 'approval', 'sign off', 'sign-off'])
    return makeFinding({
      section: 'done',
      label: 'Definition of done',
      value: isFinalFiles
        ? 'Final files handed over in the requested formats.'
        : isApproval
          ? 'Client approval or sign-off on the final work.'
          : quoteOf(sentence),
      status: 'confirmed',
      quote: quoteOf(sentence),
      reason: 'The request names a concrete end point or handover condition.',
      question: 'Is this the full acceptance condition, or is there a review step?',
      priority: 'medium',
      weight: 3,
    })
  }

  const launch = findSentence(sentences, ['launch', 'go live', 'live'])
  if (launch) {
    return makeFinding({
      section: 'done',
      label: 'Definition of done',
      value: 'Launch is named as the end point, but acceptance criteria are not defined.',
      status: 'unclear',
      quote: quoteOf(launch),
      reason: 'A launch date is not the same as agreement on what “finished” means.',
      question: 'What has to be true on launch day for you to sign this off?',
      priority: 'medium',
      weight: 3,
    })
  }

  return makeFinding({
    section: 'done',
    label: 'Definition of done',
    value: 'Not stated in the request',
    status: 'missing',
    quote: '',
    reason: 'The request never says how both sides will know the work is finished.',
    question: 'What does “done” look like — launch, sign-off, handover, or training?',
    priority: 'medium',
    weight: 3,
  })
}

function inferRoles(sentences: Sentence[]): Finding | null {
  const patterns = [
    'we will provide',
    "we'll provide",
    'we can provide',
    'i will provide',
    'i have',
    'we have',
    'we already have',
    'client will',
    'you will',
    'we need you to',
    "we'll handle",
    'we will handle',
    'provide access',
    'api access',
    'hosting',
    'domain',
  ]
  const assetWords = ['photo', 'copy', 'logo', 'moodboard', 'design', 'reference', 'data', 'access', 'hosting', 'domain', 'name', 'content', 'image', 'figma', 'file', 'video']
  const candidates = findAllSentences(sentences, patterns)
  const sentence = candidates.find((item) => !hasPhrase(item, 'idea') || hasAny(item, assetWords)) ?? null

  if (sentence) {
    const isClientAsset = hasAny(sentence, ['i have', 'we have', 'we already have', 'we will provide', "we'll provide", 'we can provide', 'i will provide'])
    const isBuilderTask = hasAny(sentence, ['you will', 'we need you to', "you'll handle"])
    const assets: string[] = []
    if (hasPhrase(sentence, 'product photos')) assets.push('product photos')
    else if (hasAny(sentence, ['photos', 'pictures'])) assets.push('photos')
    if (hasPhrase(sentence, 'api access')) assets.push('API access')
    else if (hasPhrase(sentence, 'database access')) assets.push('database access')
    else if (hasPhrase(sentence, 'access')) assets.push('access')
    if (hasPhrase(sentence, 'staging environment')) assets.push('a staging environment')
    if (hasPhrase(sentence, 'copy') && !hasAny(sentence, ['no copy', 'no content'])) assets.push('copy')
    if (hasPhrase(sentence, 'moodboard')) assets.push('the moodboard')
    if (hasAny(sentence, ['reference images', 'reference photos', 'references'])) assets.push('reference images')
    if (hasPhrase(sentence, 'figma')) assets.push('the Figma designs')
    else if (hasPhrase(sentence, 'design')) assets.push('designs')
    if (hasPhrase(sentence, 'name')) assets.push('the brand name')
    if (hasAny(sentence, ['product data', 'catalog', 'descriptions'])) assets.push('product data')
    if (hasPhrase(sentence, 'logo')) assets.push('logo files')
    if (hasPhrase(sentence, 'hosting')) assets.push('hosting')
    if (hasPhrase(sentence, 'domain')) assets.push('the domain')

    let value = quoteOf(sentence)
    if (isClientAsset && hasAny(sentence, ['product photos', 'photos', 'images']) && hasAny(sentence, ['no copy', 'no content'])) {
      value = 'Client supplies product photos. Copy ownership is unresolved.'
    } else if (isClientAsset && assets.length > 0) {
      value = `Client supplies ${assets.join(', ')}.`
    } else if (isBuilderTask && assets.length > 0) {
      value = `Builder handles ${assets.join(', ')}.`
    } else if (isBuilderTask) {
      value = quoteOf(sentence)
    }
    return makeFinding({
      section: 'roles',
      label: 'Responsibilities split',
      value,
      status: 'confirmed',
      quote: quoteOf(sentence),
      reason: 'A responsibility is assigned explicitly.',
      question: 'Is anything else owned by the client — hosting, domain, approvals or content?',
      priority: 'medium',
      weight: 3,
    })
  }

  return makeFinding({
    section: 'roles',
    label: 'Responsibilities split',
    value: 'Not stated in the request',
    status: 'missing',
    quote: '',
    reason: 'The request does not say who supplies content, access or approvals.',
    question: 'Who is responsible for hosting, domain, content, feedback and final approval?',
    priority: 'medium',
    weight: 3,
  })
}

function inferConstraints(sentences: Sentence[]): Finding[] {
  const out: Finding[] = []
  const defs: Array<{ label: string; patterns: string[]; value: string }> = [
    { label: 'Responsive on mobile', patterns: ['responsive', 'mobile-friendly'], value: 'Responsive on mobile' },
    { label: 'SEO requirement', patterns: ['seo', 'search engine optimisation', 'search engine optimization'], value: 'SEO setup required' },
    { label: 'Accessibility requirement', patterns: ['accessibility', 'wcag'], value: 'Accessibility requirement' },
    { label: 'Platform: WordPress', patterns: ['wordpress'], value: 'WordPress' },
    { label: 'Platform: Shopify', patterns: ['on shopify', 'use shopify', 'shopify store', 'shopify site', 'shopify theme', 'shopify platform', 'built on shopify'], value: 'Shopify' },
    { label: 'Platform: Webflow', patterns: ['webflow'], value: 'Webflow' },
    { label: 'Platform: Wix', patterns: ['wix'], value: 'Wix' },
    { label: 'Platform: Squarespace', patterns: ['squarespace'], value: 'Squarespace' },
    { label: 'Framework: React', patterns: ['react'], value: 'React' },
    { label: 'Framework: Next.js', patterns: ['next.js'], value: 'Next.js' },
    { label: 'Brand tone', patterns: ['not too corporate'], value: 'Avoid a corporate tone' },
    { label: 'Multi-language', patterns: ['multi-language', 'multilingual'], value: 'Multi-language' },
  ]

  for (const def of defs) {
    const sentence = findSentence(sentences, def.patterns)
    if (!sentence) continue
    if (out.some((finding) => finding.label === def.label)) continue
    out.push(
      makeFinding({
        section: 'constraints',
        label: def.label,
        value: def.value,
        status: 'confirmed',
        quote: quoteOf(sentence),
        reason: 'The request names a fixed platform, behaviour or brand guardrail.',
        question: 'Is this constraint fixed, or open to a recommendation?',
        priority: 'medium',
        weight: 3,
      }),
    )
  }

  if (out.length === 0) {
    const generic = findSentence(sentences, ['must', 'required', 'cannot', 'without'])
    if (generic) {
      out.push(
        makeFinding({
          section: 'constraints',
          label: 'Hard requirement',
          value: quoteOf(generic),
          status: 'confirmed',
          quote: quoteOf(generic),
          reason: 'The request states a rule that cannot be ignored.',
          question: 'Is this requirement fixed, or open to a recommendation?',
          priority: 'medium',
          weight: 3,
        }),
      )
    }
  }

  if (out.length === 0) {
    out.push(
      makeFinding({
        section: 'constraints',
        label: 'Must-haves',
        value: 'No technical or brand constraints were stated.',
        status: 'missing',
        quote: '',
        reason: 'Without constraints, the builder may choose a platform or approach the client cannot use.',
        question: 'Are there any fixed platforms, brand rules or technical constraints?',
        priority: 'low',
        weight: 2,
      }),
    )
  }

  return out
}

function verifyQuote(raw: string, quote: string): boolean {
  const cleanQuote = normalizeWhitespace(quote).toLowerCase()
  if (cleanQuote.length < 4) return false
  return normalizeWhitespace(raw).toLowerCase().includes(cleanQuote)
}

function computeStats(findings: Finding[]): BriefStats {
  const confirmed = findings.filter((finding) => finding.status === 'confirmed').length
  const unclear = findings.filter((finding) => finding.status === 'unclear').length
  const missing = findings.filter((finding) => finding.status === 'missing').length
  const total = findings.length
  const debt = Math.min(100, Math.round(((unclear + missing * 1.6) / Math.max(1, total)) * 100))
  const verified = findings.filter(
    (finding) => finding.status === 'confirmed' && finding.source === 'request' && finding.quoteVerified,
  ).length
  const human = findings.filter((finding) => finding.source === 'human').length
  return { confirmed, unclear, missing, total, debt, verified, human }
}

export function getVagueTerms(text: string): string[] {
  const found: Array<{ term: string; index: number }> = []
  const lower = text.toLowerCase()
  for (const term of VAGUE_TERMS) {
    const index = lower.indexOf(term)
    if (index >= 0) found.push({ term, index })
  }
  return found.sort((a, b) => a.index - b.index).map((item) => item.term)
}

export function parseBrief(raw: string): Brief {
  counter = 0
  const sentences = splitSentences(raw)
  const project = inferProject(sentences)
  const findings: Finding[] = [project.finding]

  const goal = inferGoal(sentences)
  if (goal) findings.push(goal)
  const audience = inferAudience(sentences)
  if (audience) findings.push(audience)

  const pages = inferPages(sentences, project.label)
  if (pages) findings.push(pages)

  const deliverables = inferDeliverables(sentences, project.label, project.finding)
  findings.push(...deliverables)

  const existingLabels = new Set(findings.map((finding) => finding.label))
  const features = inferFeatures(sentences, project.label, existingLabels)
  findings.push(...features)

  const content = inferContent(sentences, project.label)
  findings.push(...content)

  const timeline = inferTimeline(sentences)
  if (timeline) findings.push(timeline)
  const budget = inferBudget(sentences)
  if (budget) findings.push(budget)
  const done = inferDone(sentences)
  if (done) findings.push(done)
  const roles = inferRoles(sentences)
  if (roles) findings.push(roles)
  findings.push(...inferConstraints(sentences))

  for (const finding of findings) {
    if (finding.status === 'confirmed' && finding.source === 'request' && finding.quote) {
      finding.quoteVerified = verifyQuote(raw, finding.quote)
      if (!finding.quoteVerified) {
        finding.status = 'unclear'
        finding.reason = 'The quote could not be verified against the original request, so this was downgraded to unclear.'
      }
    }
  }

  return {
    id: `brief-${Date.now()}`,
    createdAt: new Date().toISOString(),
    raw,
    title: project.title,
    requestLabel: project.requestLabel,
    findings,
    stats: computeStats(findings),
    vagueTerms: getVagueTerms(raw),
  }
}

export function getQuestions(findings: Finding[]): Question[] {
  return findings
    .filter((finding) => finding.status !== 'confirmed' && finding.question)
    .map((finding) => ({
      id: finding.id,
      text: finding.question,
      why: finding.reason,
      priority: finding.priority,
      section: finding.section,
      label: finding.label,
    }))
    .sort((a, b) => PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority])
}

export function recomputeStats(findings: Finding[]): BriefStats {
  return computeStats(findings)
}

export function humanResolve(finding: Finding, note: string): Finding {
  const value = normalizeWhitespace(note)
  return {
    ...finding,
    value,
    originalValue: value,
    status: 'confirmed',
    quote: `Human confirmation: ${value}`,
    reason: 'A person confirmed this in the workspace. This is a decision, not a quote from the request.',
    source: 'human',
    quoteVerified: false,
    edited: true,
  }
}
