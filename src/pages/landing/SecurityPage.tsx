import { SiteCta, SitePage } from '@/components/landing/SitePage'
import { LegalEntityLink } from '@/components/landing/LegalEntityLink'

export function SecurityPage() {
  return (
    <SitePage
      kicker="Security"
      title="Payments go through a regulated checkout."
      lede="EduRaPay does not ask a parent to transfer money to a personal account. The pay page opens a checkout operated for the institute."
    >
      <div className="max-w-2xl space-y-6 text-sm leading-7 text-zinc-600">
        <p>
          Card, UPI, and netbanking payments are taken by Razorpay on the EduRaPay pay page. The institute name, the student, and the fee are shown before anyone pays.
        </p>
        <p>
          College staff sign in to their own institute. A college admin does not see another college’s students. Platform administration is a separate role.
        </p>
        <p>
          EduRaPay is operated by <LegalEntityLink />. Merchant services are provided through that company. The privacy policy and the data deletion page describe what is stored and how to ask for it to be removed.
        </p>
      </div>
      <SiteCta />
    </SitePage>
  )
}
