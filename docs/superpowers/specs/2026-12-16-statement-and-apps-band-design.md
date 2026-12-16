# Homepage: statement reveal and apps band

## Why

The homepage shows projects three times before the visitor learns anything about the developer: the ribbon (newest project), the scroll spotlight (swiftcn) and the Highlights carousel. The spotlight goes. In its place a short statement in the style of Apple's "M6. M5 Pro. M5 Max." text reveal bridges the hero into the Stack section. The apps, which the homepage never mentions today, get a band of their own.

## Goals

- Replace the spotlight with a scroll-driven text reveal of **"Design. Build. Ship."** (English in both locales).
- Add an apps band headed **"Built because something got in my way."** / **"Gebaut, weil mich etwas gestört hat."**
- Keep both in line with DESIGN.md, and update DESIGN.md and CLAUDE.md where they change.

## Non-goals

- No change to the carousel, the ribbon or the projects page.
- No final video yet; a placeholder is used.

## Anti-goals

- The reveal must not feel like a second project showcase.
- No layout jump at the handoff: the video-filled letters and the gradient headline must line up pixel for pixel.
- No black slab in light mode that looks broken: the band is deliberately a pure black stage.

## Approaches

1. **Apple's blend mask (picked).** Video, then a black layer with white text in `mix-blend-mode: multiply`, then the real gradient headline. A client component maps scroll progress to the mask text's scale (about 250x down to 1, exponential) and crossfades to the gradient headline. Works everywhere, same scroll pattern as the old `ScrollExpand`.
2. CSS scroll-driven animations: no JS, but the exponential curve has to be approximated, support is uneven and it still needs a JS fallback.
3. SVG mask: exact cutout, but scaling a mask to 250x is heavy to paint and the text has to be duplicated in SVG, making alignment with the HTML headline fiddly.

## Decided by the user

- Apple's method.
- Headline B, "Design. Build. Ship.", the same in English and German.
- Headline F for the apps band.
- Placeholder video `https://lorem.video/720p` (MP4, 3.5 MB), one standalone video, loaded directly. **Not** consent-gated and **not** in the privacy policy: it will be replaced by a self-hosted video before production. A `TODO` comment marks it.

## Design

### Statement reveal (`components/home/statement-reveal.tsx`, client)

- A tall track (about 250vh on md and up, about 180vh on phones) with a `position: sticky` stage of one window height. The stage is pure black (`bg-black`, Apple's "true void" for video), in both themes.
- Layers, back to front:
  1. `<video>` filling the stage (`object-cover`, muted, loop, playsInline, autoplay), playing only while the section is in view (IntersectionObserver), `preload="metadata"`.
  2. Mask: a black layer with the headline in white, `mix-blend-mode: multiply`, `aria-hidden`.
  3. The real headline, an `h2` with a gradient clipped to the text, starting at opacity 0.
- Both headlines use the same markup and type (`type-hero`, bold, centered), so they wrap identically on narrow screens.
- Scroll progress `p` (0 to 1 over the track):
  - `p` 0 to 0.8: mask scale = `250 ^ (1 - easeOut(p / 0.8))`.
  - `p` 0.8 to 0.95: gradient headline fades in; at 1 the mask layer is hidden.
- `transform-origin` is measured at runtime (and on resize) inside the stem of the "D", so the zoom starts on solid white, not a gap.
- Updates run in `requestAnimationFrame` off a passive scroll listener; no state re-renders.
- Reduced motion or no JS: the gradient headline is shown statically on the black band, no zoom, video not shown (my call).

### Gradient

- New token `--gradient-statement` in `globals.css`, a teal to steel blue in oklch (the same idea as Apple's `#d4f4ed > #598da8 > #546c8a`, but as a token, no hex), and a utility `text-gradient-statement`. One value, since the band is always black.
- DESIGN.md: a new **Site adaptations** entry for the statement band and its gradient ("Nowhere else").

### Apps band

- A `<Section dark>` between Expertise and Contact, centered.
- Headline F, a one-line lead from messages, then the first app in `config.apps.appsSlugs` (today PowerToys Game Guard): icon, name, its `AppScreenshot`, a "Download" pill (its `download` URL) and "Learn more" chevron link (`/apps/<slug>`), plus "All apps" (`/apps`) as the section action.
- Fades in with `data-reveal`.
- Strings under `Home.apps` in both message files.

### Removed

- The spotlight section, `SpotlightLinks`, `config.projects.spotlightProjectSlug`, `Home.spotlight` messages and the vendored `components/react-bits/scroll-expand.tsx` (no other user) (my call).
- DESIGN.md's "scroll spotlight" mention and CLAUDE.md's `ScrollExpand` paragraph and spotlight references are updated to the new sections.

## Left to the builder

- Exact track heights, easing function and gradient stops, tuned in the browser.
- Spacing between the statement band and the Stack section.
- Lead copy for the apps band (English and German).
