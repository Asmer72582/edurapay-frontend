import { DemoRequestForm } from '@/components/landing/DemoRequestForm'
import { SitePage } from '@/components/landing/SitePage'
import { LEGAL_ENTITY } from '@/lib/brand'

export function ContactPage() {
  return (
    <SitePage
      kicker="Contact"
      title="Ask for a demo."
      lede="Tell us the institute name and what you collect today. We reply with a time for a walkthrough."
    >
      <div className="grid items-start gap-12 lg:grid-cols-[1fr_16rem]">
        <DemoRequestForm />
        <aside className="space-y-4 text-sm text-zinc-600">
          <p>
            <a className="text-zinc-950 underline underline-offset-4" href={`mailto:${LEGAL_ENTITY.email}`}>{LEGAL_ENTITY.email}</a>
          </p>
          <p>
            <a className="text-zinc-950 underline underline-offset-4" href="tel:+917558724597">{LEGAL_ENTITY.phone}</a>
          </p>
          <p className="leading-6">{LEGAL_ENTITY.addressLine}</p>
        </aside>
      </div>
    </SitePage>
  )
}
