/**
 * Everything this site is built with or shows that comes from someone else, listed on /legal/sources.
 * After adding a package, a vendored component or a third-party asset, add it here too.
 */
export type Source = {
    name: string;
    href: string;
    /** SPDX id, left out where the source states none */
    license?: string;
    /** key under `Sources.notes` explaining how it is used */
    note?: "vendored" | "fontSelfHosted" | "iconsSelfHosted" | "mapData";
};

/** Runtime dependencies in package.json */
export const packages: Source[] = [
    { name: "Next.js", href: "https://github.com/vercel/next.js", license: "MIT" },
    { name: "React", href: "https://github.com/facebook/react", license: "MIT" },
    { name: "Radix UI", href: "https://github.com/radix-ui/primitives", license: "MIT" },
    { name: "MDX", href: "https://github.com/mdx-js/mdx", license: "MIT" },
    { name: "Lucide", href: "https://github.com/lucide-icons/lucide", license: "ISC" },
    { name: "Motion", href: "https://github.com/motiondivision/motion", license: "MIT" },
    { name: "TanStack Hotkeys", href: "https://github.com/TanStack/hotkeys", license: "MIT" },
    { name: "next-intl", href: "https://github.com/amannn/next-intl", license: "MIT" },
    { name: "Zustand", href: "https://github.com/pmndrs/zustand", license: "MIT" },
    { name: "Zod", href: "https://github.com/colinhacks/zod", license: "MIT" },
    { name: "Nodemailer", href: "https://github.com/nodemailer/nodemailer", license: "MIT-0" },
    { name: "highlight.js", href: "https://github.com/highlightjs/highlight.js", license: "BSD-3-Clause" },
    { name: "rehype-highlight", href: "https://github.com/rehypejs/rehype-highlight", license: "MIT" },
    { name: "rehype-github-alerts", href: "https://github.com/chrisweb/rehype-github-alerts", license: "MIT" },
    { name: "class-variance-authority", href: "https://github.com/joe-bell/cva", license: "Apache-2.0" },
    { name: "clsx", href: "https://github.com/lukeed/clsx", license: "MIT" },
    { name: "tailwind-merge", href: "https://github.com/dcastil/tailwind-merge", license: "MIT" },
    { name: "tw-animate-css", href: "https://github.com/Wombosvideo/tw-animate-css", license: "MIT" },
    { name: "Vercel Analytics", href: "https://github.com/vercel/analytics", license: "MIT" },
    { name: "Vercel Firewall SDK", href: "https://github.com/vercel/vercel/tree/main/packages/firewall", license: "Apache-2.0" },
];

/** Development dependencies in package.json */
export const tools: Source[] = [
    { name: "Tailwind CSS", href: "https://github.com/tailwindlabs/tailwindcss", license: "MIT" },
    { name: "TypeScript", href: "https://github.com/microsoft/TypeScript", license: "Apache-2.0" },
    { name: "ESLint", href: "https://github.com/eslint/eslint", license: "MIT" },
    { name: "shadcn CLI", href: "https://github.com/shadcn-ui/ui", license: "MIT" },
    { name: "DefinitelyTyped", href: "https://github.com/DefinitelyTyped/DefinitelyTyped", license: "MIT" },
];

/** Components copied into the repo from registries, and self-hosted fonts, icons and map data */
export const vendored: Source[] = [
    { name: "shadcn/ui", href: "https://ui.shadcn.com", license: "MIT", note: "vendored" },
    { name: "Simple Icons", href: "https://github.com/simple-icons/simple-icons", license: "CC0-1.0", note: "iconsSelfHosted" },
    { name: "Saira Extra Condensed", href: "https://fonts.google.com/specimen/Saira+Extra+Condensed", license: "OFL-1.1", note: "fontSelfHosted" },
    { name: "Barlow", href: "https://github.com/jpt/barlow", license: "OFL-1.1", note: "fontSelfHosted" },
    { name: "Share Tech Mono", href: "https://fonts.google.com/specimen/Share+Tech+Mono", license: "OFL-1.1", note: "fontSelfHosted" },
    { name: "World Atlas (Natural Earth)", href: "https://github.com/topojson/world-atlas", license: "ISC", note: "mapData" },
];
