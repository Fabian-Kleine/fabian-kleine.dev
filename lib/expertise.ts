import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { getMessages, getTranslations } from "next-intl/server";
import { config, type Specialty, type Certificate } from "@/config";
import { getAllTech, getProjects, usesTech } from "@/lib/projects";
import { getSimpleIconsUrl } from "@/lib/utils";
import { brandColor } from "@/lib/brand-logos";
import type messages from "@/i18n/messages/en.json";

type SpecialtyId = keyof typeof messages.Expertise.items;

export interface SpecialtyDetails extends Specialty {
    unit: string;
    summary: string;
    caption: string;
    stats: { value: number; label: string }[];
    certificates: Certificate[];
    partners: { name: string; icon: string }[];
    /** professional work from messages first, then the portfolio projects built with this tech */
    projects: { title: string; route?: string }[];
    /** portfolio projects built with this tech */
    projectCount: number;
    /** its brand color, for the passes of a "certificates" card */
    color: string;
    /** the project a "device" card shows */
    screenshot?: { src: string; title: string };
    /** the line of a "feature" card */
    tagline?: string;
    /** an "apps" card: its own app icon and the wall above it (the techs it works with first, then the rest of the stack) */
    app?: AppIcon;
    wall?: AppIcon[];
}

/**
 * a tech drawn as an app icon: its own Icon Composer icon (`image`) where there is one; otherwise its brand color as the tile
 * (`gradient` or one `flat` color), the logo in white (or black on light colors), or a `white` tile with the logo in its own colors
 */
export interface AppIcon {
    name: string;
    icon: string;
    color: string;
    light: boolean;
    finish: "gradient" | "flat" | "white";
    /** its app icon in public/icons/apps, named by the tech's SimpleIcons slug */
    image?: string;
}

/** the tech's app icon made in Icon Composer, if it has one */
function appImage(icon: string): string | undefined {
    const src = `/icons/apps/${icon.toLowerCase()}.webp`;
    return existsSync(path.join(process.cwd(), "public", src)) ? src : undefined;
}

/** the brand color from Logoforge, or from the tech's downloaded SimpleIcons SVG for brands missing there */
function techColor(icon: string): string {
    const color = brandColor(icon);
    if (color) return color;
    try {
        const svg = readFileSync(path.join(process.cwd(), "public", getSimpleIconsUrl(icon)), "utf8");
        return svg.match(/fill="(#[0-9a-f]{6})"/i)?.[1] ?? "#000000";
    } catch {
        // not downloaded yet (`pnpm icons`): black
        return "#000000";
    }
}

/** a tech as an app icon (the expertise wall, the apps page hero) */
export function appIcon({ name, icon }: { name: string; icon: string }, finish: AppIcon["finish"] = "gradient"): AppIcon {
    const color = techColor(icon);
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255);
    return { name, icon, color, light: 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6, finish, image: appImage(icon) };
}

/** everything the specialty details dialog shows, resolved on the server */
export async function getSpecialties(): Promise<SpecialtyDetails[]> {
    const t = await getTranslations("Home.expertise");
    const ti = await getTranslations("Expertise.items");
    const { items, taglines }: { items: typeof messages.Expertise.items; taglines: Record<string, string> } = (await getMessages()).Expertise;
    const all = await getProjects();

    return Promise.all(config.specialties.map(async (specialty) => {
        const id = specialty.id as SpecialtyId;
        const item = items[id];
        const projects = all.filter((p) => usesTech(p, specialty.tech) && !(p.slug && specialty.excludeProjects?.includes(p.slug)));
        const certificates = specialty.certificateIssuer ? config.certificates.filter((c) => c.issuer === specialty.certificateIssuer) : [];
        const partners = [...projects.flatMap((p) => p.techs ?? []), ...(specialty.extraPartners ?? [])].filter(
            (tech, i, list) =>
                tech.icon !== specialty.tech &&
                !specialty.excludePartners?.includes(tech.icon) &&
                list.findIndex((other) => other.icon === tech.icon) === i,
        );
        const work = "work" in item ? item.work.map((title) => ({ title })) : [];
        const [shown] = specialty.card.kind === "device" ? await getProjects([specialty.card.project]) : [];
        const screenshot = shown && { src: shown.img, title: shown.title };
        const white = specialty.card.kind === "apps" ? (specialty.card.white ?? []) : [];
        const apps =
            specialty.card.kind === "apps"
                ? {
                      app: appIcon({ name: specialty.name, icon: specialty.tech }, white.includes(specialty.tech) ? "white" : "gradient"),
                      // every third colored tile is one flat color, the rest gradients
                      wall: [...partners, ...getAllTech()]
                          .filter((tech, i, list) => tech.icon !== specialty.tech && list.findIndex((other) => other.icon === tech.icon) === i)
                          .map((tech, i) => appIcon(tech, white.includes(tech.icon) ? "white" : i % 3 === 1 ? "flat" : "gradient")),
                  }
                : {};
        const base = {
            ...specialty,
            unit: ti(`${id}.unit`),
            summary: ti(`${id}.summary`),
            certificates,
            partners,
            projects: [...work, ...projects.map((p) => ({ title: p.title, route: p.route }))],
            projectCount: projects.length,
            color: techColor(specialty.tech),
            screenshot,
            tagline: taglines[id],
            ...apps,
        };

        if (certificates.length > 0) {
            const track = (name: string) => certificates.filter((c) => c.name.includes(name)).length;
            return {
                ...base,
                caption: t("certificationsCaption", { count: certificates.length }),
                stats: [
                    { value: certificates.length, label: t("certifications") },
                    { value: track("Backend"), label: t("backend") },
                    { value: track("Frontend"), label: t("frontend") },
                ],
            };
        }

        return {
            ...base,
            caption: t("projectsCaption", { count: projects.length }),
            stats: [
                { value: projects.length, label: t("projects") },
                { value: projects.filter((p) => p.demo).length, label: t("liveDemos") },
                { value: projects.filter((p) => p.github).length, label: t("openSource") },
            ],
        };
    }));
}
