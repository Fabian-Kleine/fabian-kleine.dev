"use client"

// Vendored from the swiftcn registry (@swiftcn/separator). Local edit: the theme utilities that clash with the site's
// (glass, material, chrome, focus-ring, rounded-field, rounded-card) carry an sw- prefix; see app/swiftcn.css.

import { Separator as SeparatorPrimitive } from "@base-ui/react/separator"

import { cn } from "@/components/swiftcn/lib/cn"

/** A hairline in the separator colour, like `Divider()`. */
function Separator({
  className,
  orientation = "horizontal",
  ...props
}: Omit<SeparatorPrimitive.Props, "className"> & { className?: string }) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      className={cn(
        "shrink-0 bg-separator data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
        className,
      )}
      {...props}
    />
  )
}

export { Separator }
