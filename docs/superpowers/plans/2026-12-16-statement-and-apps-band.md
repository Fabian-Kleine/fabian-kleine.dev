# Statement Reveal and Apps Band Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the homepage scroll spotlight with an Apple-style "Design. Build. Ship." text reveal over a video, and add an apps band before Contact.

**Architecture:** A client component pins a black stage with `position: sticky` and drives a `mix-blend-mode: multiply` text mask from scroll progress (exponential scale, then a crossfade to a gradient `h2`). The apps band is a server-rendered `<Section dark>` built from `getApps()`. The spotlight, its config, messages and the vendored `ScrollExpand` are removed; docs follow.

**Tech Stack:** Next.js 16 App Router, React 19, Tailwind CSS 4, next-intl.

**Spec:** [docs/superpowers/specs/2026-12-16-statement-and-apps-band-design.md](../specs/2026-12-16-statement-and-apps-band-design.md)

## Global Constraints

- No test suite exists. Each task is verified with `pnpm typecheck`, `pnpm lint` and a browser check on `pnpm dev` (light and dark mode, md+ width and a 390px phone width).
- Statement headline: `Design. Build. Ship.` in both `en.json` and `de.json`.
- Apps headline: `Built because something got in my way.` (en) / `Gebaut, weil mich etwas gestört hat.` (de).
- Placeholder video `https://lorem.video/720p`, loaded directly, not consent-gated, not in the privacy policy, marked with a `TODO` comment to replace with a self-hosted video before production.
- No hex, px or font literals in components: tokens from `app/globals.css` (Tailwind classes or CSS variables). New gradient as an oklch token.
- No em-dashes in any copy, comment or doc.
- Commits only when the user asks; never add Claude as author or co-author.

## Review Focus

1. **Wrapping:** on a phone the headline wraps to two or three lines; the mask copy and the gradient copy must wrap identically and line up at scale 1 (same element type, classes and container width).
2. **Resize and font load:** the `transform-origin` (in the "D" stem) must be re-measured on resize and after `document.fonts.ready`, or the zoom starts on a black gap.
3. **Reduced motion:** with `prefers-reduced-motion: reduce` the band shows the gradient headline at once, no zoom, no video, and the track collapses to normal height.
4. **Scrolling back up:** reversing through the track must restore the mask (visible again below the fade end) and the zoom; no state stuck at the end.
5. **Video off screen:** the video pauses when the section leaves the view and resumes when it comes back.

---

### Task 1: Gradient token

**Files:**
- Modify: `app/globals.css` (next to `--gradient-indigo` / `--gradient-meadow` in `:root`, and the `text-gradient-*` utility near line 344)

**Interfaces:**
- Produces: CSS variable `--gradient-statement` and utility class `text-gradient-statement` (gradient clipped to text, transparent fill, same pattern as `text-gradient-indigo`).

- [ ] **Step 1:** Add `--gradient-statement: linear-gradient(90deg, oklch(0.94 0.04 180) 0%, oklch(0.62 0.07 230) 50%, oklch(0.5 0.06 255) 100%);` in `:root` only (the band is always black, so no dark override).
- [ ] **Step 2:** Add `text-gradient-statement` mirroring the existing `text-gradient-indigo` utility.
- [ ] **Step 3:** Run `pnpm lint`. Expected: no errors.

### Task 2: StatementReveal component

**Files:**
- Create: `components/home/statement-reveal.tsx`

**Interfaces:**
- Consumes: `text-gradient-statement` (Task 1).
- Produces: `export function StatementReveal({ title, video }: { title: string; video: string }): JSX.Element` (client component).

- [ ] **Step 1: Structure.** Outer `<section aria-labelledby="statement-title">` with the track (`h-[250vh]`, `max-md:h-[180vh]`, `motion-reduce:h-auto`), a `sticky top-0 h-svh overflow-hidden bg-black` stage, and three layers: the `<video>` (`absolute inset-0 size-full object-cover`, `muted loop playsInline preload="metadata"`, hidden under `motion-reduce`), the mask (`absolute inset-0 grid place-items-center bg-black mix-blend-multiply`, `aria-hidden`, a `<p>` with the headline in `text-white`), and the real `<h2 id="statement-title">` with `text-gradient-statement`, starting at `opacity-0` (`motion-reduce:opacity-100`). Both headline elements share one class string: `type-hero font-semibold text-center text-balance px-5` inside the site `container` width.
- [ ] **Step 2: Scroll driver.** In a `useEffect`, a passive `scroll` + `resize` listener schedules one `requestAnimationFrame`. Progress `p = clamp(-rect.top / (rect.height - innerHeight))` from the track's rect. Apply directly to refs (no React state):
  ```ts
  const zoom = clamp(p / 0.8);
  mask.style.scale = String(Math.pow(250, 1 - easeOutCubic(zoom)));
  const fade = clamp((p - 0.8) / 0.15);
  heading.style.opacity = String(fade);
  maskLayer.style.visibility = fade >= 1 ? "hidden" : "visible";
  ```
  `easeOutCubic(t) = 1 - (1 - t) ** 3`. Skip everything when `matchMedia("(prefers-reduced-motion: reduce)")` matches (listen for changes).
- [ ] **Step 3: Origin.** `measureOrigin()` uses a `Range` over the first character of the mask `<p>`'s text node; origin = `(charRect.left + charRect.width * 0.18 - pRect.left)px (charRect.top + charRect.height * 0.5 - pRect.top)px`, measured with scale reset to 1. Call it on mount, on resize and after `document.fonts.ready`.
- [ ] **Step 4: Video.** An `IntersectionObserver` on the stage plays the video when intersecting and pauses otherwise (`play()` promise rejection ignored). Put `// TODO: placeholder, replace with a self-hosted video before production (not consent-gated on purpose)` where the `video` prop is passed in Task 3.
- [ ] **Step 5:** Run `pnpm typecheck && pnpm lint`. Expected: no errors.

### Task 3: Swap the spotlight for the statement

**Files:**
- Modify: `app/page.tsx` (spotlight section lines 80-112, `SpotlightLinks` lines 228-238, the `spotlight` lines 38-39, imports of `ScrollExpand` and `Image` if unused)
- Modify: `config.ts:6-7,102` (remove `spotlightProjectSlug` and its type)
- Modify: `i18n/messages/en.json`, `i18n/messages/de.json` (remove `Home.spotlight`, add `Home.statement.title`: `"Design. Build. Ship."`)
- Delete: `components/react-bits/scroll-expand.tsx`

**Interfaces:**
- Consumes: `StatementReveal` (Task 2).

- [ ] **Step 1:** Replace the spotlight `<section>` with `<StatementReveal title={t("statement.title")} video="https://lorem.video/720p" />` (with the TODO comment) and remove the dead code, config field, messages and file listed above.
- [ ] **Step 2:** Run `pnpm typecheck && pnpm lint`. Expected: no errors.
- [ ] **Step 3: Browser check** on `pnpm dev` at `/`: scroll through the band at desktop width and at 390px in both themes; confirm the Review Focus items 1 to 5 (toggle reduced motion in DevTools Rendering). The zoom must start inside the "D" stem, close in smoothly, and the gradient headline must take over with no visible jump.

### Task 4: Apps band

**Files:**
- Create: `components/home/apps-band.tsx` (server component)
- Modify: `app/page.tsx` (insert between the Expertise and Contact sections)
- Modify: `i18n/messages/en.json`, `i18n/messages/de.json` (add `Home.apps`)

**Interfaces:**
- Consumes: `getApps()` and `App` from `lib/apps.ts`, `AppScreenshot` from `components/app/app-screenshot.tsx`, `Section`, `ChevronLink`, `Button`.
- Produces: `export async function AppsBand(): Promise<JSX.Element | null>` (returns `null` when there are no apps).

- [ ] **Step 1: Messages.** `Home.apps`: `title` (the headline from Global Constraints), `lead` (en: `"Small tools I built for my own setup. Free, open source and ready to download."`, de: `"Kleine Tools für mein eigenes Setup. Kostenlos, Open Source und bereit zum Download."`), `download` (`"Download"` / `"Herunterladen"`), `learnMore` (`"Learn more"` / `"Mehr erfahren"`), `all` (`"All apps"` / `"Alle Apps"`).
- [ ] **Step 2: Component.** `<Section id="apps" dark center title={t("title")} lead={t("lead")} action={<ChevronLink href="/apps">{t("all")}</ChevronLink>}>`, then for the first app: its icon (`next/image`, 96px class via tokens, `drop-shadow-app-icon-large`), name as `type-title`, a row with `<Button asChild size="xl">` to `app.download` (external, `target="_blank" rel="noopener noreferrer"`) and `<ChevronLink href={`/apps/${app.route}`}>`, then `<AppScreenshot os={app.os} img={app.img} title={app.title} soon={...existing Apps "soon" message} />`. Wrap blocks in `data-reveal`.
- [ ] **Step 3:** Run `pnpm typecheck && pnpm lint`. Expected: no errors.
- [ ] **Step 4: Browser check:** the band sits between Expertise and Contact, dark in both themes, the links reach `/apps/powertoys-game-guard`, `/apps` and the GitHub release; German locale shows the German copy.

### Task 5: Docs

**Files:**
- Modify: `DESIGN.md:575` and add a Site adaptations entry
- Modify: `CLAUDE.md:34,77` and the Motion section

- [ ] **Step 1: DESIGN.md.** Drop "the scroll spotlight" and `ScrollExpand` from the metal entry. Add: **Statement band.** Under the hero, "Design. Build. Ship." is revealed Apple-style: a pure black band where a video shows through the letters as they zoom down from 250x, then the headline turns into `text-gradient-statement` (teal to steel blue). Nowhere else.
- [ ] **Step 2: CLAUDE.md.** Remove the spotlight from the links sentence in Content Management and the `ScrollExpand` sentences (React Bits is now one component, `MetallicPaint`). Add to Motion: the `StatementReveal` description (track, mask, scale curve, origin in the "D", crossfade, reduced motion, placeholder video with TODO), and the apps band (`AppsBand`, first app of `appsSlugs`, between Expertise and Contact).
- [ ] **Step 3:** `pnpm build`. Expected: build succeeds.
