# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev      # Start development server
pnpm build    # Production build
pnpm start    # Start production server
pnpm lint     # ESLint (flat config in eslint.config.mjs)
pnpm typecheck # TypeScript 7 (aliased as @typescript/native; `typescript` itself is the TS 6 compat package, since Next.js and typescript-eslint need its API)
```

No test suite is configured.

## MCP

A shadcn MCP server is configured in [.mcp.json](.mcp.json). It exposes shadcn component operations (add, diff, list, etc.) directly to Claude Code. Run `pnpm dlx shadcn@latest mcp` to start it manually if needed.

## Architecture

Personal portfolio site built with **Next.js 16 App Router**, **React 19**, **TypeScript**, **Tailwind CSS 4**, and **MDX** for project content.

### Content Management

Projects are MDX files in [projects/](projects/), one folder per language (`projects/en/<slug>.mdx`, `projects/de/<slug>.mdx`), with frontmatter (img, title, description, bullets, demo, github, tech stack). Which projects appear on the site and in which sections is controlled entirely by [config.ts](config.ts) — `projectSlugs` lists all projects, `featuredProjectSlugs` controls the homepage feature grid. No code changes needed to add/remove projects from display.

`config.ts` also defines the two tech stack marquees and the tech cloud shown on the homepage.

### Key Directories

- [app/](app/) — App Router pages and API routes. `app/projects/[slug]` renders MDX project pages dynamically.
- [components/](components/) — Split into `ui/` (Shadcn base components), `hud/` (HUD-styled sections and effects), `blog/` (MDX media and typography), `icons/`, `legal/`, and root-level shared components.
- [lib/](lib/) — Utility helpers.
- [hooks/](hooks/) — Custom React hooks.
- [projects/](projects/) — MDX project content files.

### Contact Form

`app/actions/contact.ts` is a server action that validates the form and sends two emails over SMTP with nodemailer (a notification to the contact inbox and a confirmation to the sender). It needs `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS` and `CONTACT_INBOX` (the address that receives contact requests). `MAIL_USER` is the sender address and `MAIL_PASS` its SMTP password or token. Outside `NODE_ENV=production` emails are only logged to the console, never sent, so local development needs none of these variables. The HTML templates live in `lib/mail-templates.ts`; their text and both subjects live in the messages under `Mail`, in the visitor's locale. The dialog state is managed by Zustand in `components/contact-dialog.tsx`.

Before sending, [lib/contact-rate-limit.ts](lib/contact-rate-limit.ts) limits requests per IP and per recipient through the Vercel Firewall rule `contact-form` (setup in the README; needs `CONTACT_RATE_LIMIT_SECRET`). On Vercel, sending fails while the rule or secret is missing.

### Metadata

Every page builds its metadata with `pageMetadata` in [lib/metadata.ts](lib/metadata.ts) (title, description, canonical, Open Graph and Twitter tags). The share image defaults to the generated [app/opengraph-image.tsx](app/opengraph-image.tsx) (its fonts are in `assets/fonts/`); project pages use the project's `img`. The site URL comes from `NEXT_PUBLIC_SITE_URL`, defaulting to `https://tactical.fabian-kleine.dev`. New pages also go into [app/sitemap.ts](app/sitemap.ts).

### Sources

`/legal/sources` lists the open source packages, vendored components, fonts, icons and map data from [lib/sources.ts](lib/sources.ts) (text under `Sources`); add new packages and third-party assets there.

### MDX Setup

MDX is configured in [next.config.ts](next.config.ts) with rehype plugins for syntax highlighting and GitHub-style alerts. Custom component mappings (styled typography, images) live in [mdx-components.tsx](mdx-components.tsx).

### Internationalization

`next-intl` without i18n routing (no locale in the URL). [i18n/request.ts](i18n/request.ts) reads the locale from the `NEXT_LOCALE` cookie, falling back to `Accept-Language`, then `en`. UI strings live in [i18n/messages/en.json](i18n/messages/en.json) and [i18n/messages/de.json](i18n/messages/de.json), and `en.json` types all message keys (see [global.d.ts](global.d.ts)). The navbar switcher calls the `setLocale` server action in [i18n/actions.ts](i18n/actions.ts). Insignia `unit`/`summary` text is stored in messages under `Insignia.items.<id>`, not in `config.ts`. A project can exist in one or both languages: `loadProject` in [lib/projects.ts](lib/projects.ts) falls back to the other language, and the detail page then shows a language notice banner. Legal pages under [app/legal/](app/legal/) have an `en.mdx` and `de.mdx` per document, picked by locale in `page.tsx`; controller details for the privacy policy live in `config.legal`.

### Theming

Dark/light mode via `next-themes`. CSS variables drive Tailwind theming. Path alias `@/*` maps to the repo root.

### Icons

Lucide React for UI icons. Brand/tech icons are SimpleIcons SVGs self-hosted in `public/icons/tech/` (GDPR: no third-party requests without consent). After adding a tech slug in `config.ts` or project frontmatter, run `pnpm icons` to download it.

### Consent

Project videos are self-hosted in `public/videos/` and load without consent, so `config.cookies.cookieConsent` is off and the banner and the footer's "Privacy settings" button are hidden. The gating stays in place: a video from a third-party host never loads while the switch is off; to add one, turn the switch on and add the provider to the privacy and cookie policies again. [lib/consent.ts](lib/consent.ts) keeps the decision in localStorage; [components/consent-banner.tsx](components/consent-banner.tsx) renders the banner. `ImageVideo` falls back to the preview image and `Video` to a placeholder without consent.
