// Vendored from the swiftcn registry (@swiftcn/glass). Local edit: the theme utilities that clash with the site's
// (glass, material, chrome, focus-ring, rounded-field, rounded-card) carry an sw- prefix; see app/swiftcn.css.

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/components/swiftcn/lib/cn"

/**
 * A Liquid Glass surface, like SwiftUI's `.glassEffect(in:)`: cards, toolbars, the
 * groups in an inspector. `material` is the thicker menu and popover material, and
 * `solid` an opaque card for when glass is turned off.
 */
const glassVariants = cva("relative", {
  variants: {
    material: {
      glass: "sw-glass",
      thick: "sw-material",
      solid: "bg-content shadow-control",
    },
    shape: {
      card: "rounded-sw-card",
      capsule: "rounded-full",
      rect: "rounded-none",
      window: "rounded-window",
    },
    interactive: {
      true: "sw-glass-interactive",
      false: "",
    },
  },
  defaultVariants: {
    material: "glass",
    shape: "card",
    interactive: false,
  },
})

type GlassProps = React.ComponentProps<"div"> & VariantProps<typeof glassVariants>

function Glass({ className, material, shape, interactive, ...props }: GlassProps) {
  return (
    <div
      data-slot="glass"
      className={cn(glassVariants({ material, shape, interactive }), className)}
      {...props}
    />
  )
}

export { Glass, glassVariants, type GlassProps }
