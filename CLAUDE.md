# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev      # Start development server
pnpm build    # Production build
pnpm start    # Start production server
pnpm lint     # ESLint (flat config in eslint.config.mjs)
pnpm icons    # Download SimpleIcons brand icons to public/icons/tech
```

No test suite is configured.

## MCP

A shadcn MCP server is configured in [.mcp.json](.mcp.json). It exposes shadcn component operations (add, diff, list, etc.) directly to Claude Code. Run `pnpm dlx shadcn@latest mcp` to start it manually if needed.

## Architecture

Personal portfolio site built with **Next.js 16 App Router**, **React 19**, **TypeScript**, **Tailwind CSS 4**, **shadcn/ui** and **MDX** for project content. The design follows apple.com: white and `#f5f5f7` surfaces, pill buttons, large tight headlines, frosted nav, one action blue.

## Design system

- Follow [DESIGN.md](DESIGN.md) at the repository root for all UI work: layout, color, type, spacing and components. Its **Site adaptations** section at the end lists where this site deliberately differs from the Apple guide; it wins over the rest of the file.
- Use its tokens through the theme in [app/globals.css](app/globals.css) (Tailwind classes or CSS variables). Never hard-code hex, px or font values.
- Before finishing UI work, check the result against DESIGN.md.

### Content Management

Projects are MDX files in [projects/](projects/), one folder per language (`projects/en/<slug>.mdx`, `projects/de/<slug>.mdx`), with frontmatter (img, title, description, bullets, demo, github, tech stack). Which projects appear on the site and in which sections is controlled entirely by [config.ts](config.ts): `projectsSlugs` lists all projects, `featuredProjectsSlugs` controls the homepage gallery (an Apple "Highlights" carousel on the shadcn `carousel`, the other projects form its closing slide, where two landscape iPhones show two of them picked at random per request), and `showcase` sets each featured project's device mockup and caption position (`top`, `side`, `bottom`). The mockups and their measured screen areas are in [lib/devices.ts](lib/devices.ts); the PNGs live in `public/devices/`. The projects page (`app/projects/page.tsx`) shows all of them as a bento grid: `bentoLayout` in [components/project-tile.tsx](components/project-tile.tsx) gives each tile its width, tone (white, black or the pale blue `tone-tint`) and media style (inset screenshot, screenshot cut off in the corner, or a device: the MacBook, or a centered iPad running off the bottom edge, a dark device on a black tile (the midnight mini), the space black Pro on a white one) by position, the first two as large tiles with a pill for their first link; a single leftover tile ends the grid as one wide tile. Every project has a detail page under its file name (`getProjects` adds it as `route`); the write-up section there only shows when the MDX has one. A `slug` in a project's metadata marks it as having a write-up (used by the specialties' `excludeProjects`). The ribbon, the command menu, the gallery and the spotlight ("Learn more" before demo and source) all link to the detail page. Bento tiles are clickable as a whole and lead there (the media is `pointer-events-none` so clicks reach the title link's stretched `::after`); a round chevron chip in each tile's bottom right corner shows it, springing open into a blue "Learn more" pill through the `tile-active` variant in `globals.css` (tile hovered outside its own `data-tile-own` links, or its title link focused). The tiles' own text links are only demo and source. A project's `features` (title, text, and what the stage shows: `icon` plus `caption`, `video`, `img`, `device`) replace its `bullets` grid on the detail page with an Apple product-viewer style [FeatureViewer](components/project/feature-viewer.tsx): pills that spring open into cards beside a stage. Between two features the stage's slides pass by: the old one fades off to the left, shrinking a little, while the new one comes in from the right a beat later. Opening a feature from the start view zooms instead, both slides growing (the new one from 5/6 of its size with a slight overshoot), and closing back to it shrinks both (the start view comes down from 6/5 with a slight undershoot); the timings are in [feature-motion.ts](components/project/feature-motion.ts). Once the viewer is scrolled fully out of view it goes back to the start view without motion (if it is above the window, the page is scrolled back by as far as the closing card moved it). An `icon` (a Phosphor icon registered by name in `FeatureIcon` and the viewer's `icons`) shows large in the primary color over its `caption`. A `video` plays muted once from the start whenever its slide is shown and rests on its last frame, with `img` as poster; a replay button then fades into the feature's card; from a third-party host it waits for consent and shows `img` until then. A video or screenshot sits on the screen of a `device` from `lib/devices.ts` (take it at that screen's size) or stands on its own, rounded; vary the devices between projects (three portrait phones, MacBook Pro and Air). A `fold` (`screen` 2670x1878, `cover` 1398x2034) shows GlassyUI's folding phone ([components/glassyui/](components/glassyui/), registry `@glassyui`, WebGL2), which unfolds from its cover whenever its slide is shown; a feature with none of these shows a placeholder. `featuresStart` is what the stage shows first (default: the project's `img`). Screenshots live in `public/projects/<slug>/features/`; any `img` may be `{ light, dark }` to follow the theme.

Under the stack's level statements, in the same section, [Notes](components/home/notes.tsx) shows three cards in the style of Apple's environment cards (AI agent usage, GDPR, other skills: icon, one sentence with its key words in color, a round plus). Like the expertise cards, a card expands over the three on md and up and opens a bottom drawer on phones; both share the morph in [components/home/card-morph.ts](components/home/card-morph.ts); their text lives in the messages under `Home.notes`; the third card lists other skills (languages with flags, video and photo editing).

`config.ts` also defines the tech stack (`techStack`, each tech with a 1 to 5 skill level; the homepage groups them by level), certificates and the specialties shown in the Expertise section (each specialty's `card` picks its card style in the homepage grid: a big headline beside an upright iPhone (the mist blue landscape mockup rotated, `iphone-portrait`) with the Wallet app open and the certificates stacked in it as passes drawn in the brand color (the badge PNGs are too small to show large; the details still use them), a device mockup with a project screenshot, a portrait phone (the Galaxy) showing the top of an app (status bar, brand logo, switches in the brand color) under a line from `Expertise.taglines`, a gradient stat figure, the brand logo over a line from `Expertise.taglines`, or an App Store style wall of app tiles in brand-color gradients or flat brand colors with tinted shadows, plus white tiles for the techs in the card's `white` list (colors from `lib/brand-logos.ts`, else read from the downloaded SVGs); the About section has a metal "FK" monogram).

### Metadata

Every page builds its metadata with `pageMetadata` in [lib/metadata.ts](lib/metadata.ts) (title, description, canonical, Open Graph and Twitter tags), since a page's own `openGraph` replaces its parent's as a whole and drops the inherited image. The share image defaults to the generated [app/opengraph-image.tsx](app/opengraph-image.tsx); project pages use the project's `img`. The site URL comes from `NEXT_PUBLIC_SITE_URL`, defaulting to `https://fabian-kleine.dev`.

### Key Directories

- [app/](app/): App Router pages and server actions. `app/projects/[slug]` renders MDX project pages.
- [components/](components/): `ui/` (shadcn components, maia style), `home/` (homepage sections: expertise, map), `blog/` (MDX media and typography), `legal/`, and root-level shared components (nav, footer, section, project tile, command menu).
- [lib/](lib/): helpers (`projects.ts`, `expertise.ts`, `consent.ts`, `nav.ts`, `utils.ts`).
- [projects/](projects/): MDX project content files.

### shadcn

Style `radix-maia` (preset `bdKQpaHD`) with Phosphor icons (`@phosphor-icons/react`, imported from `@phosphor-icons/react/ssr` with the `Icon` suffixed names, e.g. `CaretRightIcon`, so they work in server components) and the `cn` package. Theme tokens live in [app/globals.css](app/globals.css): Apple palette for light and dark, plus custom `--surface` (alternating section band), `--tile` (near-black band, `<Section dark>`), `--chip` (translucent round controls), `--link` and `--success`. Radii: `rounded-control` (8px), `rounded-field` (11px, inputs), `rounded-card` (18px), `rounded-tile` (28px, large media and panels), `rounded-full` for pills; `shadow-product` is the only shadow and goes on imagery. Keyboard focus is `focus-visible:focus-ring`. Button adds `variant="outline-primary"` (second CTA), `variant="chip"` and `size="icon-xl"` (44px round controls); buttons shrink to 95% when pressed. Type scale utilities: `type-hero`, `type-headline`, `type-title`, `type-eyebrow`, `type-lead`; also `text-chrome` (metal lettering, the fallback of the hero's metal name; put it on an inline span) and `glass`. Fonts are the system stack (SF Pro on Apple devices) with Inter from `next/font` as fallback; a head script sets `html[data-font="inter"]` off Apple platforms, which tightens display tracking and body leading for Inter. The name and the initials alone use Google's Anybody (`font-name`; the hero name, the monogram and the icons use a static 900 weight, 150 width cut, `font-name-wide`); the share image reads it from `assets/fonts/`, and the FK icons (`app/icon.png`, `apple-icon.png`, `favicon.ico`, `lib/mail-logo.ts`) are rendered with it.

### Contact Form

`app/actions/contact.ts` is a server action that validates the form and sends two emails over SMTP with nodemailer (a notification to the contact inbox and a confirmation to the sender). It needs `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS` and `CONTACT_INBOX` (the address that receives contact requests). `MAIL_USER` is the sender address and `MAIL_PASS` its SMTP password or token. Outside `NODE_ENV=production` emails are only logged to the console, never sent, so local development needs none of these variables. The HTML templates live in `lib/mail-templates.ts`; their text and both subjects live in the messages under `Mail`, in the visitor's locale. The dialog state is managed by Zustand in `components/contact-dialog.tsx`.

### MDX Setup

MDX is configured in [next.config.ts](next.config.ts) with rehype plugins for syntax highlighting and GitHub-style alerts. Custom component mappings (styled typography, images) live in [mdx-components.tsx](mdx-components.tsx). On project pages the write-up headings are shifted down one level (`#` renders as h2), since the page already has its h1.

### Internationalization

`next-intl` without i18n routing (no locale in the URL). [i18n/request.ts](i18n/request.ts) reads the locale from the `NEXT_LOCALE` cookie, falling back to `Accept-Language`, then `en`. UI strings live in [i18n/messages/en.json](i18n/messages/en.json) and [i18n/messages/de.json](i18n/messages/de.json), and `en.json` types all message keys (see [global.d.ts](global.d.ts)). The footer switcher and the command menu call the `setLocale` server action in [i18n/actions.ts](i18n/actions.ts). Specialty `unit`/`summary` text is stored in messages under `Expertise.items.<id>`, and the About section's journey under `Home.about.record`, not in `config.ts`. A project can exist in one or both languages: `loadProject` in [lib/projects.ts](lib/projects.ts) falls back to the other language, and the detail page then shows a language notice. Legal pages under [app/legal/](app/legal/) have an `en.mdx` and `de.mdx` per document, picked by locale in `page.tsx`; controller details for the privacy policy live in `config.legal`.

### Theming

Light and dark mode via `next-themes` (`defaultTheme="system"`), toggled in the nav or the Cmd/Ctrl+K menu. The expertise section is a grid of cards inside one rounded surface panel (`<Section panel>`); on md and up a card expands over the whole grid (a clip-path morph in [components/home/expertise.tsx](components/home/expertise.tsx)), on phones it opens a bottom drawer. Path alias `@/*` maps to the repo root.

### Motion

The contact section's [MapsPhone](components/home/maps-phone.tsx) is an iPhone on its home screen that opens Apple Maps once when half of it is in view, the app growing out of its icon; [OpenOnView](components/home/open-on-view.tsx) sets its `data-state` and the `maps-*` animations in `globals.css` play it; without JS or with reduced motion the app is simply open. The status bar of the drawn phone screens (this phone and the expertise cards' Wallet and Galaxy phones) is shared in [status-bar.tsx](components/home/status-bar.tsx) and shows the current time in Germany, as a phone writes it.

Two React Bits components (registry `@react-bits` in `components.json`) live in [components/react-bits/](components/react-bits/), with local edits marked `local addition`. `MetallicPaint` (WebGL2 liquid metal, with a local `warmth` that adds a faint peach glow where the highlights fall off) is used through [components/metallic-text.tsx](components/metallic-text.tsx), which keeps the real text in the DOM and falls back to `text-chrome` without WebGL2; it draws one line only. `ScrollExpand` drives the homepage spotlight on md and up (the project set by `config.projects.spotlightProjectSlug`, which may also be featured; its eyebrow reads "Newest project" only when it is the newest); phones get a plain image.

On project pages the write-up shares the tech specs' columns on large screens: its heading ([StoryHeading](components/project/story-heading.tsx)) sits sticky on the left and swaps to the name of the top-level section being read (the article's `h2`s, i.e. `#` in the MDX), while screen readers keep the fixed title.

`[data-reveal]` elements fade up when scrolled into view ([components/reveal-on-view.tsx](components/reveal-on-view.tsx)); `data-reveal-delay` staggers them. Hero elements use the `hero-in` class. Both respect `prefers-reduced-motion`.

### Icons

Phosphor for UI icons (`weight="bold"` for chevrons and small controls, `weight="fill"` for media play/pause, regular otherwise). Brand/tech logos are Logoforge components installed with `npx shadcn@latest add @logoforge/<slug>` into [components/logos/](components/logos/) and registered in [lib/brand-logos.ts](lib/brand-logos.ts), keyed by the SimpleIcons slug used in `config.ts` and frontmatter (with brand color and whether a mono variant exists). `TechIcon` renders them with `mode="auto"`, so dark variants follow the theme; never recolor, shade or invert a Logoforge mark. Logos with SVG gradients or masks have a local addition (marked in the file) that suffixes their ids with `useId`, since copies on one page, or the hidden copy in `auto` mode, would otherwise share ids; reapply it after reinstalling such a logo. Brands Logoforge lacks (Shopware, PrimeVue, Cheerio, EJS, Rainmeter) fall back to SimpleIcons SVGs self-hosted in `public/icons/tech/` (GDPR: no third-party requests without consent). After adding a tech slug, add its Logoforge component if one exists, and run `pnpm icons` either way. Black-only fallback brands are listed in [lib/mono-icons.json](lib/mono-icons.json); `TechIcon` inverts only those in dark mode. Flags come from Flagcn (registry `@flagcn`, [components/flags/](components/flags/)), but `flag-utils.ts` has a local edit that serves the 4:3 SVGs from `public/flags/4x3/` (MIT notice in `public/flags/LICENSE.txt`) instead of jsDelivr; after adding a flag, copy its SVG there too, and do not use the raster or `original` ratio variants (they still load from flagcdn.com).

### Consent

Third-party hosted project videos (jsDelivr, GitHub) only load after consent. [lib/consent.ts](lib/consent.ts) keeps the decision in localStorage; [components/consent-banner.tsx](components/consent-banner.tsx) renders the banner and the footer "Privacy settings" button. `ImageVideo` falls back to the preview image and `Video` to a placeholder without consent. Any new external resource or storage entry needs consent gating where required and an entry in the privacy and cookie policies.
