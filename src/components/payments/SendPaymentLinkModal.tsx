import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  Check,
  ChevronDown,
  Loader2,
  Search,
  Send,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SelectField } from '@/components/ui/select-field'
import { useCourseOptions, useOutstandingPaymentLinkCount, usePaymentLinkPreview, useSendPaymentLinks, useStudents } from '@/hooks/useApi'
import { useDebouncedValue } from '@/lib/useDebouncedValue'
import { formatInr } from '@/lib/institute-mock'
import {
  buildPaymentLinkScopeOptions,
  parsePaymentLinkScope,
  studentMatchesPaymentLinkScope,
} from '@/lib/bus-route'
import type { InstallmentStrategy } from '@/types/payment-link'
import { cn } from '@/lib/utils'

type FeeChoice = 'auto' | 'all_outstanding' | 'specific_month'
type BalanceFilter = 'all' | 'with_balance'

const FEE_CHOICES: { value: FeeChoice; label: string }[] = [
  { value: 'auto', label: 'Next due' },
  { value: 'all_outstanding', label: 'All dues' },
  { value: 'specific_month', label: 'By month' },
]

const EXPIRY_OPTIONS = [
  { value: '7', label: '7 days' },
  { value: '14', label: '14 days' },
  { value: '30', label: '30 days' },
  { value: '60', label: '60 days' },
]

function currentDueMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

function buildDueMonthOptions() {
  const options: { value: string; label: string }[] = []
  const now = new Date()
  for (let offset = -6; offset <= 18; offset += 1) {
    const d = new Date(now.getFullYear(), now.getMonth() + offset, 1)
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
    options.push({ value, label })
  }
  return options
}

const DUE_MONTH_OPTIONS = buildDueMonthOptions()

function toId(s: Record<string, unknown>) {
  return String(s.id ?? s._id ?? '')
}

function studentName(s: Record<string, unknown>) {
  return `${String(s.first_name ?? '')} ${String(s.last_name ?? '')}`.trim() || 'Student'
}

function studentBalance(s: Record<string, unknown>) {
  const summary = s.fee_summary as { fees_total?: number; fees_paid?: number } | undefined
  if (summary) return Math.max(0, Number(summary.fees_total ?? 0) - Number(summary.fees_paid ?? 0))
  return Number(s.balance_due ?? s.outstanding ?? 0)
}

function feeTypeSummary(feeChoice: FeeChoice, dueMonth: string) {
  if (feeChoice === 'specific_month') {
    const month = DUE_MONTH_OPTIONS.find((o) => o.value === dueMonth)?.label ?? dueMonth
    return `Fees due in ${month}`
  }
  if (feeChoice === 'all_outstanding') return 'All outstanding fees'
  return 'Next due installment'
}

function FeePill({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
        active
          ? 'border-violet-500 bg-violet-600 text-white shadow-sm'
          : 'border-border/70 bg-background text-muted-foreground hover:border-violet-300 hover:text-foreground',
      )}
    >
      {label}
    </button>
  )
}

function FilterChip({
  label,
  onRemove,
}: {
  label: string
  onRemove?: () => void
}) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-800">
      {label}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="rounded-full p-0.5 hover:bg-violet-200/80"
          aria-label={`Remove ${label} filter`}
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </span>
  )
}

function NotifyPill({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors',
        active
          ? 'border-violet-500 bg-violet-100 text-violet-800'
          : 'border-border/70 bg-background text-muted-foreground hover:border-violet-200',
      )}
    >
      {active && <Check className="mr-1 h-3 w-3" />}
      {label}
    </button>
  )
}

function SelectionSidebar({
  sendToAll,
  outstandingCount,
  outstandingCountLoading,
  scopeLabel,
  feeSummary,
  selectedIds,
  studentById,
  singlePreview,
  previewLoading,
  previewError,
  onRemoveStudent,
  onClearAll,
  onExitBulk,
}: {
  sendToAll: boolean
  outstandingCount?: number
  outstandingCountLoading: boolean
  scopeLabel: string
  feeSummary: string
  selectedIds: string[]
  studentById: Record<string, Record<string, unknown>>
  singlePreview?: {
    amount: number
    period: string
    studentName: string
  } | null
  previewLoading: boolean
  previewError?: string
  onRemoveStudent: (id: string) => void
  onClearAll: () => void
  onExitBulk: () => void
}) {
  const selectedTotal = selectedIds.reduce((sum, id) => {
    const s = studentById[id]
    return sum + (s ? studentBalance(s) : 0)
  }, 0)

  const hasSelection = sendToAll || selectedIds.length > 0

  return (
    <aside className="flex min-h-[320px] flex-col rounded-xl border border-violet-200/70 bg-gradient-to-b from-violet-50/80 to-card lg:min-h-0">
      <div className="border-b border-violet-200/50 px-4 py-3">
        <p className="text-sm font-semibold text-foreground">Send summary</p>
        <p className="mt-0.5 text-xs text-muted-foreground">Review who gets the link and which fees apply.</p>
      </div>

      <div className="space-y-2 border-b border-violet-200/40 px-4 py-3">
        <div className="rounded-lg bg-white/70 px-3 py-2 dark:bg-background/50">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Collection</p>
          <p className="mt-0.5 text-sm font-medium text-foreground">{scopeLabel}</p>
        </div>
        <div className="rounded-lg bg-white/70 px-3 py-2 dark:bg-background/50">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Fee type</p>
          <p className="mt-0.5 text-sm font-medium text-foreground">{feeSummary}</p>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col px-4 py-3">
        {!hasSelection ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 py-6 text-center text-sm text-muted-foreground">
            <p>No students selected yet.</p>
            <p className="text-xs">Pick from the list or use &ldquo;All with balance&rdquo;.</p>
          </div>
        ) : sendToAll ? (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-violet-900">
              {outstandingCountLoading
                ? 'Counting students…'
                : typeof outstandingCount === 'number'
                  ? `${outstandingCount.toLocaleString('en-IN')} students with balance`
                  : 'All students with balance'}
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Each student receives a link for their own {feeSummary.toLowerCase()}.
            </p>
            <Button type="button" variant="outline" size="sm" className="w-full rounded-lg" onClick={onExitBulk}>
              Pick individuals instead
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-muted-foreground">
                {selectedIds.length} student{selectedIds.length === 1 ? '' : 's'}
              </p>
              <button type="button" onClick={onClearAll} className="text-xs font-medium text-violet-700 hover:underline">
                Clear all
              </button>
            </div>
            <ul className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-0.5">
              {selectedIds.map((id) => {
                const s = studentById[id]
                if (!s) {
                  return (
                    <li key={id} className="rounded-lg border border-border/60 bg-background px-3 py-2 text-xs text-muted-foreground">
                      Student {id.slice(0, 8)}…
                    </li>
                  )
                }
                return (
                  <li
                    key={id}
                    className="flex items-start gap-2 rounded-lg border border-border/60 bg-background px-3 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{studentName(s)}</p>
                      {s.roll_no ? (
                        <p className="text-xs text-muted-foreground">Roll {String(s.roll_no)}</p>
                      ) : null}
                      <p className="mt-0.5 text-xs text-violet-700">{feeSummary}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="text-sm font-semibold tabular-nums text-rose-600">
                        {formatInr(studentBalance(s))}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveStudent(id)}
                        className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                        aria-label={`Remove ${studentName(s)}`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
            {selectedIds.length > 1 && (
              <p className="mt-2 border-t border-violet-200/50 pt-2 text-xs text-muted-foreground">
                Total outstanding shown:{' '}
                <span className="font-semibold text-foreground">{formatInr(selectedTotal)}</span>
                <span className="block">Link amount is calculated per student at send time.</span>
              </p>
            )}
          </>
        )}
      </div>

      {selectedIds.length === 1 && !sendToAll && (
        <div className="border-t border-violet-200/50 px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-violet-700">Link preview</p>
          {previewLoading ? (
            <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Calculating…
            </div>
          ) : singlePreview ? (
            <div className="mt-1">
              <p className="text-2xl font-bold tabular-nums text-violet-950">{formatInr(singlePreview.amount)}</p>
              <p className="text-xs text-violet-800/80">{singlePreview.period}</p>
            </div>
          ) : previewError ? (
            <div className="mt-2 flex items-start gap-1.5 text-xs text-amber-800">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{previewError}</span>
            </div>
          ) : null}
        </div>
      )}
    </aside>
  )
}

export function SendPaymentLinkModal({
  open,
  onClose,
  onSent,
  presetStudentId,
  presetCourseId,
}: {
  open: boolean
  onClose: () => void
  onSent: () => void
  presetStudentId?: string
  presetCourseId?: string
}) {
  const [search, setSearch] = useState('')
  const [scope, setScope] = useState('')
  const [balanceFilter, setBalanceFilter] = useState<BalanceFilter>('with_balance')
  const [selected, setSelected] = useState<string[]>([])
  const [studentById, setStudentById] = useState<Record<string, Record<string, unknown>>>({})
  const [sendToAll, setSendToAll] = useState(false)
  const [feeChoice, setFeeChoice] = useState<FeeChoice>('auto')
  const [dueMonth, setDueMonth] = useState(currentDueMonth)
  const [expiresInDays, setExpiresInDays] = useState('30')
  const [customNote, setCustomNote] = useState('')
  const [allowPartial, setAllowPartial] = useState(true)
  const [notifyEmail, setNotifyEmail] = useState(true)
  const [notifyWhatsapp, setNotifyWhatsapp] = useState(true)
  const [showMore, setShowMore] = useState(false)

  const installmentStrategy: InstallmentStrategy =
    feeChoice === 'specific_month' ? 'specific_month' : feeChoice

  const debouncedSearch = useDebouncedValue(search, 300)
  const { data: coursesData, isLoading: coursesLoading } = useCourseOptions({ enabled: open })
  const { data: studentsData, isLoading: studentsLoading } = useStudents(debouncedSearch, 1, 100, { enabled: open })
  const send = useSendPaymentLinks()
  const feeScope = useMemo(() => parsePaymentLinkScope(scope), [scope])

  const { data: outstandingCountData, isLoading: outstandingCountLoading } = useOutstandingPaymentLinkCount(
    feeScope,
    open,
  )
  const outstandingCount = outstandingCountData?.data?.count

  const collections = useMemo(() => {
    const rows = (coursesData?.data?.data ?? []) as Record<string, unknown>[]
    return rows.filter((c) => (c.status ?? 'active') !== 'archived')
  }, [coursesData])

  const scopeOptions = useMemo(
    () => buildPaymentLinkScopeOptions(collections).map((o) => ({ value: o.value, label: o.label })),
    [collections],
  )

  const busScopeOptions = useMemo(
    () => buildPaymentLinkScopeOptions(collections).filter((o) => o.kind === 'bus'),
    [collections],
  )

  const scopeLabel = useMemo(() => {
    if (!scope) return 'All collections'
    return scopeOptions.find((o) => o.value === scope)?.label ?? 'Selected scope'
  }, [scope, scopeOptions])

  const feeSummary = useMemo(() => feeTypeSummary(feeChoice, dueMonth), [feeChoice, dueMonth])

  useEffect(() => {
    const rows = (studentsData?.data?.data ?? []) as Record<string, unknown>[]
    if (rows.length === 0) return
    setStudentById((prev) => {
      const next = { ...prev }
      for (const s of rows) {
        next[toId(s)] = s
      }
      return next
    })
  }, [studentsData])

  const enrolled = useMemo(() => {
    const rows = (studentsData?.data?.data ?? []) as Record<string, unknown>[]
    return rows
      .filter((s) =>
        studentMatchesPaymentLinkScope(
          { course_ids: (s.course_ids as string[]) ?? [] },
          scope,
          collections,
        ),
      )
      .filter((s) => (balanceFilter === 'with_balance' ? studentBalance(s) > 0 : true))
  }, [studentsData, scope, collections, balanceFilter])

  const enrolledIds = useMemo(() => enrolled.map(toId), [enrolled])
  const singleStudentId = !sendToAll && selected.length === 1 ? selected[0] : ''

  const previewFilters = useMemo(
    () => ({
      course_id: feeScope.course_id,
      route_group: feeScope.route_group,
      installment_strategy: installmentStrategy,
      due_month: feeChoice === 'specific_month' ? dueMonth : undefined,
    }),
    [feeScope, installmentStrategy, feeChoice, dueMonth],
  )

  const { data: previewData, isFetching: previewLoading } = usePaymentLinkPreview(
    singleStudentId,
    previewFilters,
    open && !!singleStudentId,
  )
  const preview = previewData?.data

  const singlePreview =
    preview?.ok && preview.preview
      ? {
          amount:
            preview.preview.fee_amount_inr ??
            preview.preview.institute_base_inr ??
            preview.preview.gross_inr ??
            0,
          period: String(preview.preview.period_label ?? ''),
          studentName: studentName(studentById[singleStudentId] ?? {}),
        }
      : null

  useEffect(() => {
    if (!open) return
    setSearch('')
    setScope(presetCourseId ?? '')
    setBalanceFilter('with_balance')
    setSelected(presetStudentId ? [presetStudentId] : [])
    setStudentById({})
    setSendToAll(false)
    setFeeChoice('auto')
    setDueMonth(currentDueMonth())
    setExpiresInDays('30')
    setCustomNote('')
    setAllowPartial(true)
    setNotifyEmail(true)
    setNotifyWhatsapp(true)
    setShowMore(false)
  }, [open, presetStudentId, presetCourseId])

  const toggleStudent = (id: string) => {
    setSendToAll(false)
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const removeStudent = (id: string) => {
    setSelected((prev) => prev.filter((x) => x !== id))
  }

  const selectAllShown = () => {
    setSendToAll(false)
    setSelected(enrolledIds)
  }

  const apiMode = sendToAll ? 'bulk' : selected.length === 1 ? 'single' : 'multiple'

  const submitLabel = useMemo(() => {
    if (send.isPending) return 'Sending…'
    if (sendToAll) {
      if (outstandingCountLoading) return 'Send to all with balance'
      if (typeof outstandingCount === 'number') {
        return `Send to ${outstandingCount.toLocaleString('en-IN')} student${outstandingCount === 1 ? '' : 's'}`
      }
      return 'Send to all with balance'
    }
    if (selected.length > 1) return `Send ${selected.length} links`
    if (selected.length === 1) return 'Send payment link'
    return 'Select students'
  }, [send.isPending, sendToAll, selected.length, outstandingCount, outstandingCountLoading])

  const singleBlocked =
    apiMode === 'single' && !!singleStudentId && !previewLoading && preview?.ok === false

  const canSubmit =
    !send.isPending &&
    !singleBlocked &&
    (sendToAll ? !outstandingCountLoading && (outstandingCount ?? 0) > 0 : selected.length > 0)

  const submit = async () => {
    try {
      const body: Record<string, unknown> = {
        mode: apiMode,
        installment_strategy: installmentStrategy,
        expires_in_days: Number(expiresInDays),
        custom_note: customNote.trim() || undefined,
        allow_partial: allowPartial,
        notify_email: notifyEmail,
        notify_whatsapp: notifyWhatsapp,
      }
      if (feeScope.course_id) body.course_id = feeScope.course_id
      if (feeScope.route_group) body.route_group = feeScope.route_group
      if (feeChoice === 'specific_month') body.due_month = dueMonth
      if (apiMode === 'single') body.student_id = selected[0]
      if (apiMode === 'multiple') body.student_ids = selected

      const res = await send.mutateAsync(body)
      const payload = res.data as {
        count?: number
        warnings?: string[]
        async?: boolean
        total_students?: number
      }
      if (payload?.async) {
        const total = payload.total_students ?? payload.count
        toast.success(res.message || 'Payment links queued', {
          description: `Processing ${typeof total === 'number' ? total.toLocaleString('en-IN') : '—'} students in the background.`,
          duration: 8000,
        })
      } else {
        toast.success(res.message || `Sent ${payload?.count ?? 0} link(s)`, {
          description: payload?.warnings?.[0],
          duration: payload?.warnings?.length ? 8000 : 4000,
        })
      }
      onSent()
      onClose()
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } }
      toast.error(axiosErr.response?.data?.message ?? 'Could not send payment links.')
    }
  }

  const activeFilterCount =
    (scope ? 1 : 0) + (balanceFilter === 'with_balance' ? 1 : 0) + (search.trim() ? 1 : 0)

  const footer = (
    <>
      <div className="mr-auto hidden items-center gap-2 sm:flex">
        <NotifyPill label="Email" active={notifyEmail} onClick={() => setNotifyEmail((v) => !v)} />
        <NotifyPill label="WhatsApp" active={notifyWhatsapp} onClick={() => setNotifyWhatsapp((v) => !v)} />
      </div>
      <Button variant="outline" className="rounded-xl" onClick={onClose} disabled={send.isPending}>
        Cancel
      </Button>
      <Button
        className="min-w-[180px] gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600"
        onClick={submit}
        disabled={!canSubmit}
      >
        {send.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {submitLabel}
      </Button>
    </>
  )

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Send payment link"
      description="Search, filter, and review selections before sending."
      size="2xl"
      footer={footer}
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(260px,300px)] lg:items-start">
        {/* Main column */}
        <div className="min-w-0 space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or roll number"
                className="h-10 rounded-xl border-border/60 bg-background pl-9"
              />
            </div>
            <SelectField
              value={scope}
              onChange={(next) => {
                setScope(next)
                setSelected([])
                setSendToAll(false)
              }}
              options={scopeOptions}
              disabled={coursesLoading}
              truncate={false}
              aria-label="Fee collection"
              className="h-10 min-w-[180px] rounded-xl sm:w-52"
            />
          </div>

          {busScopeOptions.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-muted-foreground">Bus:</span>
              <button
                type="button"
                onClick={() => {
                  setScope('')
                  setSelected([])
                  setSendToAll(false)
                }}
                className={cn(
                  'rounded-full border px-2.5 py-1 text-xs font-medium transition-colors',
                  !scope
                    ? 'border-violet-500 bg-violet-100 text-violet-800'
                    : 'border-border/70 text-muted-foreground hover:border-violet-200',
                )}
              >
                All
              </button>
              {busScopeOptions.map((bus) => (
                <button
                  key={bus.value}
                  type="button"
                  onClick={() => {
                    setScope(bus.value)
                    setSelected([])
                    setSendToAll(false)
                  }}
                  className={cn(
                    'rounded-full border px-2.5 py-1 text-xs font-medium transition-colors',
                    scope === bus.value
                      ? 'border-violet-500 bg-violet-100 text-violet-800'
                      : 'border-border/70 text-muted-foreground hover:border-violet-200',
                  )}
                >
                  {bus.label}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Fees</span>
            {FEE_CHOICES.map((f) => (
              <FeePill
                key={f.value}
                label={f.label}
                active={feeChoice === f.value}
                onClick={() => setFeeChoice(f.value)}
              />
            ))}
            {feeChoice === 'specific_month' && (
              <SelectField
                value={dueMonth}
                onChange={setDueMonth}
                options={DUE_MONTH_OPTIONS}
                truncate={false}
                aria-label="Due month"
                className="h-8 w-36 text-xs"
              />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <FeePill
              label="With balance only"
              active={balanceFilter === 'with_balance'}
              onClick={() => setBalanceFilter((f) => (f === 'with_balance' ? 'all' : 'with_balance'))}
            />
            {activeFilterCount > 0 && (
              <span className="text-xs text-muted-foreground">
                {enrolled.length} student{enrolled.length === 1 ? '' : 's'} match
                {activeFilterCount > 1 ? ` · ${activeFilterCount} filters` : ''}
              </span>
            )}
          </div>

          {(scope || balanceFilter === 'with_balance' || search.trim()) && (
            <div className="flex flex-wrap gap-1.5">
              {search.trim() && (
                <FilterChip label={`Search: ${search.trim()}`} onRemove={() => setSearch('')} />
              )}
              {scope && (
                <FilterChip
                  label={scopeLabel}
                  onRemove={() => {
                    setScope('')
                    setSelected([])
                    setSendToAll(false)
                  }}
                />
              )}
              {balanceFilter === 'with_balance' && (
                <FilterChip label="With balance" onRemove={() => setBalanceFilter('all')} />
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 border-b border-border/50 pb-2">
            <Button type="button" variant="outline" size="sm" className="h-8 rounded-lg text-xs" onClick={selectAllShown}>
              Select all shown ({enrolled.length})
            </Button>
            <button
              type="button"
              onClick={() => {
                setSendToAll(true)
                setSelected([])
              }}
              className={cn(
                'rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
                sendToAll
                  ? 'border-violet-500 bg-violet-50 text-violet-800'
                  : 'border-border/70 text-muted-foreground hover:border-violet-200',
              )}
            >
              {outstandingCountLoading
                ? 'All with balance…'
                : typeof outstandingCount === 'number'
                  ? `All with balance (${outstandingCount})`
                  : 'All with balance'}
            </button>
          </div>

          {!sendToAll && (
            <ul className="max-h-[min(300px,42vh)] overflow-y-auto rounded-xl border border-border/60">
              {studentsLoading ? (
                <li className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading students…
                </li>
              ) : enrolled.length === 0 ? (
                <li className="px-4 py-12 text-center text-sm text-muted-foreground">
                  No students match your filters.
                  {(scope || balanceFilter === 'with_balance') && (
                    <button
                      type="button"
                      className="mt-2 block w-full text-violet-700 hover:underline"
                      onClick={() => {
                        setScope('')
                        setBalanceFilter('all')
                      }}
                    >
                      Clear filters
                    </button>
                  )}
                </li>
              ) : (
                enrolled.map((s) => {
                  const id = toId(s)
                  const active = selected.includes(id)
                  const balance = studentBalance(s)
                  const roll = s.roll_no ? String(s.roll_no) : ''

                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => toggleStudent(id)}
                        className={cn(
                          'flex w-full items-center gap-3 border-b border-border/30 px-4 py-3 text-left transition-colors last:border-0 hover:bg-muted/30',
                          active && 'bg-violet-50/90 dark:bg-violet-950/20',
                        )}
                      >
                        <span
                          className={cn(
                            'flex h-5 w-5 shrink-0 items-center justify-center rounded border',
                            active ? 'border-violet-600 bg-violet-600 text-white' : 'border-border',
                          )}
                        >
                          {active && <Check className="h-3 w-3" strokeWidth={3} />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold leading-snug">{studentName(s)}</span>
                          {roll && <span className="text-xs text-muted-foreground">Roll {roll}</span>}
                        </span>
                        {balance > 0 && (
                          <span className="shrink-0 text-sm font-semibold tabular-nums text-rose-600">
                            {formatInr(balance)}
                          </span>
                        )}
                      </button>
                    </li>
                  )
                })
              )}
            </ul>
          )}

          {sendToAll && (
            <div className="rounded-xl border border-dashed border-violet-300/60 bg-muted/15 px-4 py-8 text-center text-sm text-muted-foreground">
              Bulk mode — see summary on the right. Student list hidden.
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 sm:hidden">
            <NotifyPill label="Email" active={notifyEmail} onClick={() => setNotifyEmail((v) => !v)} />
            <NotifyPill label="WhatsApp" active={notifyWhatsapp} onClick={() => setNotifyWhatsapp((v) => !v)} />
          </div>

          <button
            type="button"
            onClick={() => setShowMore((v) => !v)}
            className="flex w-full items-center justify-between rounded-lg px-1 py-1 text-sm text-muted-foreground hover:text-foreground"
          >
            More options
            <ChevronDown className={cn('h-4 w-4 transition-transform', showMore && 'rotate-180')} />
          </button>

          {showMore && (
            <div className="grid gap-3 rounded-xl border border-border/60 bg-muted/15 p-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Link expires</Label>
                <SelectField
                  value={expiresInDays}
                  onChange={setExpiresInDays}
                  options={EXPIRY_OPTIONS}
                  truncate={false}
                  aria-label="Link expiry"
                />
              </div>
              <label className="flex items-start gap-2 text-sm sm:col-span-2">
                <input
                  type="checkbox"
                  className="mt-0.5 rounded"
                  checked={allowPartial}
                  onChange={(e) => setAllowPartial(e.target.checked)}
                />
                <span>
                  <span className="font-medium">Allow partial payment</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">Student can pay less than full amount.</span>
                </span>
              </label>
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs text-muted-foreground">Note to student (optional)</Label>
                <Input
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  maxLength={500}
                  placeholder="e.g. Please pay before the due date"
                  className="h-10 rounded-xl text-sm"
                />
              </div>
            </div>
          )}
        </div>

        {/* Side summary */}
        <SelectionSidebar
          sendToAll={sendToAll}
          outstandingCount={outstandingCount}
          outstandingCountLoading={outstandingCountLoading}
          scopeLabel={scopeLabel}
          feeSummary={feeSummary}
          selectedIds={selected}
          studentById={studentById}
          singlePreview={singlePreview}
          previewLoading={previewLoading}
          previewError={preview?.ok === false ? preview.error : undefined}
          onRemoveStudent={removeStudent}
          onClearAll={() => {
            setSelected([])
            setSendToAll(false)
          }}
          onExitBulk={() => setSendToAll(false)}
        />
      </div>
    </Modal>
  )
}
