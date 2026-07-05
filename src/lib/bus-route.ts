export type BusStopTier = {
  stop_name: string
  annual_fee_inr: number
}

export function busRouteGroupKey(routeLabel: string): string {
  return routeLabel
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function busCollectionName(routeLabel: string, stopName: string): string {
  return `${routeLabel.trim()} — ${stopName.trim()}`
}

export function extractBusName(routeLabel: string): string {
  const trimmed = routeLabel.trim()
  if (!trimmed) return 'Bus'

  let head = trimmed
  for (const sep of ['—', '–', ' -- ', ' - ']) {
    const pos = trimmed.indexOf(sep)
    if (pos > 0) {
      head = trimmed.slice(0, pos).trim()
      break
    }
  }

  const match = head.match(/^bus\s*\d+/i)
  if (match) {
    return match[0].replace(/\s+/g, ' ').trim()
  }

  return head || trimmed
}

export function busCollectionMeta(routeLabel: string, stopName: string, annualFeeInr: number) {
  const label = routeLabel.trim()
  return {
    collection_type: 'transport',
    route_group: busRouteGroupKey(label),
    route_label: label,
    bus_name: extractBusName(label),
    stop_name: stopName.trim(),
    annual_fee_inr: annualFeeInr,
  }
}

export function busCollectionDisplay(course: {
  name?: string
  grade?: string
  meta?: Record<string, unknown>
}): { route: string; stop: string | null } {
  const meta = course.meta ?? {}
  const route = String(meta.route_label ?? course.grade ?? course.name ?? '')
  const stop = meta.stop_name ? String(meta.stop_name) : null
  return { route, stop }
}

export function isBusStopCollection(course: {
  name?: string
  grade?: string
  meta?: Record<string, unknown>
}): boolean {
  const meta = course.meta ?? {}
  if (meta.collection_type === 'transport' || meta.type === 'transport') return true
  if (meta.route_group && meta.stop_name) return true
  const label = String(course.grade ?? course.name ?? '').toLowerCase()
  return label.startsWith('bus:') || label.startsWith('bus ')
}

export function defaultBusStopTiers(): BusStopTier[] {
  return [
    { stop_name: 'Khed', annual_fee_inr: 0 },
    { stop_name: 'Dasturi', annual_fee_inr: 0 },
  ]
}

export type PaymentLinkScopeOption = {
  value: string
  label: string
  kind: 'all' | 'bus' | 'collection'
}

export function buildPaymentLinkScopeOptions(
  courses: Array<{
    id?: string
    _id?: string
    name?: string
    grade?: string
    status?: string
    meta?: Record<string, unknown>
  }>,
): PaymentLinkScopeOption[] {
  const options: PaymentLinkScopeOption[] = [{ value: '', label: 'All collections', kind: 'all' }]
  const busByRouteGroup = new Map<string, string>()

  for (const course of courses) {
    if ((course.status ?? 'active') === 'archived') continue
    if (!isBusStopCollection(course)) continue

    const routeGroup = String(course.meta?.route_group ?? '').trim()
    if (!routeGroup || busByRouteGroup.has(routeGroup)) continue

    const busName = String(course.meta?.bus_name ?? extractBusName(String(course.meta?.route_label ?? course.grade ?? course.name ?? '')))
    busByRouteGroup.set(routeGroup, busName || routeGroup)
  }

  const buses = [...busByRouteGroup.entries()].sort((a, b) =>
    a[1].localeCompare(b[1], 'en', { numeric: true, sensitivity: 'base' }),
  )
  for (const [routeGroup, label] of buses) {
    options.push({ value: `bus:${routeGroup}`, label, kind: 'bus' })
  }

  for (const course of courses) {
    if ((course.status ?? 'active') === 'archived') continue
    if (isBusStopCollection(course)) continue

    const id = String(course.id ?? course._id ?? '')
    if (!id) continue
    options.push({
      value: id,
      label: String(course.grade ?? course.name ?? 'Collection'),
      kind: 'collection',
    })
  }

  return options
}

export function parsePaymentLinkScope(value: string): { course_id?: string; route_group?: string } {
  const trimmed = value.trim()
  if (!trimmed) return {}
  if (trimmed.startsWith('bus:')) {
    const routeGroup = trimmed.slice(4).trim()
    return routeGroup ? { route_group: routeGroup } : {}
  }
  return { course_id: trimmed }
}

export function courseIdsForBusRouteGroup(
  courses: Array<{ id?: string; _id?: string; meta?: Record<string, unknown> }>,
  routeGroup: string,
): string[] {
  const key = routeGroup.trim()
  if (!key) return []

  return courses
    .filter((course) => isBusStopCollection(course) && String(course.meta?.route_group ?? '').trim() === key)
    .map((course) => String(course.id ?? course._id ?? ''))
    .filter(Boolean)
}

export function studentMatchesPaymentLinkScope(
  student: { course_ids?: string[] },
  scope: string,
  courses: Array<{ id?: string; _id?: string; meta?: Record<string, unknown> }>,
): boolean {
  const ids = [...(student.course_ids ?? [])]
  if (ids.length === 0) return false

  const parsed = parsePaymentLinkScope(scope)
  if (parsed.route_group) {
    const busCourseIds = courseIdsForBusRouteGroup(courses, parsed.route_group)
    return ids.some((id) => busCourseIds.includes(id))
  }
  if (parsed.course_id) {
    return ids.includes(parsed.course_id)
  }
  return true
}
