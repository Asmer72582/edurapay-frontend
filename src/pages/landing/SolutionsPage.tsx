import { SiteCta, SitePage } from '@/components/landing/SitePage'

export function SolutionsPage() {
  return (
    <SitePage
      kicker="Solutions"
      title="One product. Two kinds of institute."
      lede="The fee is different. The way a family pays is the same."
    >
      <div className="grid gap-12 sm:grid-cols-2">
        <section>
          <h2 className="text-xl font-semibold tracking-tight">Colleges</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-zinc-600">
            <li>Open, OBC, SC, ST, TFWS and the other categories you already print on a fee chart.</li>
            <li>Classes, departments, and first-year or direct second-year admission.</li>
            <li>Installments when the fee is collected in parts.</li>
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-semibold tracking-tight">Schools</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-zinc-600">
            <li>Term fees and one amount for a class.</li>
            <li>Transport as its own collection, with a fee for each stop.</li>
            <li>A short list of who has paid and who has not.</li>
          </ul>
        </section>
      </div>
      <SiteCta />
    </SitePage>
  )
}
