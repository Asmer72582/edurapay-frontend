import { Link, NavLink } from 'react-router-dom'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/features', label: 'Product' },
  { to: '/solutions', label: 'Solutions' },
  { to: '/security', label: 'Security' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export function LandingNav() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-6 px-5 lg:px-8">
        <Link to="/" className="shrink-0" aria-label="EduRaPay home">
          <BrandLogo variant="full" size="sm" className="max-w-[148px]" />
        </Link>
        <nav className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn('text-[15px]', isActive ? 'font-medium text-violet-700' : 'text-zinc-700 hover:text-violet-700')
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-5 lg:flex">
          <Link to="/login" className="text-sm text-zinc-600 hover:text-zinc-950">
            Sign in
          </Link>
          <Link
            to="/contact"
            className="rounded-md bg-violet-700 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-violet-800"
          >
            Request a demo
          </Link>
        </div>
        <button type="button" className="lg:hidden" aria-label="Menu" onClick={() => setOpen((value) => !value)}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open ? (
        <nav className="border-t border-zinc-200 bg-white px-5 py-3 lg:hidden">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} onClick={() => setOpen(false)} className="block py-2.5 text-sm text-zinc-800">
              {item.label}
            </NavLink>
          ))}
          <Link to="/login" onClick={() => setOpen(false)} className="block py-2.5 text-sm text-zinc-800">
            Sign in
          </Link>
          <Link
            to="/contact"
            onClick={() => setOpen(false)}
            className="mt-2 block rounded-md bg-violet-700 px-4 py-2.5 text-center text-sm font-medium text-white"
          >
            Request a demo
          </Link>
        </nav>
      ) : null}
    </header>
  )
}
