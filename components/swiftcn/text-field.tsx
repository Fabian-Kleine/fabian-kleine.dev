"use client"

// Vendored from the swiftcn registry (@swiftcn/text-field). Local edit: the theme utilities that clash with the site's
// (glass, material, chrome, focus-ring, rounded-field, rounded-card) carry an sw- prefix; see app/swiftcn.css.

import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cva, type VariantProps } from "class-variance-authority"

import { MagnifyingGlassIcon } from "@/components/swiftcn/lib/icons"
import { cn } from "@/components/swiftcn/lib/cn"

/**
 * A macOS text field: a rounded bezel with a hairline edge and the accent focus ring.
 * `plain` drops the bezel, for titles edited in place (`.textFieldStyle(.plain)`).
 */
const textFieldVariants = cva(
  [
    "w-full min-w-0 text-label outline-none placeholder:text-tertiary-label",
    "transition-[outline-color] duration-150 disabled:opacity-45 data-disabled:opacity-45",
    "file:border-0 file:bg-transparent file:font-medium",
  ],
  {
    variants: {
      variant: {
        bezel: "rounded-sw-field bg-field shadow-field focus-visible:sw-focus-ring",
        plain: "bg-transparent focus-visible:outline-none",
      },
      size: {
        small: "h-[19px] px-1.5 text-subheadline",
        regular: "h-[22px] px-2 text-body",
        large: "h-7 px-2.5 text-body",
      },
    },
    defaultVariants: { variant: "bezel", size: "regular" },
  },
)

type TextFieldProps = Omit<InputPrimitive.Props, "className" | "size"> &
  VariantProps<typeof textFieldVariants> & { className?: string }

function TextField({ className, variant, size, ...props }: TextFieldProps) {
  return (
    <InputPrimitive
      data-slot="text-field"
      className={cn(textFieldVariants({ variant, size }), className)}
      {...props}
    />
  )
}

/** A search field: a capsule with a magnifying glass, like `.searchable()`. */
function SearchField({ className, ...props }: Omit<TextFieldProps, "variant">) {
  return (
    <div data-slot="search-field" className={cn("relative w-full", className)}>
      <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-secondary-label" />
      <TextField type="search" className="rounded-full pl-7 [&::-webkit-search-cancel-button]:hidden" {...props} />
    </div>
  )
}

/** A multi-line field, like `TextEditor` in a bezel. */
function TextArea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="text-area"
      className={cn(
        "min-h-16 w-full rounded-sw-field bg-field px-2 py-1 text-body text-label shadow-field outline-none placeholder:text-tertiary-label focus-visible:sw-focus-ring disabled:opacity-45",
        className,
      )}
      {...props}
    />
  )
}

export { TextField, SearchField, TextArea, textFieldVariants, type TextFieldProps }
