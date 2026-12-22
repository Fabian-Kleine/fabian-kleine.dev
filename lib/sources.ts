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
    note?: "bezelsApple" | "bezelsSamsung" | "vendored" | "fontSelfHosted" | "iconsSelfHosted" | "flagsSelfHosted";
};

/** Device frames in public/devices (lib/devices.ts) */
export const bezels: Source[] = [
    { name: "Apple Design Resources: Product Bezels", href: "https://developer.apple.com/design/resources/#product-bezels", note: "bezelsApple" },
    { name: "Samsung Mobile Press: Media Assets", href: "https://www.samsungmobilepress.com/media-assets", note: "bezelsSamsung" },
];

/** Runtime dependencies in package.json */
export const packages: Source[] = [
    { name: "Next.js", href: "https://github.com/vercel/next.js", license: "MIT" },
    { name: "React", href: "https://github.com/facebook/react", license: "MIT" },
    { name: "Base UI", href: "https://github.com/mui/base-ui", license: "MIT" },
    { name: "Radix UI", href: "https://github.com/radix-ui/primitives", license: "MIT" },
    { name: "MDX", href: "https://github.com/mdx-js/mdx", license: "MIT" },
    { name: "Phosphor Icons", href: "https://github.com/phosphor-icons/react", license: "MIT" },
    { name: "next-intl", href: "https://github.com/amannn/next-intl", license: "MIT" },
    { name: "next-themes", href: "https://github.com/pacocoursey/next-themes", license: "MIT" },
    { name: "cmdk", href: "https://github.com/pacocoursey/cmdk", license: "MIT" },
    { name: "Embla Carousel", href: "https://github.com/davidjerleke/embla-carousel", license: "MIT" },
    { name: "Vaul", href: "https://github.com/emilkowalski/vaul", license: "MIT" },
    { name: "Zustand", href: "https://github.com/pmndrs/zustand", license: "MIT" },
    { name: "Zod", href: "https://github.com/colinhacks/zod", license: "MIT" },
    { name: "Nodemailer", href: "https://github.com/nodemailer/nodemailer", license: "MIT-0" },
    { name: "highlight.js", href: "https://github.com/highlightjs/highlight.js", license: "BSD-3-Clause" },
    { name: "rehype-highlight", href: "https://github.com/rehypejs/rehype-highlight", license: "MIT" },
    { name: "rehype-github-alerts", href: "https://github.com/chrisweb/rehype-github-alerts", license: "MIT" },
    { name: "class-variance-authority", href: "https://github.com/joe-bell/cva", license: "Apache-2.0" },
    { name: "clsx", href: "https://github.com/lukeed/clsx", license: "MIT" },
    { name: "cn", href: "https://github.com/shadcn-ui/cn", license: "MIT" },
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

/** Components copied into the repo from registries, and self-hosted fonts, icons and flags */
export const vendored: Source[] = [
    { name: "shadcn/ui", href: "https://ui.shadcn.com", license: "MIT", note: "vendored" },
    { name: "React Bits", href: "https://reactbits.dev", license: "MIT + Commons Clause", note: "vendored" },
    { name: "GlassyUI", href: "https://glassyui.com", note: "vendored" },
    { name: "swiftcn", href: "https://swiftcn.vercel.app", note: "vendored" },
    { name: "Logoforge", href: "https://logoforge.terravidhal.me", note: "vendored" },
    { name: "Flagcn", href: "https://flagcn.dev", note: "vendored" },
    { name: "flag-icons", href: "https://github.com/lipis/flag-icons", license: "MIT", note: "flagsSelfHosted" },
    { name: "Simple Icons", href: "https://github.com/simple-icons/simple-icons", license: "CC0-1.0", note: "iconsSelfHosted" },
    { name: "Inter", href: "https://github.com/rsms/inter", license: "OFL-1.1", note: "fontSelfHosted" },
    { name: "Anybody", href: "https://github.com/Etcetera-Type-Co/Anybody", license: "OFL-1.1", note: "fontSelfHosted" },
];
