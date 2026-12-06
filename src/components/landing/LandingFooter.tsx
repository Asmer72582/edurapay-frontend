import { Link, NavLink } from 'react-router-dom'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { LegalEntityLink } from '@/components/landing/LegalEntityLink'
import { BRAND, LEGAL_ENTITY, LEGAL_POLICY_NAV } from '@/lib/brand'

const product = [
  { to: '/features', label: 'Product' },
  { to: '/solutions', label: 'Solutions' },
  { to: '/security', label: 'Security' },
  { to: '/faq', label: 'FAQ' },
]

const company = [
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
  { to: '/login', label: 'Sign in' },
  { to: '/blog', label: 'Blog' },
]

export function LandingFooter({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <footer className="mt-auto border-t border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-4 text-xs text-zinc-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {BRAND.name}. Operated by <LegalEntityLink variant="inherit" className="text-zinc-700" />.
          </p>
          <nav className="flex flex-wrap justify-center gap-x-4 gap-y-1">
            {LEGAL_POLICY_NAV.map((item) => (
              <NavLink key={item.to} to={item.to} className="hover:text-zinc-950">
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </footer>
    )
  }

  return (
    <footer className="mt-auto bg-[#160f3d] text-violet-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <BrandLogo variant="full" size="sm" className="mx-0 max-w-[160px]" />
          <p className="mt-4 max-w-sm text-sm leading-6 text-violet-200/80">
            Fee collection for schools and colleges. The institute sets the fee. Students pay from a link. The office keeps the record.
          </p>
          <p className="mt-4 text-sm leading-6 text-violet-200/70">
            Operated by <LegalEntityLink variant="inherit" className="text-white" />.
          </p>
        </div>
        <div className="lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">Product</p>
          <nav className="mt-4 space-y-2.5">
            {product.map((item) => (
              <Link key={item.to} to={item.to} className="block text-sm text-violet-100/80 hover:text-white">
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">Company</p>
          <nav className="mt-4 space-y-2.5">
            {company.map((item) => (
              <Link key={item.to} to={item.to} className="block text-sm text-violet-100/80 hover:text-white">
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="lg:col-span-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">Talk to us</p>
          <div className="mt-4 space-y-3 text-sm">
            <p>
              <span className="block text-violet-300">Support</span>
              <a className="text-white hover:underline" href={`mailto:${LEGAL_ENTITY.email}`}>{LEGAL_ENTITY.email}</a>
            </p>
            <p>
              <span className="block text-violet-300">Phone</span>
              <a className="text-white hover:underline" href="tel:+917558724597">{LEGAL_ENTITY.phone}</a>
            </p>
            <p className="leading-6 text-violet-100/70">{LEGAL_ENTITY.addressLine}</p>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-5 text-xs text-violet-200/70 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>
          <nav className="flex flex-wrap gap-x-4 gap-y-1">
            {LEGAL_POLICY_NAV.map((item) => (
              <NavLink key={item.to} to={item.to} className="hover:text-white">
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  )
}
