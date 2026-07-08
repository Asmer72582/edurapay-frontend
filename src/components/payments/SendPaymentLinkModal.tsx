import { useEffect, useMemo, useState } from 'react'
import { Check, ChevronDown, Info, Loader2, Search, Send } from 'lucide-react'
import { toast } from 'sonner'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SelectField } from '@/components/ui/select-field'
import { useCourseOptions, useOutstandingPaymentLinkCount, useSendPaymentLinks, useStudents } from '@/hooks/useApi'
import { useDebouncedValue } from '@/lib/useDebouncedValue'
import { formatInr } from '@/lib/institute-mock'
import { buildPaymentLinkScopeOptions, parsePaymentLinkScope, studentMatchesPaymentLinkScope } from '@/lib/bus-route'
import type { InstallmentStrategy } from '@/types/payment-link'
import { cn } from '@/lib/utils'

type FeeChoice = 'auto' | 'all_outstanding' | 'specific_month'

const FEE_CHOICES: { value: FeeChoice; label: string }[] = [
  { value: 'auto', label: 'Next due' },
  { value: 'all_outstanding', label: 'All dues' },
  { value: 'specific_month', label: 'By month' },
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
  const [selected, setSelected] = useState<string[]>([])
  const [studentById, setStudentById] = useState<Record<string, Record<string, unknown>>>({})
  const [feeChoice, setFeeChoice] = useState<FeeChoice>('auto')
  const [dueMonth, setDueMonth] = useState(currentDueMonth)
  const [useCustomFee, setUseCustomFee] = useState(false)
  const [customFeeLabel, setCustomFeeLabel] = useState('')
  const [customFeeAmount, setCustomFeeAmount] = useState('')
  const [customFeeDescription, setCustomFeeDescription] = useState('')
  const [showCustomFeeInfo, setShowCustomFeeInfo] = useState(false)
  const [showMoreActions, setShowMoreActions] = useState(false)
  const [notifyEmail, setNotifyEmail] = useState(true)
  const [notifyWhatsapp, setNotifyWhatsapp] = useState(true)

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

  const feeSummary = useMemo(() => feeTypeSummary(feeChoice, dueMonth), [feeChoice, dueMonth])
  const customFeeAmountValue = Number(customFeeAmount || 0)
  const customFeeValid = useCustomFee && customFeeLabel.trim().length > 0 && customFeeAmountValue > 0

  useEffect(() => {
    const rows = (studentsData?.data?.data ?? []) as Record<string, unknown>[]
    if (rows.length === 0) return
    setStudentById((prev) => {
      const next = { ...prev }
      for (const s of rows) next[toId(s)] = s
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
      .filter((s) => (useCustomFee ? true : studentBalance(s) > 0))
  }, [studentsData, scope, collections, useCustomFee])

  useEffect(() => {
    if (!open) return
    setSearch('')
    setScope(presetCourseId ?? '')
    setSelected(presetStudentId ? [presetStudentId] : [])
    setStudentById({})
    setFeeChoice('auto')
    setDueMonth(currentDueMonth())
    setUseCustomFee(false)
    setCustomFeeLabel('')
    setCustomFeeAmount('')
    setCustomFeeDescription('')
    setShowCustomFeeInfo(false)
    setShowMoreActions(false)
    setNotifyEmail(true)
    setNotifyWhatsapp(true)
  }, [open, presetStudentId, presetCourseId])

  const toggleStudent = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const apiMode = selected.length === 1 ? 'single' : 'multiple'
  const selectedStudents = selected.map((id) => studentById[id]).filter(Boolean)
  const selectedTotal = selectedStudents.reduce((sum, student) => sum + studentBalance(student), 0)
  const summaryTotal = useCustomFee && customFeeAmountValue > 0 ? selected.length * customFeeAmountValue : selectedTotal
  const scopeLabel = scopeOptions.find((option) => option.value === scope)?.label ?? 'All collections'
  const allShownIds = enrolled.map(toId)

  const submitLabel = useMemo(() => {
    if (send.isPending) return 'Sending…'
    if (selected.length > 1) return `Send ${selected.length} links`
    if (selected.length === 1) return 'Send payment link'
    return 'Select students'
  }, [send.isPending, selected.length])

  const canSubmit = !send.isPending && selected.length > 0 && (!useCustomFee || customFeeValid)

  const selectAllShown = () => {
    setSelected(allShownIds)
  }

  const clearSelection = () => {
    setSelected([])
  }

  const sendAllWithBalance = async () => {
    try {
      const body: Record<string, unknown> = {
        mode: 'bulk',
        installment_strategy: installmentStrategy,
        expires_in_days: 30,
        allow_partial: true,
        notify_email: notifyEmail,
        notify_whatsapp: notifyWhatsapp,
      }
      if (useCustomFee) {
        body.custom_fee_enabled = true
        body.custom_fee_label = customFeeLabel.trim()
        body.custom_fee_amount_inr = customFeeAmountValue
        body.custom_fee_description = customFeeDescription.trim() || undefined
      }
      if (feeScope.course_id) body.course_id = feeScope.course_id
      if (feeScope.route_group) body.route_group = feeScope.route_group
      if (!useCustomFee && feeChoice === 'specific_month') body.due_month = dueMonth

      const res = await send.mutateAsync(body)
      const payload = res.data as {
        count?: number
        total_students?: number
        async?: boolean
        warnings?: string[]
      }
      const total = payload.total_students ?? payload.count ?? outstandingCount ?? 0
      toast.success(res.message || 'Payment links queued', {
        description: payload.async
          ? `Sending to ${Number(total).toLocaleString('en-IN')} students in background.`
          : payload.warnings?.[0],
        duration: payload.async || payload.warnings?.length ? 8000 : 4000,
      })
      onSent()
      onClose()
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } }
      toast.error(axiosErr.response?.data?.message ?? 'Could not send payment links.')
    }
  }

  const submit = async () => {
    try {
      const body: Record<string, unknown> = {
        mode: apiMode,
        installment_strategy: installmentStrategy,
        expires_in_days: 30,
        allow_partial: true,
        notify_email: notifyEmail,
        notify_whatsapp: notifyWhatsapp,
      }
      if (useCustomFee) {
        body.custom_fee_enabled = true
        body.custom_fee_label = customFeeLabel.trim()
        body.custom_fee_amount_inr = customFeeAmountValue
        body.custom_fee_description = customFeeDescription.trim() || undefined
      }
      if (feeScope.course_id) body.course_id = feeScope.course_id
      if (feeScope.route_group) body.route_group = feeScope.route_group
      if (!useCustomFee && feeChoice === 'specific_month') body.due_month = dueMonth
      if (apiMode === 'single') body.student_id = selected[0]
      if (apiMode === 'multiple') body.student_ids = selected

      const res = await send.mutateAsync(body)
      const payload = res.data as { count?: number; warnings?: string[] }
      toast.success(res.message || `Sent ${payload?.count ?? 0} link(s)`, {
        description: payload?.warnings?.[0],
        duration: payload?.warnings?.length ? 8000 : 4000,
      })
      onSent()
      onClose()
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } }
      toast.error(axiosErr.response?.data?.message ?? 'Could not send payment links.')
    }
  }

  const footer = (
    <>
      <div className="mr-auto hidden items-center gap-4 text-sm sm:flex">
        <label className="flex items-center gap-2 text-muted-foreground">
          <input type="checkbox" className="rounded" checked={notifyEmail} onChange={(e) => setNotifyEmail(e.target.checked)} />
          <span>Email</span>
        </label>
        <label className="flex items-center gap-2 text-muted-foreground">
          <input
            type="checkbox"
            className="rounded"
            checked={notifyWhatsapp}
            onChange={(e) => setNotifyWhatsapp(e.target.checked)}
          />
          <span>WhatsApp</span>
        </label>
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
      description="Select student, choose fee type, or create a one-off fee link."
      size="xl"
      footer={footer}
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="relative min-w-0">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student"
                className="h-10 rounded-xl border-border/60 bg-background pl-9"
              />
            </div>
            <SelectField
              value={scope}
              onChange={(next) => {
                setScope(next)
                setSelected([])
              }}
              options={scopeOptions}
              disabled={coursesLoading}
              truncate={false}
              aria-label="Collection"
              className="h-10 rounded-xl"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
            <SelectField
              value={feeChoice}
              onChange={(next) => setFeeChoice(next as FeeChoice)}
              options={FEE_CHOICES}
              truncate={false}
              aria-label="Fee type"
              className="h-10 rounded-xl"
              disabled={useCustomFee}
            />
            {useCustomFee ? (
              <div className="flex h-10 items-center rounded-xl border border-violet-200 bg-violet-50 px-3 text-sm font-medium text-violet-800">
                One-off custom fee
              </div>
            ) : feeChoice === 'specific_month' ? (
              <SelectField
                value={dueMonth}
                onChange={setDueMonth}
                options={DUE_MONTH_OPTIONS}
                truncate={false}
                aria-label="Due month"
                className="h-10 rounded-xl"
              />
            ) : (
              <div className="flex h-10 items-center rounded-xl border border-border/60 px-3 text-sm text-muted-foreground">
                {feeSummary}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-dashed border-violet-300/70 bg-violet-50/40 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-foreground">One-off fee</p>
                <div className="mt-1 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCustomFeeInfo((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs text-violet-700 hover:text-violet-900"
                  >
                    <Info className="h-3.5 w-3.5" />
                    Info
                  </button>
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm font-medium text-violet-700">
                <input
                  type="checkbox"
                  className="rounded"
                  checked={useCustomFee}
                  onChange={(e) => setUseCustomFee(e.target.checked)}
                />
                Use custom fee
              </label>
            </div>

            {showCustomFeeInfo ? (
              <p className="mt-3 rounded-xl bg-white/80 px-3 py-2 text-xs text-muted-foreground">
                Create a temporary fee link without saving a new fee collection. Use this for exam fees, KT, re-test,
                activity charges, or any one-time payment.
              </p>
            ) : null}

            {useCustomFee ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Input
                  value={customFeeLabel}
                  onChange={(e) => setCustomFeeLabel(e.target.value)}
                  placeholder="Fee type, e.g. Exam fee"
                  className="h-10 rounded-xl bg-background"
                />
                <Input
                  value={customFeeAmount}
                  onChange={(e) => setCustomFeeAmount(e.target.value.replace(/[^0-9.]/g, ''))}
                  placeholder="Amount in INR"
                  className="h-10 rounded-xl bg-background"
                  inputMode="decimal"
                />
                <Input
                  value={customFeeDescription}
                  onChange={(e) => setCustomFeeDescription(e.target.value)}
                  placeholder="Optional note, e.g. July re-test fee"
                  className="h-10 rounded-xl bg-background sm:col-span-2"
                />
                <p className="text-xs text-muted-foreground sm:col-span-2">
                  This fee is temporary and will be used only for this link send.
                </p>
              </div>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              {selected.length} selected
              {selected.length > 0 ? ` · ${formatInr(summaryTotal)}` : ''}
            </p>
            <button
              type="button"
              onClick={() => setShowMoreActions((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-border/60 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              More actions
              <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', showMoreActions && 'rotate-180')} />
            </button>
          </div>

          {showMoreActions ? (
            <div className="flex flex-wrap gap-2 rounded-xl border border-border/60 bg-muted/15 p-3">
              <Button type="button" variant="outline" className="rounded-xl" onClick={selectAllShown} disabled={enrolled.length === 0}>
                Select all shown
              </Button>
              <Button type="button" variant="outline" className="rounded-xl" onClick={clearSelection} disabled={selected.length === 0}>
                Clear
              </Button>
              <Button
                type="button"
                variant="outline"
                className="rounded-xl"
                onClick={sendAllWithBalance}
                disabled={send.isPending || outstandingCountLoading || (outstandingCount ?? 0) === 0 || (useCustomFee && !customFeeValid)}
              >
                {outstandingCountLoading
                  ? 'Counting…'
                  : `${useCustomFee ? 'Send custom fee to all with balance' : 'Send all with balance'}${typeof outstandingCount === 'number' ? ` (${outstandingCount})` : ''}`}
              </Button>
            </div>
          ) : null}

          <ul className="max-h-[420px] overflow-y-auto rounded-xl border border-border/60">
            {studentsLoading ? (
              <li className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading students…
              </li>
            ) : enrolled.length === 0 ? (
              <li className="px-4 py-12 text-center text-sm text-muted-foreground">
                {useCustomFee ? 'No students found for this selection.' : 'No students found with pending balance.'}
              </li>
            ) : (
              enrolled.map((s) => {
                const id = toId(s)
                const active = selected.includes(id)
                const balance = studentBalance(s)
                const rowAmount = useCustomFee && customFeeAmountValue > 0 ? customFeeAmountValue : balance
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
                        {roll ? <span className="text-xs text-muted-foreground">Roll {roll}</span> : null}
                      </span>
                      <span className="shrink-0 text-sm font-semibold tabular-nums text-rose-600">
                        {formatInr(rowAmount)}
                      </span>
                    </button>
                  </li>
                )
              })
            )}
          </ul>

          <div className="flex flex-wrap items-center gap-4 text-sm sm:hidden">
            <label className="flex items-center gap-2 text-muted-foreground">
              <input type="checkbox" className="rounded" checked={notifyEmail} onChange={(e) => setNotifyEmail(e.target.checked)} />
              <span>Email</span>
            </label>
            <label className="flex items-center gap-2 text-muted-foreground">
              <input
                type="checkbox"
                className="rounded"
                checked={notifyWhatsapp}
                onChange={(e) => setNotifyWhatsapp(e.target.checked)}
              />
              <span>WhatsApp</span>
            </label>
          </div>
        </div>

        <aside className="rounded-xl border border-violet-200/70 bg-gradient-to-b from-violet-50/70 to-card p-4">
          <div className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-foreground">Send summary</p>
              <p className="text-xs text-muted-foreground">Quick review before sending payment links.</p>
            </div>

            <div className="space-y-2">
              <div className="rounded-lg border border-border/60 bg-background px-3 py-2">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Collection</p>
                <p className="mt-1 text-sm font-medium text-foreground">{scopeLabel}</p>
              </div>
              <div className="rounded-lg border border-border/60 bg-background px-3 py-2">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Fee type</p>
                <p className="mt-1 text-sm font-medium text-foreground">
                  {useCustomFee ? customFeeLabel.trim() || 'Custom fee' : feeSummary}
                </p>
              </div>
              {useCustomFee ? (
                <div className="rounded-lg border border-border/60 bg-background px-3 py-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Per student</p>
                  <p className="mt-1 text-sm font-medium text-foreground">
                    {customFeeAmountValue > 0 ? formatInr(customFeeAmountValue) : 'Enter amount'}
                  </p>
                </div>
              ) : null}
            </div>

            <div className="space-y-3 rounded-lg border border-border/60 bg-background px-3 py-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-foreground">{selected.length} selected</p>
                  <p className="text-xs text-muted-foreground">
                    {useCustomFee
                      ? `${enrolled.length.toLocaleString('en-IN')} students shown`
                      : typeof outstandingCount === 'number'
                      ? `${outstandingCount.toLocaleString('en-IN')} students with balance`
                      : `${enrolled.length} shown with balance`}
                  </p>
                </div>
                <span className="text-sm font-semibold text-foreground">{formatInr(summaryTotal)}</span>
              </div>

              {selectedStudents.length > 0 ? (
                <ul className="max-h-48 space-y-1 overflow-y-auto">
                  {selectedStudents.slice(0, 6).map((student) => (
                    <li key={toId(student)} className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate text-foreground">{studentName(student)}</span>
                      <span className="shrink-0 font-medium text-rose-600">
                        {formatInr(useCustomFee && customFeeAmountValue > 0 ? customFeeAmountValue : studentBalance(student))}
                      </span>
                    </li>
                  ))}
                  {selectedStudents.length > 6 ? (
                    <li className="text-xs text-muted-foreground">+{selectedStudents.length - 6} more selected</li>
                  ) : null}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground">Select students from the list or use the shortcut buttons.</p>
              )}
            </div>

            <div className="space-y-2">
              <Button
                type="button"
                className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600"
                onClick={submit}
                disabled={!canSubmit}
              >
                {send.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                {submitLabel}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full rounded-xl"
                onClick={sendAllWithBalance}
                disabled={send.isPending || outstandingCountLoading || (outstandingCount ?? 0) === 0}
                
              >
                Send all with balance
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </Modal>
  )
}
