import { CalendarRange, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  academicYearFromRange,
  formatInr,
  monthKey,
  monthsBetween,
  parseMonthKey,
  type AcademicMonth,
} from '@/components/courses/course-fee-shared'
import type { BusStopTier } from '@/lib/bus-route'

type Props = {
  tiers: BusStopTier[]
  onChange: (tiers: BusStopTier[]) => void
  yearRange: { start: AcademicMonth; end: AcademicMonth }
  onYearRangeChange: (range: { start: AcademicMonth; end: AcademicMonth }) => void
}

export function BusStopTiersEditor({ tiers, onChange, yearRange, onYearRangeChange }: Props) {
  const monthCount = monthsBetween(yearRange.start, yearRange.end).length
  const academicYear = academicYearFromRange(yearRange.start, yearRange.end)
  const previewTiers = tiers.filter((t) => t.stop_name.trim() && t.annual_fee_inr > 0)

  const updateTier = (index: number, patch: Partial<BusStopTier>) => {
    onChange(tiers.map((t, i) => (i === index ? { ...t, ...patch } : t)))
  }

  const addTier = () => onChange([...tiers, { stop_name: '', annual_fee_inr: 0 }])

  const removeTier = (index: number) => {
    if (tiers.length <= 1) return
    onChange(tiers.filter((_, i) => i !== index))
  }

  return (
    <div className="grid gap-5 lg:grid-cols-5">
      <div className="space-y-4 rounded-2xl border border-border/60 bg-card p-5 shadow-sm lg:col-span-2">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300">
            <CalendarRange className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">Fee period</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {monthCount} monthly installment{monthCount === 1 ? '' : 's'} · {academicYear}
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">Start month</Label>
            <input
              type="month"
              aria-label="Start month"
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30"
              value={monthKey(yearRange.start)}
              onChange={(e) => {
                const next = parseMonthKey(e.target.value)
                if (!next) return
                onYearRangeChange({
                  start: next,
                  end:
                    next.year * 12 + next.month > yearRange.end.year * 12 + yearRange.end.month
                      ? next
                      : yearRange.end,
                })
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-muted-foreground">End month</Label>
            <input
              type="month"
              aria-label="End month"
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30"
              value={monthKey(yearRange.end)}
              min={monthKey(yearRange.start)}
              onChange={(e) => {
                const next = parseMonthKey(e.target.value)
                if (!next) return
                const startIdx = yearRange.start.year * 12 + yearRange.start.month
                const endIdx = next.year * 12 + next.month
                onYearRangeChange({
                  start: yearRange.start,
                  end: endIdx < startIdx ? yearRange.start : next,
                })
              }}
            />
          </div>
        </div>

        <p className="rounded-lg bg-muted/40 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
          Each stop&apos;s annual fee is split evenly across every month in this range.
        </p>
      </div>

      <div className="space-y-4 rounded-2xl border border-border/60 bg-card p-5 shadow-sm lg:col-span-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-foreground">Stops & annual fees</p>
            <p className="mt-0.5 text-xs text-muted-foreground">One fee tier per pickup point on this route.</p>
          </div>
          <Button type="button" variant="outline" size="sm" className="shrink-0 rounded-lg" onClick={addTier}>
            <Plus className="mr-1.5 h-4 w-4" />
            Add stop
          </Button>
        </div>

        <div className="overflow-hidden rounded-xl border border-border/50">
          <div className="grid grid-cols-[minmax(0,1fr)_180px_44px] gap-3 border-b border-border/50 bg-muted/30 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            <span>Stop / pickup point</span>
            <span className="text-right">Annual fee (INR)</span>
            <span />
          </div>
          <div className="divide-y divide-border/40">
            {tiers.map((tier, index) => (
              <div
                key={index}
                className="grid grid-cols-[minmax(0,1fr)_180px_44px] items-center gap-3 px-4 py-3"
              >
                <Input
                  className="h-10 rounded-lg"
                  placeholder="e.g. Khed, Dasturi, Dapoli"
                  value={tier.stop_name}
                  onChange={(e) => updateTier(index, { stop_name: e.target.value })}
                />
                <Input
                  type="number"
                  min={0}
                  className="h-10 rounded-lg text-right tabular-nums"
                  placeholder="0"
                  value={tier.annual_fee_inr || ''}
                  onChange={(e) => updateTier(index, { annual_fee_inr: Number(e.target.value) || 0 })}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 rounded-lg"
                  onClick={() => removeTier(index)}
                  disabled={tiers.length <= 1}
                  aria-label="Remove stop"
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </div>
            ))}
          </div>
        </div>

        {previewTiers.length > 0 && monthCount > 0 && (
          <div className="rounded-xl border border-violet-200/60 bg-violet-50/40 p-4 dark:border-violet-900/40 dark:bg-violet-950/20">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-violet-800 dark:text-violet-300">
              Preview
            </p>
            <ul className="space-y-2">
              {previewTiers.map((t) => (
                <li key={t.stop_name} className="flex items-center justify-between gap-4 text-sm">
                  <span className="font-medium text-foreground">{t.stop_name}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {formatInr(t.annual_fee_inr)}/yr · {formatInr(Math.round(t.annual_fee_inr / monthCount))}/mo ×{' '}
                    {monthCount}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
