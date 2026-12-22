export { cn } from "cn"

/** self-hosted SimpleIcons brand icon, downloaded by `pnpm icons` (no third-party request at runtime) */
export function getSimpleIconsUrl(icon: string) {
  return `/icons/tech/${icon.toLowerCase()}.svg`
}

/** 7 -> "07" */
export const pad = (n: number) => String(n).padStart(2, "0")

/** "github.com/Fabian-Kleine/nexus" style label for a link */
export const shortUrl = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "")
