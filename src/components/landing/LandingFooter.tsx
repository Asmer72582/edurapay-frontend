import { NavLink } from 'react-router-dom'
import { LegalEntityLink } from '@/components/landing/LegalEntityLink'
import { BRAND, LEGAL_ENTITY, LEGAL_POLICY_NAV } from '@/lib/brand'

const links = [
  { to: '/features', label: 'Product' },
  { to: '/solutions', label: 'Solutions' },
  { to: '/security', label: 'Security' },
  { to: '/faq', label: 'FAQ' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export function LandingFooter({ compact = false }: { compact?: boolean }) {
  return (
    <footer className="mt-auto border-t border-zinc-200 bg-white">
      <div className="mx-auto max-w-5xl px-5 py-8">
        {compact ? null : (
          <div className="flex flex-col gap-6 pb-8 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-sm">
              <p className="text-sm font-medium text-zinc-950">{BRAND.name}</p>
              <p className="mt-2 text-sm leading-6 text-zinc-500">
                Fee collection for schools and colleges. Students pay from a link. The institute sees what is collected.
              </p>
            </div>
            <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-zinc-600">
              {links.map((item) => (
                <NavLink key={item.to} to={item.to} className="hover:text-zinc-950">
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
        )}
        <div className="flex flex-col gap-3 border-t border-zinc-100 pt-5 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {BRAND.name}. Operated by <LegalEntityLink variant="inherit" className="text-zinc-700" />.
          </p>
          <nav className="flex flex-wrap gap-x-4 gap-y-1">
            {LEGAL_POLICY_NAV.map((item) => (
              <NavLink key={item.to} to={item.to} className="hover:text-zinc-950">
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
        {compact ? null : (
          <p className="mt-3 text-xs leading-5 text-zinc-400">
            <a className="hover:text-zinc-700" href={`mailto:${LEGAL_ENTITY.email}`}>{LEGAL_ENTITY.email}</a>
            {' · '}
            <a className="hover:text-zinc-700" href="tel:+917558724597">{LEGAL_ENTITY.phone}</a>
            {' · '}
            {LEGAL_ENTITY.addressLine}
          </p>
        )}
      </div>
    </footer>
  )
}
