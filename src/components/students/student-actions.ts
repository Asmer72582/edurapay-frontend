import {
  Bell,
  Copy,
  History,
  IndianRupee,
  Link2,
  Mail,
  PanelRightOpen,
  Pencil,
  Phone,
  Trash2,
  UserCheck,
  UserMinus,
} from 'lucide-react'
import type { CollectionActionItem } from '@/components/courses/CollectionActionsMenu'
import type { CourseOption, StudentRow } from '@/components/dashboard/StudentDataTable'
import { isBusStopCollection } from '@/lib/bus-route'

export const studentActionIcons = {
  view: PanelRightOpen,
  edit: Pencil,
  paymentLink: Link2,
  paymentHistory: History,
  copyEmail: Mail,
  copyPhone: Phone,
  copyRoll: Copy,
  deactivate: UserMinus,
  reactivate: UserCheck,
  delete: Trash2,
}

export function buildOtherFeeMenuItems(
  student: StudentRow,
  courses: CourseOption[],
  onToggle: (courseId: string, enrolled: boolean) => void,
): CollectionActionItem[] {
  const activeCourses = courses.filter((c) => c.status !== 'archived' && c.status !== 'inactive')
  const otherFeeCourses = activeCourses.filter((c) => !isBusStopCollection(c))
  const primaryId = student.courseId ?? student.courseIds[0] ?? ''
  const enrolledIds = (student.courseIds ?? []).filter((id) => id !== primaryId)
  const enrolledCourses = enrolledIds
    .map((id) => otherFeeCourses.find((c) => c.id === id))
    .filter((c): c is CourseOption => Boolean(c))
  const availableCourses = otherFeeCourses.filter((c) => !enrolledIds.includes(c.id) && c.id !== primaryId)

  const items: CollectionActionItem[] = []

  for (const course of enrolledCourses) {
    items.push({
      id: `remove-${course.id}`,
      label: `Remove ${course.name}`,
      onClick: () => onToggle(course.id, true),
      destructive: true,
    })
  }

  for (const course of availableCourses) {
    items.push({
      id: `add-${course.id}`,
      label: `Add ${course.name}`,
      onClick: () => onToggle(course.id, false),
    })
  }

  if (items.length === 0) {
    items.push({
      id: 'none',
      label: otherFeeCourses.length === 0 ? 'No other fee collections' : 'No other fees to assign',
      disabled: true,
    })
  }

  return items
}

export function buildStudentMenuItems(
  student: StudentRow,
  handlers: {
    onView: () => void
    onPaymentHistory?: () => void
    onEdit: () => void
    onSendPaymentLink: () => void
    onSendReminder?: () => void
    onCopyEmail?: () => void
    onCopyPhone?: () => void
    onCopyRoll?: () => void
    onDeactivate?: () => void
    onReactivate?: () => void
    onDelete?: () => void
    otherFees?: {
      courses: CourseOption[]
      onToggle: (courseId: string, enrolled: boolean) => void
    }
  },
): CollectionActionItem[] {
  const inactive = student.accountStatus === 'inactive'
  const items: CollectionActionItem[] = [
    { id: 'view', label: 'View profile', icon: studentActionIcons.view, onClick: handlers.onView },
    {
      id: 'history',
      label: 'Payment history',
      icon: studentActionIcons.paymentHistory,
      onClick: handlers.onPaymentHistory ?? handlers.onView,
    },
    { id: 'edit', label: 'Edit student', icon: studentActionIcons.edit, onClick: handlers.onEdit },
    {
      id: 'pay',
      label: 'Send payment link',
      icon: studentActionIcons.paymentLink,
      onClick: handlers.onSendPaymentLink,
      disabled: inactive,
    },
  ]

  if (handlers.otherFees) {
    const primaryId = student.courseId ?? student.courseIds[0] ?? ''
    const otherFeeCount = (student.courseIds ?? []).filter((id) => id !== primaryId).length
    items.push({
      id: 'other-fees',
      label: 'Other fees',
      icon: IndianRupee,
      hint: otherFeeCount > 0 ? String(otherFeeCount) : undefined,
      children: buildOtherFeeMenuItems(student, handlers.otherFees.courses, handlers.otherFees.onToggle),
    })
  }

  if (handlers.onSendReminder) {
    items.push({
      id: 'remind',
      label: 'Send fee reminder',
      icon: Bell,
      onClick: handlers.onSendReminder,
      disabled: inactive,
    })
  }

  if (student.email && handlers.onCopyEmail) {
    items.push({
      id: 'email',
      label: 'Copy email',
      icon: studentActionIcons.copyEmail,
      onClick: handlers.onCopyEmail,
    })
  }

  if (student.phone && handlers.onCopyPhone) {
    items.push({
      id: 'phone',
      label: 'Copy phone',
      icon: studentActionIcons.copyPhone,
      onClick: handlers.onCopyPhone,
    })
  }

  if (handlers.onCopyRoll) {
    items.push({
      id: 'roll',
      label: 'Copy roll no.',
      icon: studentActionIcons.copyRoll,
      onClick: handlers.onCopyRoll,
    })
  }

  if (inactive && handlers.onReactivate) {
    items.push({
      id: 'reactivate',
      label: 'Reactivate student',
      icon: studentActionIcons.reactivate,
      onClick: handlers.onReactivate,
    })
  } else if (handlers.onDeactivate) {
    items.push({
      id: 'deactivate',
      label: 'Deactivate',
      icon: studentActionIcons.deactivate,
      onClick: handlers.onDeactivate,
    })
  }

  if (handlers.onDelete) {
    const hasPayments = student.feesPaid > 0
    items.push({
      id: 'delete',
      label: hasPayments ? 'Delete student (has payments)' : 'Delete student',
      icon: studentActionIcons.delete,
      onClick: handlers.onDelete,
      destructive: true,
      disabled: hasPayments,
    })
  }

  return items
}
