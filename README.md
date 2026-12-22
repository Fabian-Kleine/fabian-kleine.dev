<p align="center">
  <img src="app/icon.png" alt="FK logo" width="96" height="96">
</p>

<h1 align="center">fabian-kleine.dev</h1>

<p align="center">
  <img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FFabian-Kleine%2Ffabian-kleine.dev%2Frefs%2Fheads%2Fmain%2Fpackage.json&query=%24.dependencies.next&logo=next.js&label=Next.js" alt="Next.js version">
  <img src="https://img.shields.io/github/languages/top/Fabian-Kleine/fabian-kleine.dev" alt="Top language">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="MIT license"></a>
  <img src="https://img.shields.io/github/last-commit/Fabian-Kleine/fabian-kleine.dev" alt="Last commit">
</p>

The source code of my personal portfolio website, [fabian-kleine.dev](https://fabian-kleine.dev), where I show my projects, skills and experience. This is the tactical design, a HUD-style interface called KLEINE-OS.

## Features

- Responsive HUD design with a boot sequence
- Project showcase with detail pages written in MDX
- Overview of my tech stack, certificates and insignia
- English and German interface
- Secret terminal (Ctrl+Alt+T)
- Keyboard shortcuts to jump to projects (O) and contact (C)
- Contact form with email notifications
- Self-hosted project videos, no third-party requests
- Generated share image, sitemap and a sources and licenses page

## Tech stack

- [Next.js](https://nextjs.org) (App Router) and [React](https://react.dev)
- [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)
- [MDX](https://mdxjs.com)
- [next-intl](https://next-intl.dev)

## Getting started

You need [Node.js](https://nodejs.org) 22 or newer and [pnpm](https://pnpm.io).

```bash
git clone --branch redesign-tactical https://github.com/Fabian-Kleine/fabian-kleine.dev.git
cd fabian-kleine.dev
pnpm install
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command      | Description                       |
| ------------ | --------------------------------- |
| `pnpm dev`   | Start the development server      |
| `pnpm build` | Create a production build         |
| `pnpm start` | Serve the production build        |
| `pnpm lint`  | Run ESLint                        |
| `pnpm typecheck` | Check types with TypeScript 7 |
| `pnpm icons` | Download the SimpleIcons tech logos |

### Environment variables

Local development needs none, since emails are only logged to the console. In production, set these:

| Variable               | Description                                               |
| ---------------------- | --------------------------------------------------------- |
| `MAIL_HOST`            | SMTP server                                               |
| `MAIL_PORT`            | SMTP port                                                 |
| `MAIL_USER`            | Sender address                                            |
| `MAIL_PASS`            | SMTP password or token                                    |
| `CONTACT_INBOX`        | Address that receives contact requests                    |
| `CONTACT_RATE_LIMIT_SECRET` | Random secret for the contact form rate limiter (e.g. `openssl rand -hex 32`) |
| `NEXT_PUBLIC_SITE_URL` | Optional, site URL (default: `https://tactical.fabian-kleine.dev`) |

### Contact form rate limiting on Vercel

Before enabling production email, create a custom rule in the project's [Vercel Firewall](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting-sdk):

- Condition: `@vercel/firewall` with rate limit ID `contact-form`.
- Action: Rate Limit, fixed window of 10 minutes, 5 requests, then return HTTP 429.
- Publish the rule and enable automatic exposure of Vercel system environment variables. Enable Protection Bypass for Automation if the generated deployment URL is protected.

The form checks separate rate limit keys for the visitor's IP and a keyed hash of the recipient email address. Vercel tracks these counters per region. Email sending stops if the firewall check fails or the rule is missing. Local production servers without `CONTACT_RATE_LIMIT_SECRET` use a five-request limit per 10 minutes in the process. Development continues to log emails only.

## Project structure

| Path                       | Content                                           |
| -------------------------- | ------------------------------------------------- |
| [app/](app/)               | Pages and server actions                          |
| [components/](components/) | UI components                                     |
| [projects/](projects/)     | Project write-ups in MDX, one folder per language |
| [config.ts](config.ts)     | Which projects appear where, tech stack, insignia |

## License

Licensed under the [MIT License](LICENSE).
