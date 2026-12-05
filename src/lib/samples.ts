export interface Sample {
  id: string
  label: string
  hint: string
  text: string
}

export const SAMPLES: Sample[] = [
  {
    id: 'skincare',
    label: 'Skincare website',
    hint: 'The classic vague request',
    text: `We need a modern website for our new skincare brand. It should be clean and simple, with a few pages. We want it to look professional and launch quickly. Maybe we can add a shop later. Our budget is flexible. We have product photos but no copy. We need it before the end of next month.`,
  },
  {
    id: 'dashboard',
    label: 'Sales dashboard',
    hint: 'A technical request with real detail',
    text: `We're building a dashboard for our sales team. They need to see leads, deals and revenue in one place. It should connect to HubSpot. We already have the designs in Figma. Need it in 4 weeks. Budget is around $8,000. Login should use Google. Must be responsive. We'll provide API access.`,
  },
  {
    id: 'coffee',
    label: 'Coffee brand identity',
    hint: 'A brand project with fixed deliverables',
    text: `Can you create a logo and brand identity for my coffee shop? I want something warm and premium, not too corporate. We need business cards, signage and packaging. I have a moodboard. Launch is in March. I don't have a budget yet. I'll need the final files in AI and PDF.`,
  },
]
