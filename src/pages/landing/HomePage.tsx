import { Link } from 'react-router-dom'

const points = [
  {
    title: 'Fees stay with the college',
    text: 'Set fee heads, categories, and due dates. Students are billed only for the collection that matches them.',
  },
  {
    title: 'One payment link',
    text: 'Send a link by the channel you already use. The student sees the fee, the service charge, and a pay button.',
  },
  {
    title: 'A clear record',
    text: 'Paid, pending, and settled amounts stay on the institute dashboard, with a receipt for each payment.',
  },
]

const steps = [
  ['01', 'Set the fee', 'Create a collection for a class, department, or admission type.'],
  ['02', 'Share the link', 'Parents pay online. The amount is the fee you set, plus the payment service fee.'],
  ['03', 'See what arrived', 'Mark collections, download receipts, and follow what is still due.'],
]

export function HomePage() {
  return (
    <div className="mx-auto max-w-5xl px-5">
      <section className="py-20 sm:py-28">
        <p className="text-sm text-zinc-500">For schools and colleges in India</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-zinc-950 sm:text-6xl sm:leading-[1.05]">
          Collect fees without a queue at the accounts desk.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-600">
          EduRaPay is the payment page and the accounts desk for an institute. You decide the fee. Students pay from a link.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link to="/contact" className="rounded-full bg-zinc-950 px-5 py-2.5 text-sm text-white hover:bg-zinc-800">
            Request a demo
          </Link>
          <Link to="/features" className="text-sm text-zinc-600 hover:text-zinc-950">
            See the product
          </Link>
        </div>
      </section>

      <section className="grid gap-10 border-t border-zinc-200 py-16 sm:grid-cols-3">
        {points.map((item) => (
          <div key={item.title}>
            <h2 className="text-base font-medium text-zinc-950">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600">{item.text}</p>
          </div>
        ))}
      </section>

      <section className="border-t border-zinc-200 py-16">
        <h2 className="text-2xl font-semibold tracking-tight">How it works</h2>
        <ol className="mt-8 divide-y divide-zinc-200 border-y border-zinc-200">
          {steps.map(([index, title, text]) => (
            <li key={index} className="grid gap-2 py-5 sm:grid-cols-[4rem_14rem_1fr] sm:items-baseline">
              <span className="text-sm text-zinc-400">{index}</span>
              <span className="font-medium text-zinc-950">{title}</span>
              <span className="text-sm leading-6 text-zinc-600">{text}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-8 border-t border-zinc-200 py-16 sm:grid-cols-2">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Colleges</h2>
          <p className="mt-3 text-sm leading-6 text-zinc-600">
            Category-wise fees, scholarships, classes, and departments. A student in SE Computer Science is not billed for a BE collection.
          </p>
        </div>
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Schools</h2>
          <p className="mt-3 text-sm leading-6 text-zinc-600">
            Term fees, transport, and one-off charges. Parents get a link. The office sees who has paid.
          </p>
        </div>
        <Link to="/solutions" className="text-sm text-zinc-950 underline underline-offset-4">
          Read about solutions
        </Link>
      </section>
    </div>
  )
}
