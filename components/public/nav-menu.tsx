'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown, Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'

/* ================================================================
   The two moving parts of the public header: a menu that drops down
   under a button (wide screens), and the full-screen menu behind the
   burger button (phones). Both only open and close; their contents
   are rendered on the server and passed in as children.
   ================================================================ */

/** A header button with a small menu of links under it. */
export function NavMenu({
  label,
  wide = false,
  children,
}: {
  label: string
  wide?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const popId = useId()

  // A click anywhere else closes the menu.
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  return (
    <div
      ref={rootRef}
      className="relative"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return
        setOpen(false)
        buttonRef.current?.focus()
      }}
      onBlur={(event) => {
        // Tabbing out of the menu closes it.
        if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false)
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? popId : undefined}
        onClick={() => setOpen((current) => !current)}
        className={cn(
          'inline-flex min-h-11 cursor-pointer items-center gap-1.5 whitespace-nowrap transition-colors duration-fast hover:text-fg-primary',
          open ? 'text-fg-primary' : 'text-fg-secondary',
        )}
      >
        {label}
        <ChevronDown
          className={cn('size-3.5 transition-transform duration-fast', open && 'rotate-180')}
          aria-hidden
        />
      </button>
      {open && (
        <div
          id={popId}
          // Following a link closes the menu.
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest('a')) setOpen(false)
          }}
          className={cn(
            'absolute -left-4 top-[calc(100%+4px)] z-20 flex flex-col gap-0.5 rounded-2xl border border-border-default bg-bg-surface p-2 shadow-lg',
            wide ? 'w-[340px]' : 'w-[320px]',
          )}
        >
          {children}
        </div>
      )}
    </div>
  )
}

/**
 * The burger button and the full-screen menu it opens. A modal dialog, so
 * the browser keeps focus inside it, closes it on Escape and hands focus
 * back to the button.
 */
export function MobileMenu({
  openLabel,
  closeLabel,
  title,
  className,
  children,
}: {
  openLabel: string
  closeLabel: string
  /** The brand, shown at the top of the open menu. */
  title: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  return (
    <>
      <button
        type="button"
        aria-label={openLabel}
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className={cn(
          'inline-flex size-11 cursor-pointer items-center justify-center rounded-md border border-border-default text-fg-primary transition-colors duration-fast hover:bg-hover-overlay-strong',
          className,
        )}
      >
        <Menu className="size-5" aria-hidden />
      </button>
      <dialog
        ref={dialogRef}
        aria-label={openLabel}
        // Following a link closes the menu (also for a link to this same page).
        onClick={(event) => {
          if (event.target instanceof Element && event.target.closest('a')) {
            event.currentTarget.close()
          }
        }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col bg-bg-base p-0 text-fg-primary open:flex"
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border-subtle px-4 sm:h-16 sm:px-8">
          {title}
          <button
            type="button"
            aria-label={closeLabel}
            onClick={() => dialogRef.current?.close()}
            className="inline-flex size-11 cursor-pointer items-center justify-center rounded-md border border-border-default text-fg-primary transition-colors duration-fast hover:bg-hover-overlay-strong"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>
      </dialog>
    </>
  )
}
