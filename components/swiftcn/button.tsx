"use client"

// Vendored from the swiftcn registry (@swiftcn/button). Local edit: the theme utilities that clash with the site's
// (glass, material, chrome, focus-ring, rounded-field, rounded-card) carry an sw- prefix; see app/swiftcn.css.

import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/components/swiftcn/lib/cn"

/**
 * A SwiftUI button. `glass` is macOS 26's Liquid Glass capsule (`.buttonStyle(.glass)`),
 * `prominent` the accent-filled default action (`.borderedProminent`), `bordered` the
 * classic push button, `plain` a borderless accent label. Sizes follow `controlSize`:
 * 20, 24, 28 and 34 px tall, with side padding of 0.42 × the height.
 */
const buttonVariants = cva(
  [
    "sw-chrome relative inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap font-medium outline-none",
    "transition-[scale,background-color,box-shadow,filter,opacity] duration-150 ease-snappy",
    "active:not-disabled:scale-[0.97] disabled:opacity-45 data-disabled:opacity-45",
    "focus-visible:sw-focus-ring",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        glass: "sw-glass sw-glass-interactive text-label",
        prominent:
          "bg-tint font-semibold text-tint-foreground shadow-[inset_0_0.5px_0_rgb(255_255_255/0.3),0_0.5px_1.5px_rgb(0_0_0/0.22)] hover:not-disabled:brightness-[1.06] active:not-disabled:brightness-95",
        bordered: "bg-control text-label shadow-control hover:not-disabled:bg-control-hover",
        destructive: "sw-glass sw-glass-interactive text-system-red",
        plain: "text-tint hover:not-disabled:bg-fill active:not-disabled:bg-fill-secondary",
      },
      size: {
        mini: "h-5 px-2 text-subheadline [&_svg]:size-3",
        small: "h-6 px-2.5 text-callout [&_svg]:size-3.5",
        regular: "h-7 px-3 text-callout [&_svg]:size-4",
        large: "h-[34px] px-3.5 text-body [&_svg]:size-4",
      },
      shape: {
        capsule: "rounded-full",
        rounded: "rounded-sw-field",
        circle: "aspect-square rounded-full px-0",
      },
    },
    defaultVariants: {
      variant: "glass",
      size: "regular",
      shape: "capsule",
    },
  },
)

type ButtonProps = Omit<ButtonPrimitive.Props, "className"> &
  VariantProps<typeof buttonVariants> & { className?: string }

function Button({ className, variant, size, shape, ...props }: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, shape }), className)}
      {...props}
    />
  )
}

export { Button, buttonVariants, type ButtonProps }
