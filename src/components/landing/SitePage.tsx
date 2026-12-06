import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function SitePage({
  kicker,
  title,
  lede,
  children,
}: {
  kicker?: string
  title: string
  lede?: string
  children?: ReactNode
}) {
  return (
    <article>
      <header className="bg-[#241a63] text-white">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20 lg:px-8">
          {kicker ? <p className="text-sm font-medium text-violet-200">{kicker}</p> : null}
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
          {lede ? <p className="mt-4 max-w-2xl text-lg leading-8 text-violet-100/85">{lede}</p> : null}
        </div>
      </header>
      {children ? <div className="mx-auto max-w-6xl px-5 py-14 lg:px-8">{children}</div> : null}
    </article>
  )
}

export function SiteCta() {
  return (
    <div className="mt-14 flex flex-wrap items-center gap-3">
      <Link to="/contact" className="rounded-md bg-violet-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-800">
        Request a demo
      </Link>
      <Link to="/login" className="rounded-md border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50">
        Sign in
      </Link>
    </div>
  )
}
