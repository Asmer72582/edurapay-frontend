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
    <article className="mx-auto max-w-5xl px-5 py-16 sm:py-20">
      <header className="max-w-2xl">
        {kicker ? <p className="text-sm text-zinc-500">{kicker}</p> : null}
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-zinc-950 sm:text-5xl">{title}</h1>
        {lede ? <p className="mt-4 text-lg leading-8 text-zinc-600">{lede}</p> : null}
      </header>
      {children ? <div className="mt-14">{children}</div> : null}
    </article>
  )
}

export function SiteCta() {
  return (
    <div className="mt-16 flex flex-wrap items-center gap-4 border-t border-zinc-200 pt-8">
      <Link to="/contact" className="rounded-full bg-zinc-950 px-5 py-2.5 text-sm text-white hover:bg-zinc-800">
        Request a demo
      </Link>
      <Link to="/login" className="text-sm text-zinc-600 hover:text-zinc-950">
        Sign in
      </Link>
    </div>
  )
}
