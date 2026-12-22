// Vendored from the swiftcn registry (@swiftcn/icons). Local edit: the theme utilities that clash with the site's
// (glass, material, chrome, focus-ring, rounded-field, rounded-card) carry an sw- prefix; see app/swiftcn.css.

import * as React from "react"

/**
 * The few glyphs the controls draw themselves, shaped after their SF Symbols
 * (checkmark, chevron.up.chevron.down, chevron.right, …). They size with the text
 * (1em) and take its colour, so no icon library is needed.
 */
type GlyphProps = React.ComponentProps<"svg">

function Glyph({ children, strokeWidth = 1.75, ...props }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  )
}

export function CheckmarkIcon(props: GlyphProps) {
  return (
    <Glyph strokeWidth={2} {...props}>
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
    </Glyph>
  )
}

export function ChevronUpDownIcon(props: GlyphProps) {
  return (
    <Glyph {...props}>
      <path d="M5 6 8 3l3 3M5 10l3 3 3-3" />
    </Glyph>
  )
}

export function ChevronRightIcon(props: GlyphProps) {
  return (
    <Glyph {...props}>
      <path d="M6 3.5 10.5 8 6 12.5" />
    </Glyph>
  )
}

export function ChevronDownIcon(props: GlyphProps) {
  return (
    <Glyph {...props}>
      <path d="M3.5 6 8 10.5 12.5 6" />
    </Glyph>
  )
}

export function XMarkIcon(props: GlyphProps) {
  return (
    <Glyph {...props}>
      <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
    </Glyph>
  )
}

export function MinusIcon(props: GlyphProps) {
  return (
    <Glyph strokeWidth={2} {...props}>
      <path d="M4 8h8" />
    </Glyph>
  )
}

export function MagnifyingGlassIcon(props: GlyphProps) {
  return (
    <Glyph {...props}>
      <circle cx="7" cy="7" r="4.25" />
      <path d="m10.25 10.25 3.25 3.25" />
    </Glyph>
  )
}
