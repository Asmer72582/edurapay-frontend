import { SiteCta, SitePage } from '@/components/landing/SitePage'

const features = [
  ['Fee collections', 'Name a collection, choose the class and department, and enter amounts by category or as one figure.'],
  ['Scholarships', 'A government scholarship can sit against tuition and stay off the bill unless it is rejected.'],
  ['Payment links', 'Each due can have a link. The pay page shows the institute, the student, the fee, and the service charge.'],
  ['Student list', 'Admission number, class, contact, and what is still pending, in one table.'],
  ['Receipts', 'A paid link becomes a receipt the office can find later.'],
  ['Settlements', 'See what the institute is due after a payment, separate from the service fee.'],
  ['Reminders', 'The office can follow students who still owe a fee.'],
  ['Roles', 'College admins run the institute. Accountants work the fee desk. A super admin connects colleges.'],
]

export function FeaturesPage() {
  return (
    <SitePage
      kicker="Product"
      title="What the office actually uses."
      lede="The product is the fee desk and the page a parent opens to pay. Nothing else has to be learned on the first day."
    >
      <dl className="divide-y divide-zinc-200 border-y border-zinc-200">
        {features.map(([title, text]) => (
          <div key={title} className="grid gap-2 py-5 sm:grid-cols-[14rem_1fr]">
            <dt className="font-medium text-zinc-950">{title}</dt>
            <dd className="text-sm leading-6 text-zinc-600">{text}</dd>
          </div>
        ))}
      </dl>
      <SiteCta />
    </SitePage>
  )
}
