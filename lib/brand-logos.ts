import type { ComponentType, SVGProps } from "react";

import { AppleLogo } from "@/components/logos/apple";
import { AstroLogo } from "@/components/logos/astro";
import { AxiosLogo } from "@/components/logos/axios";
import { BootstrapLogo } from "@/components/logos/bootstrap";
import { CsharpLogo } from "@/components/logos/csharp";
import { CssLogo } from "@/components/logos/css";
import { DrizzleLogo } from "@/components/logos/drizzle";
import { ExpoLogo } from "@/components/logos/expo";
import { ExpressLogo } from "@/components/logos/express";
import { GitLogo } from "@/components/logos/git";
import { GithubLogo } from "@/components/logos/github";
import { GitlabLogo } from "@/components/logos/gitlab";
import { Html5Logo } from "@/components/logos/html5";
import { JavascriptLogo } from "@/components/logos/javascript";
import { MicrosoftWindowsLogo } from "@/components/logos/microsoft-windows";
import { MongodbLogo } from "@/components/logos/mongodb";
import { MysqlLogo } from "@/components/logos/mysql";
import { NextjsLogo } from "@/components/logos/nextjs";
import { NodejsLogo } from "@/components/logos/nodejs";
import { PhpLogo } from "@/components/logos/php";
import { PostgresqlLogo } from "@/components/logos/postgresql";
import { PrismaLogo } from "@/components/logos/prisma";
import { PythonLogo } from "@/components/logos/python";
import { ReactLogo } from "@/components/logos/react";
import { ReactRouterLogo } from "@/components/logos/react-router";
import { RollupLogo } from "@/components/logos/rollup";
import { ShadcnUiLogo } from "@/components/logos/shadcn-ui";
import { StorybookLogo } from "@/components/logos/storybook";
import { SupabaseLogo } from "@/components/logos/supabase";
import { SwiftLogo } from "@/components/logos/swift";
import { SymfonyLogo } from "@/components/logos/symfony";
import { TailwindcssLogo } from "@/components/logos/tailwindcss";
import { TypescriptLogo } from "@/components/logos/typescript";
import { VercelLogo } from "@/components/logos/vercel";
import { ViteLogo } from "@/components/logos/vite";
import { VueLogo } from "@/components/logos/vue";
import { WordpressLogo } from "@/components/logos/wordpress";
import { ClaudeLogo } from "@/components/logos/claude";
import { DockerLogo } from "@/components/logos/docker";
import RedisIconLogo from "@/components/logos/redis-icon";

type LogoComponent = ComponentType<Omit<SVGProps<SVGSVGElement>, "type"> & { variant?: "color" | "mono"; mode?: "auto" | "light" | "dark"; title?: string }>;

/**
 * Logoforge logos (components/logos, installed with `npx shadcn@latest add @logoforge/<slug>`), keyed by the SimpleIcons slugs
 * used in config.ts and the project frontmatter. `color` is Logoforge's brand color; `mono` says whether the logo has a
 * one-color (currentColor) variant, `themed` whether its color variant takes a `mode` (it has light and dark versions). Brands missing on Logoforge (Shopware, PrimeVue, Cheerio, EJS, Rainmeter) fall back to
 * the self-hosted SimpleIcons SVGs in public/icons/tech.
 */
export const brandLogos: Record<string, { Logo: LogoComponent; color: string; mono: boolean; themed: boolean }> = {
    "apple": { Logo: AppleLogo as LogoComponent, color: "#000000", mono: true, themed: true },
    "astro": { Logo: AstroLogo as LogoComponent, color: "#bc52ee", mono: true, themed: true },
    "axios": { Logo: AxiosLogo as LogoComponent, color: "#5a29e4", mono: true, themed: true },
    "bootstrap": { Logo: BootstrapLogo as LogoComponent, color: "#7e13f8", mono: true, themed: false },
    "claude": { Logo: ClaudeLogo as LogoComponent, color: "#000000", mono: true, themed: true },
    "csharp": { Logo: CsharpLogo as LogoComponent, color: "#512bd4", mono: true, themed: true },
    "css": { Logo: CssLogo as LogoComponent, color: "#663399", mono: true, themed: true },
    "docker": { Logo: DockerLogo as LogoComponent, color: "#2496ed", mono: true, themed: true },
    "drizzle": { Logo: DrizzleLogo as LogoComponent, color: "#c5f74f", mono: true, themed: true },
    "expo": { Logo: ExpoLogo as LogoComponent, color: "#1c2024", mono: true, themed: true },
    "express": { Logo: ExpressLogo as LogoComponent, color: "#0a0a0a", mono: true, themed: true },
    "git": { Logo: GitLogo as LogoComponent, color: "#de4c36", mono: true, themed: true },
    "github": { Logo: GithubLogo as LogoComponent, color: "#181717", mono: true, themed: true },
    "gitlab": { Logo: GitlabLogo as LogoComponent, color: "#fc6d26", mono: true, themed: true },
    "html5": { Logo: Html5Logo as LogoComponent, color: "#e34f26", mono: true, themed: true },
    "javascript": { Logo: JavascriptLogo as LogoComponent, color: "#f7df1e", mono: false, themed: true },
    "mongodb": { Logo: MongodbLogo as LogoComponent, color: "#47a248", mono: true, themed: true },
    "mysql": { Logo: MysqlLogo as LogoComponent, color: "#4479a1", mono: true, themed: true },
    "next.js": { Logo: NextjsLogo as LogoComponent, color: "#000000", mono: true, themed: true },
    "node.js": { Logo: NodejsLogo as LogoComponent, color: "#5fa04e", mono: true, themed: true },
    "php": { Logo: PhpLogo as LogoComponent, color: "#4c6b97", mono: false, themed: true },
    "postgresql": { Logo: PostgresqlLogo as LogoComponent, color: "#4169e1", mono: true, themed: true },
    "prisma": { Logo: PrismaLogo as LogoComponent, color: "#2d3748", mono: true, themed: true },
    "python": { Logo: PythonLogo as LogoComponent, color: "#3776ab", mono: true, themed: false },
    "react": { Logo: ReactLogo as LogoComponent, color: "#61dafb", mono: true, themed: false },
    "reactrouter": { Logo: ReactRouterLogo as LogoComponent, color: "#ca4245", mono: true, themed: true },
    "redis": { Logo: RedisIconLogo as LogoComponent, color: "#d82c20", mono: true, themed: true },
    "rollup.js": { Logo: RollupLogo as LogoComponent, color: "#ec4a3f", mono: true, themed: false },
    "shadcnui": { Logo: ShadcnUiLogo as LogoComponent, color: "#000000", mono: true, themed: true },
    "storybook": { Logo: StorybookLogo as LogoComponent, color: "#ff4785", mono: true, themed: true },
    "supabase": { Logo: SupabaseLogo as LogoComponent, color: "#3fcf8e", mono: true, themed: true },
    "swift": { Logo: SwiftLogo as LogoComponent, color: "#f05138", mono: true, themed: false },
    "symfony": { Logo: SymfonyLogo as LogoComponent, color: "#000000", mono: true, themed: true },
    "tailwindcss": { Logo: TailwindcssLogo as LogoComponent, color: "#06b6d4", mono: true, themed: true },
    "typescript": { Logo: TypescriptLogo as LogoComponent, color: "#3178c6", mono: true, themed: false },
    "vercel": { Logo: VercelLogo as LogoComponent, color: "#000000", mono: true, themed: true },
    "vite": { Logo: ViteLogo as LogoComponent, color: "#9135ff", mono: true, themed: true },
    "vue.js": { Logo: VueLogo as LogoComponent, color: "#41b883", mono: true, themed: true },
    "windows": { Logo: MicrosoftWindowsLogo as LogoComponent, color: "#0078d4", mono: true, themed: false },
    "wordpress": { Logo: WordpressLogo as LogoComponent, color: "#21759b", mono: true, themed: true },
};

/** a brand's color from Logoforge, if it has the logo */
export const brandColor = (icon: string): string | undefined => brandLogos[icon.toLowerCase()]?.color;
