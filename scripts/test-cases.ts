import { parseBrief, getQuestions } from '../src/lib/parser'

const cases: Array<{ name: string; text: string }> = [
  {
    name: 'Detailed website',
    text: `We need a 5-page website for a boutique law firm in Chandigarh. The pages are Home, About, Services, Team and Contact. Our target audience is small business owners and startup founders. We want to generate 10 qualified enquiries a month. We will provide the copy and team photos. The site must be responsive and accessible. Use WordPress. We need it live by 20 January 2027. Budget is ₹1,20,000. You will handle hosting and domain setup. Done when the site is approved by our partners and we receive a short training session.`,
  },
  {
    name: 'Short website',
    text: `Need a website.`,
  },
  {
    name: 'Bakery logo',
    text: `I need a logo for my bakery. Something warm and friendly. I have a name and some reference images. No deadline yet.`,
  },
  {
    name: 'E-commerce',
    text: `We want to launch an online store for our fashion label. We need product pages, cart and checkout with Razorpay. Around 40 products at launch. Our customers are women aged 25-40. We will provide product photos and descriptions. The store should be on Shopify. Launch is 15 March 2027. Budget is $6,000. We need a 30-day support period after launch.`,
  },
  {
    name: 'Vague app',
    text: `We have an idea for an app. It should be modern and easy to use. We need it for our customers. Can you build it quickly? We can discuss the details later.`,
  },
  {
    name: 'Detailed dashboard',
    text: `Build an internal dashboard for our operations team. It should show daily orders, delayed shipments and stock alerts. Connect it to our existing Postgres database and Shopify. The team uses laptops, so it must be responsive. We have wireframes in Figma. We need a working version in 6 weeks. Budget is around $12,000. We will provide database access and a staging environment. Done when the ops lead signs off after a two-week pilot.`,
  },
]

for (const testCase of cases) {
  const brief = parseBrief(testCase.text)
  console.log('\n===', testCase.name, '===')
  console.log('title:', brief.title, '| stats:', brief.stats)
  for (const finding of brief.findings) {
    console.log(`[${finding.status}] ${finding.section}/${finding.label}: ${finding.value}`)
  }
  console.log('questions:', getQuestions(brief.findings).map((question) => question.text))
}
