import { Link, NavLink } from 'react-router-dom'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { BrandLogo } from '@/components/brand/BrandLogo'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/features', label: 'Product' },
  { to: '/security', label: 'Security' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export function LandingNav() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-5">
        <Link to="/" className="shrink-0" aria-label="EduRaPay home">
          <BrandLogo variant="full" size="sm" className="max-w-[160px]" />
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn('text-sm', isActive ? 'text-zinc-950' : 'text-zinc-500 hover:text-zinc-950')
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-4 md:flex">
          <Link to="/login" className="text-sm text-zinc-600 hover:text-zinc-950">
            Sign in
          </Link>
          <Link to="/contact" className="rounded-full bg-zinc-950 px-4 py-2 text-sm text-white hover:bg-zinc-800">
            Request a demo
          </Link>
        </div>
        <button type="button" className="md:hidden" aria-label="Menu" onClick={() => setOpen((value) => !value)}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open ? (
        <nav className="border-t border-zinc-200 px-5 py-3 md:hidden">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} onClick={() => setOpen(false)} className="block py-2.5 text-sm text-zinc-700">
              {item.label}
            </NavLink>
          ))}
          <Link to="/login" onClick={() => setOpen(false)} className="block py-2.5 text-sm text-zinc-700">
            Sign in
          </Link>
          <Link to="/contact" onClick={() => setOpen(false)} className="mt-2 block rounded-full bg-zinc-950 px-4 py-2 text-center text-sm text-white">
            Request a demo
          </Link>
        </nav>
      ) : null}
    </header>
  )
}
