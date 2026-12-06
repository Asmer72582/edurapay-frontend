import { SiteCta, SitePage } from '@/components/landing/SitePage'
import { LegalEntityLink } from '@/components/landing/LegalEntityLink'
import { LegalEntityNotice } from '@/components/landing/LegalEntityNotice'
import { LEGAL_ENTITY } from '@/lib/brand'

export function AboutPage() {
  return (
    <SitePage
      kicker="About"
      title="Built for the accounts office, not for a brochure."
      lede="EduRaPay is a fee collection product for schools and colleges. The people who run it are the same people who answer the support line."
    >
      <div className="max-w-2xl space-y-6 text-sm leading-7 text-zinc-600">
        <p>
          The product is made and operated by <LegalEntityLink />. Institutes use it to publish a fee, send a payment link, and keep a record of what was paid.
        </p>
        <p>
          The office is in Ratnagiri, Maharashtra. {LEGAL_ENTITY.addressLine}
        </p>
        <LegalEntityNotice />
      </div>
      <SiteCta />
    </SitePage>
  )
}
