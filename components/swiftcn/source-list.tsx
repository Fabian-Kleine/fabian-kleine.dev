// Vendored from the swiftcn registry (@swiftcn/source-list). Local edit: the theme utilities that clash with the site's
// (glass, material, chrome, focus-ring, rounded-field, rounded-card) carry an sw- prefix; see app/swiftcn.css.

import * as React from "react"

import { cn } from "@/components/swiftcn/lib/cn"

/**
 * A sidebar list (`List` with `.listStyle(.sidebar)`): sections with small grey titles
 * and rows with an icon, a label and an optional badge. The selected row gets a soft
 * fill; give `SourceList` the `focused` flag to show it in the accent instead, as macOS
 * does while the sidebar has keyboard focus.
 */
function SourceList({
  className,
  focused = false,
  ...props
}: React.ComponentProps<"nav"> & { focused?: boolean }) {
  return (
    <nav
      data-slot="source-list"
      data-focused={focused || undefined}
      className={cn("group/source-list sw-chrome flex flex-col gap-3 p-2.5 text-body text-label", className)}
      {...props}
    />
  )
}

function SourceListSection({
  title,
  className,
  children,
  ...props
}: React.ComponentProps<"section"> & { title?: React.ReactNode }) {
  return (
    <section data-slot="source-list-section" className={cn("flex flex-col gap-px", className)} {...props}>
      {title ? (
        <h3 className="px-2 pb-1 text-subheadline font-semibold text-tertiary-label">{title}</h3>
      ) : null}
      {children}
    </section>
  )
}

type SourceListItemProps = React.ComponentProps<"button"> & {
  icon?: React.ReactNode
  badge?: React.ReactNode
  selected?: boolean
}

function SourceListItem({ icon, badge, selected = false, className, children, ...props }: SourceListItemProps) {
  return (
    <button
      type="button"
      data-slot="source-list-item"
      data-selected={selected || undefined}
      aria-current={selected ? "page" : undefined}
      className={cn(
        "group/item flex h-7 w-full items-center gap-2 rounded-[8px] px-2 text-left outline-none",
        "hover:bg-fill data-selected:bg-fill-secondary data-selected:font-medium",
        "group-data-focused/source-list:data-selected:bg-tint group-data-focused/source-list:data-selected:text-tint-foreground",
        "focus-visible:sw-focus-ring [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      {icon ? (
        <span className="flex text-tint group-data-selected/item:group-data-focused/source-list:text-tint-foreground">
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {badge != null ? <span className="text-callout text-secondary-label tabular-nums">{badge}</span> : null}
    </button>
  )
}

export { SourceList, SourceListSection, SourceListItem }
