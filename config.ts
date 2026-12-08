import type { DeviceName, Showcase } from "@/lib/devices";

interface Config {
    projects: {
        projectsSlugs: string[];
        /** the project in the scroll-expanding spotlight under the hero; it may also be a featured project */
        spotlightProjectSlug: string;
        featuredProjectsSlugs: string[];
        /** device mockup and caption position of each featured project in the homepage gallery */
        showcase: Record<string, Showcase>;
    }
    techStack: {
        techStackMarquee1Icons: Tech[];
        techStackMarquee2Icons: Tech[];
        techStackCloudIcons: string[];
    },
    certificates: Certificate[];
    /** personal badge shown in the About section */
    awards: Award[];
    cookies: {
        /** shows the consent banner for externally hosted project videos; when off, they never load */
        cookieConsent: boolean;
    }
    legal: {
        /** controller details shown in the privacy policy (Art. 13 GDPR) */
        name: string;
        address: string[];
        email: string;
    }
}

/** self-assessed proficiency on the homepage stack tiles: 1 basics, 2 familiar, 3 proficient, 4 advanced, 5 expert */
export type SkillLevel = 1 | 2 | 3 | 4 | 5;

export interface Tech {
    name: string;
    /** SimpleIcons slug */
    icon: string;
    level: SkillLevel;
}

export interface Certificate {
    name: string;
    file: string;
    issuer: string;
    validUntil?: string;
}

export interface Award {
    /** also keys the translated unit and summary under `Awards.items` in i18n/messages/*.json */
    id: string;
    name: string;
    /** SimpleIcons slug used to find the projects built with this technology */
    tech: string;
    /** shows the certificates issued by this issuer inside the award details */
    certificateIssuer?: string;
    /** project slugs left out of this award even though they use its tech */
    excludeProjects?: string[];
    /** SimpleIcons slugs hidden from "works well with" even though its projects use them */
    excludePartners?: string[];
    /** listed under "works well with" on top of the techs found in its projects */
    extraPartners?: { name: string; icon: string }[];
    /** how its card in the homepage grid looks */
    card: AwardCardStyle;
}

/** the award cards mix styles like Apple's "reasons to buy" grids: pictures, devices and big figures */
export type AwardCardStyle =
    /** a big headline on the left, and on the right a phone running off the card's bottom edge with the Wallet app open, the certificates of `certificateIssuer` stacked in it as passes in the brand color */
    | { kind: "certificates"; device: DeviceName }
    /** a headline and a project's screenshot (a slug from `projectsSlugs`) in a device mockup running off the card's edge */
    | { kind: "device"; device: DeviceName; project: string }
    /** a line from `Awards.taglines.<id>` above a phone running off the card's bottom edge, the brand logo on its blank screen */
    | { kind: "phone"; device: DeviceName }
    /** the project count as a big gradient figure; `icon` puts the brand icon above it */
    | { kind: "stat"; gradient: "indigo" | "meadow"; icon?: boolean }
    /** the brand icon above a line from `Awards.taglines.<id>` in the messages */
    | { kind: "feature" }
    /** like the App Store's icon wall: the techs it works with hang from the top as app icons, its own icon below; the techs in `white` (its own included) get white tiles with their logo in color, spread over the wall */
    | { kind: "apps"; white?: string[] };

export const config: Config = {
    projects: {
        projectsSlugs: [
            "home-dashboard",
            "favorlist",
            "bang-search",
            "vue-vs-react",
            "portfolio",
            "weather-app",
            "sil-touch",
            "mockup-creator",
            "postrocket",
            "portfolio-legacy",
            "r6-creative-hub"
        ],
        spotlightProjectSlug: "r6-creative-hub",
        featuredProjectsSlugs: [
            "home-dashboard",
            "favorlist",
            "vue-vs-react"
        ],
        showcase: {
            "home-dashboard": { device: "ipad-pro", layout: "top" },
            favorlist: { device: "macbook-pro", layout: "side" },
            "vue-vs-react": { device: "ipad-mini", layout: "bottom" },
        },
    },
    techStack: {
        techStackMarquee1Icons: [
            { name: "HTML", icon: "html5", level: 5 },
            { name: "CSS", icon: "css", level: 5 },
            { name: "JavaScript", icon: "javascript", level: 5 },
            { name: "TypeScript", icon: "typescript", level: 4 },
            { name: "Node.js", icon: "node.js", level: 4 },
            { name: "Express", icon: "express", level: 4 },
            { name: "Vue.js", icon: "vue.js", level: 3 },
            { name: "React", icon: "react", level: 4 },
            { name: "Next.js", icon: "next.js", level: 4 },
            { name: "Expo", icon: "expo", level: 2 },
            { name: "Tailwind CSS", icon: "tailwindcss", level: 5 },
            { name: "PHP", icon: "php", level: 4 },
            { name: "MongoDB", icon: "mongodb", level: 3 },
            { name: "PostgreSQL", icon: "postgresql", level: 3 },
            { name: "Python", icon: "python", level: 2 },
        ],
        techStackMarquee2Icons: [
            { name: "Shadcn UI", icon: "shadcnui", level: 5 },
            { name: "Bootstrap", icon: "bootstrap", level: 4 },
            { name: "Git", icon: "git", level: 4 },
            { name: "GitHub", icon: "github", level: 4 },
            { name: "GitLab", icon: "gitlab", level: 3 },
            { name: "Vite", icon: "vite", level: 3 },
            { name: "Vercel", icon: "vercel", level: 3 },
            { name: "Prisma", icon: "prisma", level: 4 },
            { name: "Drizzle", icon: "drizzle", level: 2 },
            { name: "Wordpress", icon: "wordpress", level: 2 },
            { name: "Shopware", icon: "shopware", level: 4 }
        ],
        techStackCloudIcons: [
            'html5',
            'css',
            'javascript',
            'typescript',
            'node.js',
            'react',
            'vue.js',
            'next.js',
            'tailwindcss',
            'php',
            'mongodb',
            'prisma',
            'python',
            'postgresql',
            'git'
        ]
    },
    certificates: [
        {
            name: "Shopware 6 Certified Backend Developer",
            file: "shopware6-certified-backend-developer",
            issuer: "Shopware AG",
            validUntil: "April 2027",
        },
        {
            name: "Shopware 6 Certified Backend Developer (Intermediate)",
            file: "shopware6-certified-backend-developer-intermediate",
            issuer: "Shopware AG",
            validUntil: "April 2027",
        },
        {
            name: "Shopware 6 Certified Frontend Developer",
            file: "shopware6-certified-frontend-developer",
            issuer: "Shopware AG",
            validUntil: "April 2027",
        },
    ],
    awards: [
        {
            id: "shopware",
            name: "Shopware",
            tech: "shopware",
            certificateIssuer: "Shopware AG",
            card: { kind: "certificates", device: "iphone-portrait" },
            extraPartners: [
                { name: "Vue.js", icon: "vue.js" },
                { name: "PHP", icon: "php" },
                { name: "JavaScript", icon: "javascript" },
                { name: "Symfony", icon: "symfony" },
                { name: "MySQL", icon: "mysql" },
            ],
        },
        {
            id: "nextjs",
            name: "Next.js",
            tech: "next.js",
            excludeProjects: ["mywishlists"],
            card: { kind: "device", device: "ipad-pro", project: "favorlist" },
            extraPartners: [
                { name: "TypeScript", icon: "typescript" },
                { name: "Vercel", icon: "vercel" },
                { name: "Prisma", icon: "prisma" },
            ],
        },
        {
            id: "react",
            name: "React",
            tech: "react",
            card: { kind: "phone", device: "galaxy" },
            excludePartners: ["vue.js"],
            extraPartners: [
                { name: "Expo", icon: "expo" },
                { name: "Shadcn UI", icon: "shadcnui" },
                { name: "TypeScript", icon: "typescript" },
            ],
        },
        {
            id: "postgresql",
            name: "PostgreSQL",
            tech: "postgresql",
            card: { kind: "feature" },
            excludePartners: ["shadcnui", "tailwindcss"],
            extraPartners: [
                { name: "Prisma", icon: "prisma" },
            ],
        },
        {
            id: "tailwindcss",
            name: "Tailwind CSS",
            tech: "tailwindcss",
            card: { kind: "apps", white: ["tailwindcss", "react", "next.js", "vue.js"] },
            excludePartners: ["postgresql", "drizzle", "supabase", "node.js", "express", "cheerio", "axios", "reactrouter"],
        },
    ],
    cookies: {
        cookieConsent: true
    },
    legal: {
        // TODO: fill in before going live
        name: "Fabian Kleine",
        address: ["[Street and house number]", "[Postal code and city]"],
        email: "[email address]",
    }
}