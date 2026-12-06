import { SiteCta, SitePage } from '@/components/landing/SitePage'
import { Link } from 'react-router-dom'

const questions = [
  ['Who is EduRaPay for?', 'Schools and colleges that collect fees from students and parents in India.'],
  ['Who decides the fee?', 'The institute. EduRaPay does not invent a tuition amount. The service fee on the pay page is shown separately.'],
  ['How does a parent pay?', 'They open a payment link, check the student and the amount, and pay by UPI, card, or netbanking.'],
  ['Can different categories pay different amounts?', 'Yes. A collection can have a column for each category, or one amount for everyone.'],
  ['Who operates the service?', 'Rasvik Software Solutions Private Limited. Payment processing is provided through that company.'],
  ['How do I ask for my data to be deleted?', 'Use the data deletion page. It explains what to send and where.'],
]

export function FaqPage() {
  return (
    <SitePage kicker="FAQ" title="Short answers." lede="If you need a walkthrough, ask for a demo. If you need a policy, it is linked below.">
      <div className="divide-y divide-zinc-200 border-y border-zinc-200">
        {questions.map(([question, answer]) => (
          <details key={question} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-zinc-950 marker:content-none">
              {question}
              <span className="text-xl leading-none text-zinc-400 group-open:hidden">+</span>
              <span className="hidden text-xl leading-none text-zinc-400 group-open:inline">–</span>
            </summary>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">{answer}</p>
          </details>
        ))}
      </div>
      <p className="mt-6 text-sm text-zinc-500">
        <Link to="/privacy" className="underline underline-offset-4">Privacy</Link>
        {' · '}
        <Link to="/data-deletion" className="underline underline-offset-4">Data deletion</Link>
        {' · '}
        <Link to="/pricing" className="underline underline-offset-4">Pricing information</Link>
      </p>
      <SiteCta />
    </SitePage>
  )
}
