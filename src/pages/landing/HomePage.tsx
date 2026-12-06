import { Link } from 'react-router-dom'
import {
  Bell,
  GraduationCap,
  Link2,
  Receipt,
  School,
  ShieldCheck,
  Wallet,
} from 'lucide-react'

const tiles = [
  { title: 'Category fees', text: 'Open, OBC, SC, ST, TFWS, and one amount for everyone.', tone: 'bg-violet-600 text-white' },
  { title: 'Payment links', text: 'Each due gets a page the parent can open and pay.', tone: 'bg-[#241a63] text-white' },
  { title: 'Receipts', text: 'A paid link becomes a receipt the office can find later.', tone: 'bg-white text-zinc-950 ring-1 ring-zinc-200' },
  { title: 'Settlements', text: 'The institute amount stays separate from the service fee.', tone: 'bg-indigo-500 text-white' },
  { title: 'Scholarships', text: 'A government scholarship sits against tuition only.', tone: 'bg-[#31206e] text-white' },
  { title: 'Roles', text: 'Admin, accountant, and a separate platform role.', tone: 'bg-white text-zinc-950 ring-1 ring-zinc-200' },
]

const modules = [
  { icon: Wallet, label: 'Fees' },
  { icon: Link2, label: 'Payment links' },
  { icon: GraduationCap, label: 'Students' },
  { icon: Receipt, label: 'Receipts' },
  { icon: Bell, label: 'Reminders' },
  { icon: ShieldCheck, label: 'Settlements' },
]

const rows = [
  { head: 'Tuition', who: 'Open', state: 'Due', tone: 'bg-amber-100 text-amber-800' },
  { head: 'Development', who: 'All students', state: 'Paid', tone: 'bg-emerald-100 text-emerald-800' },
  { head: 'Examination', who: 'Open', state: 'Link sent', tone: 'bg-violet-100 text-violet-800' },
]

const questions = [
  ['Who is EduRaPay for?', 'Schools and colleges that collect fees from students and parents in India.'],
  ['Who decides the amount?', 'The institute. The pay page shows that fee, and the payment service fee, before anyone pays.'],
  ['How does a parent pay?', 'They open a payment link and pay by UPI, card, or netbanking through Razorpay.'],
  ['Can categories pay different amounts?', 'Yes. A collection can have a column for each category, or one amount for everyone.'],
]

export function HomePage() {
  return (
    <div className="bg-[#f6f5fb]">
      <section className="grid lg:grid-cols-2">
        <div className="bg-[#241a63] px-5 py-16 text-white sm:px-10 sm:py-20 lg:px-14 lg:py-24">
          <p className="text-sm font-medium text-violet-200">For schools and colleges in India</p>
          <h1 className="mt-4 max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl sm:leading-[1.08]">
            The fee desk and the payment page, in one place.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-violet-100/85 sm:text-lg">
            Set the fee for a class, a department, or a category. Send a link. Students pay online. The accounts office sees what arrived.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/contact" className="rounded-md bg-white px-5 py-3 text-sm font-semibold text-violet-800 hover:bg-violet-50">
              Request a demo
            </Link>
            <Link to="/features" className="rounded-md border border-white/30 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">
              See the product
            </Link>
          </div>
          <p className="mt-8 text-sm text-violet-200/80">Payments are taken on Razorpay. EduRaPay is operated by Rasvik Software Solutions Private Limited.</p>
        </div>
        <div className="flex items-center bg-[#ece8f8] px-5 py-12 sm:px-10 lg:px-12">
          <DeskPreview />
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-3 px-5 py-8 sm:grid-cols-2 lg:grid-cols-6 lg:px-8">
        {tiles.map((tile) => (
          <article key={tile.title} className={`rounded-2xl p-4 ${tile.tone}`}>
            <h2 className="text-sm font-semibold">{tile.title}</h2>
            <p className={`mt-2 text-xs leading-5 ${tile.tone.includes('text-white') ? 'text-white/80' : 'text-zinc-600'}`}>{tile.text}</p>
          </article>
        ))}
      </section>

      <section className="mx-auto flex max-w-7xl flex-wrap justify-center gap-2 px-5 pb-4 lg:px-8">
        {modules.map((item) => (
          <Link
            key={item.label}
            to="/features"
            className="inline-flex items-center gap-2 rounded-md border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-800 shadow-sm hover:border-violet-300 hover:text-violet-800"
          >
            <item.icon className="h-4 w-4 text-violet-700" />
            {item.label}
          </Link>
        ))}
      </section>

      <section className="mt-6 bg-[#241a63] text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-2 lg:px-8 lg:py-20">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Paper fee charts become a collection.</h2>
            <p className="mt-4 text-base leading-7 text-violet-100/85">
              Name the collection, pick the class and department, and enter amounts by category or as one figure. A student in one class is not billed for another.
            </p>
          </div>
          <ul className="space-y-3">
            {['Who should pay: class, department, admission type.', 'By category, or one amount for every student.', 'A scholarship row that reduces tuition only.'].map((line) => (
              <li key={line} className="rounded-xl bg-white/10 px-4 py-3 text-sm leading-6 text-violet-50">
                {line}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-2 lg:px-8 lg:py-20">
          <PayPreview />
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">Parents pay from a link. The counter stays quiet.</h2>
            <p className="mt-4 text-base leading-7 text-zinc-600">
              The page shows the institute, the student, the fee, and the service charge. Then a pay button. Card, UPI, and netbanking go through Razorpay.
            </p>
            <Link to="/security" className="mt-6 inline-block text-sm font-medium text-violet-700 hover:text-violet-900">
              How payments are handled
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-[#f6f5fb]">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-16 lg:grid-cols-2 lg:px-8">
          <article className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-zinc-200">
            <School className="h-6 w-6 text-violet-700" />
            <h2 className="mt-4 text-2xl font-semibold tracking-tight">Schools</h2>
            <p className="mt-3 text-sm leading-7 text-zinc-600">
              Term fees, transport, and one-off charges. Parents get a link. The office sees who has paid and who has not.
            </p>
          </article>
          <article className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-zinc-200">
            <GraduationCap className="h-6 w-6 text-violet-700" />
            <h2 className="mt-4 text-2xl font-semibold tracking-tight">Colleges</h2>
            <p className="mt-3 text-sm leading-7 text-zinc-600">
              Category-wise fees, classes, departments, and first-year or direct second-year admission. Installments when the fee is collected in parts.
            </p>
          </article>
        </div>
        <div className="mx-auto max-w-7xl px-5 pb-4 lg:px-8">
          <Link to="/solutions" className="text-sm font-medium text-violet-700 hover:text-violet-900">
            Read about solutions
          </Link>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-3xl px-5 py-16 lg:px-8">
          <h2 className="text-3xl font-semibold tracking-tight">Questions the office asks first.</h2>
          <div className="mt-8 divide-y divide-zinc-200 border-y border-zinc-200">
            {questions.map(([question, answer]) => (
              <details key={question} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-medium text-zinc-950 marker:content-none">
                  {question}
                  <span className="text-xl leading-none text-zinc-400 group-open:hidden">+</span>
                  <span className="hidden text-xl leading-none text-zinc-400 group-open:inline">–</span>
                </summary>
                <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-600">{answer}</p>
              </details>
            ))}
          </div>
          <Link to="/faq" className="mt-6 inline-block text-sm font-medium text-violet-700">
            All questions
          </Link>
        </div>
      </section>

      <section className="bg-[#f6f5fb] px-5 py-20 text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">See the fee desk on your own collections.</h2>
        <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-zinc-600">
          Tell us the institute and what you collect today. We reply with a time for a walkthrough.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/contact" className="rounded-md bg-violet-700 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-800">
            Request a demo
          </Link>
          <Link to="/login" className="rounded-md border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-zinc-800 hover:bg-zinc-50">
            Sign in
          </Link>
        </div>
      </section>
    </div>
  )
}

function DeskPreview() {
  return (
    <div className="w-full overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_-24px_rgba(36,26,99,0.45)] ring-1 ring-black/5">
      <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-200" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-200" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-200" />
        </div>
        <p className="text-xs font-medium text-zinc-500">Fee collections</p>
      </div>
      <div className="grid grid-cols-3 gap-2 p-4">
        {[
          ['Due', 'Waiting on the parent'],
          ['Paid', 'Receipt ready'],
          ['Link', 'Sent for this due'],
        ].map(([label, text]) => (
          <div key={label} className="rounded-xl bg-[#f6f5fb] px-3 py-3">
            <p className="text-xs font-semibold text-violet-800">{label}</p>
            <p className="mt-1 text-[11px] leading-4 text-zinc-500">{text}</p>
          </div>
        ))}
      </div>
      <div className="px-4 pb-4">
        <table className="w-full text-left text-sm">
          <thead className="text-[11px] uppercase tracking-wide text-zinc-400">
            <tr>
              <th className="pb-2 font-medium">Head</th>
              <th className="pb-2 font-medium">Who</th>
              <th className="pb-2 text-right font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.head} className="border-t border-zinc-100">
                <td className="py-2.5 font-medium text-zinc-900">{row.head}</td>
                <td className="py-2.5 text-zinc-500">{row.who}</td>
                <td className="py-2.5 text-right">
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${row.tone}`}>{row.state}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function PayPreview() {
  return (
    <div className="mx-auto w-full max-w-md rounded-[28px] bg-[#241a63] p-3 shadow-xl">
      <div className="rounded-[22px] bg-white p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-700">Payment link</p>
        <p className="mt-3 text-xl font-semibold text-zinc-950">Your college</p>
        <p className="mt-1 text-sm text-zinc-500">Student · Annual fee</p>
        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between gap-4 border-b border-zinc-100 pb-3">
            <dt className="text-zinc-500">Fee</dt>
            <dd className="font-medium text-zinc-900">Set by the college</dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-zinc-100 pb-3">
            <dt className="text-zinc-500">Service fee</dt>
            <dd className="font-medium text-zinc-900">Shown before pay</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-zinc-500">Payable</dt>
            <dd className="font-medium text-zinc-900">Fee plus service fee</dd>
          </div>
        </dl>
        <div className="mt-6 rounded-xl bg-violet-700 py-3 text-center text-sm font-semibold text-white">Pay</div>
      </div>
    </div>
  )
}
