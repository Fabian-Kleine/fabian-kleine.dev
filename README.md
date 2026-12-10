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

The source code of my personal portfolio website, [fabian-kleine.dev](https://fabian-kleine.dev), where I show my projects, skills and experience.

## Features

- Responsive, Apple-inspired design with light and dark mode
- Project showcase with detail pages written in MDX
- Overview of my tech stack, certificates and areas of expertise
- English and German
- Command menu (Cmd/Ctrl+K)
- Contact form with email notifications
- Consent banner for third-party content

## Tech stack

- [Next.js](https://nextjs.org) (App Router) and [React](https://react.dev)
- [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)
- [MDX](https://mdxjs.com)
- [next-intl](https://next-intl.dev)

## Getting started

You need [Node.js](https://nodejs.org) 20.9 or newer and [pnpm](https://pnpm.io).

```bash
git clone https://github.com/Fabian-Kleine/fabian-kleine.dev.git
cd fabian-kleine.dev
pnpm install
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command      | Description                                  |
| ------------ | -------------------------------------------- |
| `pnpm dev`   | Start the development server                 |
| `pnpm build` | Create a production build                    |
| `pnpm start` | Serve the production build                   |
| `pnpm lint`  | Run ESLint                                   |
| `pnpm icons` | Download the SimpleIcons fallback tech logos |

### Environment variables

Local development needs none, since emails are only logged to the console. In production, set these:

| Variable               | Description                                               |
| ---------------------- | --------------------------------------------------------- |
| `MAIL_HOST`            | SMTP server                                               |
| `MAIL_PORT`            | SMTP port                                                 |
| `MAIL_USER`            | Sender address                                            |
| `MAIL_PASS`            | SMTP password or token                                    |
| `CONTACT_INBOX`        | Address that receives contact requests                    |
| `NEXT_PUBLIC_SITE_URL` | Optional, site URL (default: `https://fabian-kleine.dev`) |

## Project structure

| Path                     | Content                                          |
| ------------------------ | ------------------------------------------------ |
| [app/](app/)             | Pages and server actions                         |
| [components/](components/) | UI components                                  |
| [projects/](projects/)   | Project write-ups in MDX, one folder per language |
| [config.ts](config.ts)   | Which projects appear where, tech stack, expertise |
| [DESIGN.md](DESIGN.md)   | Design system                                    |

## License

Licensed under the [MIT License](LICENSE).
