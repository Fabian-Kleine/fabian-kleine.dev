// Vendored from the swiftcn registry (@swiftcn/form-section). Local edit: the theme utilities that clash with the site's
// (glass, material, chrome, focus-ring, rounded-field, rounded-card) carry an sw- prefix; see app/swiftcn.css.

import * as React from "react"

import { cn } from "@/components/swiftcn/lib/cn"

/**
 * A grouped form, like SwiftUI's `Form { Section { … } }.formStyle(.grouped)` in System
 * Settings: rounded boxes of rows split by hairlines, each row a label on the left and
 * its control on the right, with an optional title above and a footnote below.
 */
function FormSection({
  title,
  footer,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"section">, "title"> & { title?: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <section data-slot="form-section" className={cn("sw-chrome flex flex-col gap-1.5", className)} {...props}>
      {title ? <h3 className="px-2.5 text-headline text-label">{title}</h3> : null}
      <div className="flex flex-col rounded-sw-card bg-fill shadow-[inset_0_0_0_0.5px_var(--separator)] [&>*+*]:border-t [&>*+*]:border-separator">
        {children}
      </div>
      {footer ? <p className="px-2.5 text-subheadline text-secondary-label">{footer}</p> : null}
    </section>
  )
}

function FormRow({
  label,
  description,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "label"> & { label?: React.ReactNode; description?: React.ReactNode }) {
  return (
    <div
      data-slot="form-row"
      className={cn("mx-2.5 flex min-h-[38px] items-center justify-between gap-4 py-2 text-body first:border-t-0", className)}
      {...props}
    >
      {label != null ? (
        <div className="flex min-w-0 flex-col">
          <span className="text-label">{label}</span>
          {description ? <span className="text-subheadline text-secondary-label">{description}</span> : null}
        </div>
      ) : null}
      <div className="flex shrink-0 items-center gap-2">{children}</div>
    </div>
  )
}

export { FormSection, FormRow }
