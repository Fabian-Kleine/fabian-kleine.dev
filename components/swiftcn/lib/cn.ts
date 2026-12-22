// Vendored from the swiftcn registry (@swiftcn/cn). Local edit: the theme utilities that clash with the site's
// (glass, material, chrome, focus-ring, rounded-field, rounded-card) carry an sw- prefix; see app/swiftcn.css.

import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

/**
 * `cn` for swiftcn: like shadcn's, but tailwind-merge knows the SwiftUI text styles
 * (`text-callout` is a size, not a colour) and the theme's shadows and radii, so
 * `text-callout text-label` keeps both classes.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "large-title",
            "title",
            "title2",
            "title3",
            "headline",
            "body",
            "callout",
            "subheadline",
            "footnote",
            "caption",
          ],
        },
      ],
      shadow: [{ shadow: ["control", "field", "glass", "material", "sheet"] }],
      rounded: [
        { rounded: ["chip", "sw-field", "menu-item", "sw-card", "menu", "popover", "sheet", "window"] },
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
