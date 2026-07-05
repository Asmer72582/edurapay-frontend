import { useEffect, useId, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import {
  Archive,
  ArchiveRestore,
  ChevronRight,
  Copy,
  IndianRupee,
  MoreVertical,
  PanelRightOpen,
  Pencil,
  Trash2,
  UserMinus,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useCloseOnOtherOverlay } from '@/lib/overlay-coordinator'

export type CollectionActionItem = {
  id: string
  label: string
  icon?: React.ComponentType<{ className?: string }>
  onClick?: () => void
  destructive?: boolean
  disabled?: boolean
  hint?: string
  children?: CollectionActionItem[]
}

type CollectionActionsMenuProps = {
  items: CollectionActionItem[]
  className?: string
  /** Inline expands inside the menu; flyout opens a side panel (can overlap table rows). */
  submenuLayout?: 'inline' | 'flyout'
}

function ActionRow({
  item,
  onSelect,
  className,
}: {
  item: CollectionActionItem
  onSelect: () => void
  className?: string
}) {
  const Icon = item.icon ?? Users

  return (
    <button
      type="button"
      role="menuitem"
      disabled={item.disabled}
      className={cn(
        'flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-50',
        item.destructive ? 'text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30' : 'text-foreground',
        className,
      )}
      onClick={() => {
        if (item.disabled || !item.onClick) return
        onSelect()
        item.onClick()
      }}
    >
      <Icon className="h-4 w-4 shrink-0 opacity-70" />
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {item.hint && <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{item.hint}</span>}
    </button>
  )
}

function InlineSubmenu({
  item,
  onClose,
}: {
  item: CollectionActionItem
  onClose: () => void
}) {
  const [expanded, setExpanded] = useState(false)
  const Icon = item.icon ?? Users
  const children = item.children ?? []

  return (
    <div className="border-b border-border/40 last:border-b-0">
      <button
        type="button"
        role="menuitem"
        aria-expanded={expanded}
        disabled={item.disabled}
        className={cn(
          'flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-50',
          expanded && 'bg-muted/50',
        )}
        onClick={() => {
          if (item.disabled) return
          setExpanded((v) => !v)
        }}
      >
        <Icon className="h-4 w-4 shrink-0 opacity-70" />
        <span className="min-w-0 flex-1 truncate">{item.label}</span>
        {item.hint && <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{item.hint}</span>}
        <ChevronRight className={cn('h-4 w-4 shrink-0 text-muted-foreground transition-transform', expanded && 'rotate-90')} />
      </button>
      {expanded && (
        <div className="max-h-52 overflow-y-auto border-t border-border/40 bg-muted/15 py-1">
          {children.map((child) => (
            <ActionRow
              key={child.id}
              item={child}
              onSelect={onClose}
              className="pl-9 text-[13px]"
            />
          ))}
        </div>
      )}
    </div>
  )
}

function SubmenuTrigger({
  item,
  onClose,
  parentMenuRef,
}: {
  item: CollectionActionItem
  onClose: () => void
  parentMenuRef?: RefObject<HTMLDivElement | null>
}) {
  const rowRef = useRef<HTMLDivElement | null>(null)
  const subRef = useRef<HTMLDivElement | null>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ top: 0, left: 0 })
  const Icon = item.icon ?? Users
  const children = item.children ?? []

  const show = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    if (!item.disabled) setOpen(true)
  }

  const hideSoon = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setOpen(false), 120)
  }

  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current)
    },
    [],
  )

  useLayoutEffect(() => {
    if (!open || !rowRef.current) return
    const rowRect = rowRef.current.getBoundingClientRect()
    const subWidth = 260
    const subHeight = Math.min(360, children.length * 40 + 8)
    let top = rowRect.top
    let left = rowRect.right + 4

    const menuRect = parentMenuRef?.current?.getBoundingClientRect()
    if (menuRect) {
      left = menuRect.left - subWidth - 8
      top = rowRect.top
    } else if (left + subWidth > window.innerWidth - 8) {
      left = Math.max(8, rowRect.left - subWidth - 4)
    }

    if (top + subHeight > window.innerHeight - 8) {
      top = Math.max(8, window.innerHeight - subHeight - 8)
    }
    if (left < 8) left = 8

    setPos({ top, left })
  }, [open, children.length, parentMenuRef])

  return (
    <div ref={rowRef} className="relative" onMouseEnter={show} onMouseLeave={hideSoon}>
      <div
        role="menuitem"
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn(
          'flex w-full cursor-default items-center gap-2.5 px-3 py-2.5 text-left text-sm font-medium transition-colors',
          item.disabled ? 'cursor-not-allowed opacity-50' : 'hover:bg-muted/50',
          open && 'bg-muted/50',
        )}
      >
        <Icon className="h-4 w-4 shrink-0 opacity-70" />
        <span className="min-w-0 flex-1 truncate">{item.label}</span>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
      </div>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={subRef}
            data-collection-submenu
            className="fixed z-[130] min-w-[220px] max-w-[280px] overflow-hidden rounded-xl border border-border/80 bg-card py-1 shadow-2xl"
            style={{ top: pos.top, left: pos.left }}
            role="menu"
            onMouseEnter={show}
            onMouseLeave={hideSoon}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="max-h-[340px] overflow-y-auto">
              {children.map((child) => (
                <ActionRow
                  key={child.id}
                  item={child}
                  onSelect={() => {
                    setOpen(false)
                    onClose()
                  }}
                />
              ))}
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}

export function CollectionActionsMenu({
  items,
  className,
  submenuLayout = 'flyout',
}: CollectionActionsMenuProps) {
  const overlayId = useId()
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const [pos, setPos] = useState({ top: 0, left: 0 })

  const closeMenu = () => setOpen(false)
  useCloseOnOtherOverlay(overlayId, open, closeMenu)

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return
    const update = () => {
      if (!triggerRef.current) return
      const rect = triggerRef.current.getBoundingClientRect()
      const menuWidth = 260
      const inlineChildCount = items.reduce(
        (sum, item) => sum + (item.children?.length && submenuLayout === 'inline' ? item.children.length : 0),
        0,
      )
      const menuHeight = Math.min(520, 56 + items.length * 42 + inlineChildCount * 36)
      let top = rect.bottom + 6
      let left = rect.right - menuWidth
      if (top + menuHeight > window.innerHeight - 8) {
        top = Math.max(8, rect.top - menuHeight - 6)
      }
      if (left < 8) left = 8
      if (left + menuWidth > window.innerWidth - 8) {
        left = window.innerWidth - menuWidth - 8
      }
      setPos({ top, left })
    }
    update()
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
    }
  }, [open, items.length, submenuLayout])

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node
      if (triggerRef.current?.contains(t) || menuRef.current?.contains(t)) return
      // Submenus are portaled separately; ignore clicks inside them
      if ((t as Element).closest?.('[data-collection-submenu]')) return
      if ((t as Element).closest?.('[data-quick-actions-menu]')) return
      if ((t as Element).closest?.('[data-anchored-menu]')) return
      setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const menu = open ? (
    <div
      ref={menuRef}
      data-quick-actions-menu
      className="fixed z-[120] min-w-[260px] max-w-[300px] overflow-hidden rounded-xl border border-border/80 bg-card shadow-2xl"
      style={{ top: pos.top, left: pos.left }}
      role="menu"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="border-b border-border/60 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
        Quick actions
      </div>
      <div className="max-h-[460px] overflow-y-auto py-1">
        {items.map((item) => {
          if (item.children && item.children.length > 0) {
            if (submenuLayout === 'inline') {
              return <InlineSubmenu key={item.id} item={item} onClose={closeMenu} />
            }
            return <SubmenuTrigger key={item.id} item={item} onClose={closeMenu} parentMenuRef={menuRef} />
          }

          return <ActionRow key={item.id} item={item} onSelect={closeMenu} />
        })}
      </div>
    </div>
  ) : null

  return (
    <div className={cn('inline-flex', className)}>
      <Button
        ref={triggerRef}
        variant="outline"
        size="icon"
        className="h-9 w-9 rounded-lg"
        aria-label="Quick actions"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation()
          setOpen((v) => !v)
        }}
      >
        <MoreVertical className="h-4 w-4" />
      </Button>
      {typeof document !== 'undefined' && menu ? createPortal(menu, document.body) : null}
    </div>
  )
}

export const collectionActionIcons = {
  open: PanelRightOpen,
  edit: Pencil,
  fees: IndianRupee,
  assignAll: Users,
  assignClass: Users,
  unassignAll: UserMinus,
  unassignClass: UserMinus,
  duplicate: Copy,
  archive: Archive,
  unarchive: ArchiveRestore,
  delete: Trash2,
}
